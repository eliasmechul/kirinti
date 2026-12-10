-- Web push bildirimleri: yeni/iptal sipariş -> işletme sahibi; yeni işletme / başvuru -> yöneticiler
create extension if not exists pg_net;

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;   -- yalnızca RPC ve servis rolü

-- VAPID anahtarları işlev tarafından ilk kullanımda üretilir; hook_secret veritabanında üretilir
create table if not exists public.push_config (
  id int primary key default 1 check (id = 1),
  public_key text,
  private_key text,
  hook_secret text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
alter table public.push_config enable row level security;
insert into public.push_config (id) values (1) on conflict do nothing;

create or replace function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Giriş yapmalısın'; end if;
  if p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/' then
    raise exception 'Geçersiz adres'; end if;
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth)
  values (p_endpoint, auth.uid(), p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
end $$;
revoke execute on function public.save_push_subscription(text, text, text) from public, anon;
grant execute on function public.save_push_subscription(text, text, text) to authenticated;

create or replace function public.push_event() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_type text; v_secret text;
begin
  if tg_table_name = 'orders' then
    if new.status = 'bekliyor' and (tg_op = 'INSERT' or old.status = 'odeme_bekliyor') then v_type := 'order';
    elsif tg_op = 'UPDATE' and new.status = 'iptal' and old.status = 'bekliyor' then v_type := 'cancel';
    else return new; end if;
  elsif tg_table_name = 'businesses' then
    if new.approved then return new; end if;
    v_type := 'business';
  else v_type := 'application';
  end if;
  select hook_secret into v_secret from public.push_config where id = 1;
  perform net.http_post(
    url := 'https://dkcwjgonziqizaouypsd.supabase.co/functions/v1/notify',
    body := jsonb_build_object('type', v_type, 'id', new.id),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', v_secret));
  return new;
exception when others then
  return new;   -- bildirim hatası siparişi asla engellemesin
end $$;
revoke execute on function public.push_event() from public, anon, authenticated;

drop trigger if exists orders_push on public.orders;
create trigger orders_push after insert or update of status on public.orders for each row execute function public.push_event();
drop trigger if exists businesses_push on public.businesses;
create trigger businesses_push after insert on public.businesses for each row execute function public.push_event();
drop trigger if exists applications_push on public.business_applications;
create trigger applications_push after insert on public.business_applications for each row execute function public.push_event();
