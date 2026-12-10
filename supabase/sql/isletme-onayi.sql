-- İşletme onayı + yönetici + mekânda ödeme komisyon özeti
alter table public.businesses add column if not exists approved boolean not null default false;
update public.businesses set approved = true;   -- mevcut (örnek) mekânlar görünür kalır

create table if not exists public.app_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.app_admins enable row level security;   -- politika yok: istemci okuyamaz
insert into public.app_admins (user_id)
  select id from auth.users where email in ('ilyasg@live.de', 'ilyasgungor3@gmail.com')
  on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.app_admins where user_id = auth.uid());
$$;

-- Sahibi kendini onaylayamaz
create or replace function public.guard_business_approval() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then new.approved := false; else new.approved := old.approved; end if;
  end if;
  return new;
end $$;
drop trigger if exists businesses_guard_approval on public.businesses;
create trigger businesses_guard_approval before insert or update on public.businesses
  for each row execute function public.guard_business_approval();

drop policy if exists "mekanlar herkese açık" on public.businesses;
create policy "mekanlar herkese açık" on public.businesses for select
  using (approved or owner_id = (select auth.uid()));

drop policy if exists "paketler herkese açık" on public.bags;
create policy "paketler herkese açık" on public.bags for select
  using (exists (select 1 from public.businesses b where b.id = bags.business_id
                 and (b.approved or b.owner_id = (select auth.uid()))));

-- Onaysız mekâna sipariş açılamaz (RPC'ler RLS'i atladığı için tetikleyici)
create or replace function public.guard_order_approved() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.bags g join public.businesses b on b.id = g.business_id
                 where g.id = new.bag_id and b.approved) then
    raise exception 'Bu mekân henüz onaylanmadı';
  end if;
  return new;
end $$;
drop trigger if exists orders_guard_approved on public.orders;
create trigger orders_guard_approved before insert on public.orders
  for each row execute function public.guard_order_approved();

create or replace function public.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Yetkisiz'; end if;
  return jsonb_build_object(
    'pending', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'name', b.name, 'type', b.type, 'address', b.address, 'email', u.email) order by b.created_at)
                from public.businesses b left join auth.users u on u.id = b.owner_id where not b.approved), '[]'),
    'applications', coalesce((select jsonb_agg(to_jsonb(a) order by a.created_at desc)
                from (select business_name, contact, email, type, created_at from public.business_applications order by created_at desc limit 20) a), '[]'),
    'cash', coalesce((select jsonb_agg(to_jsonb(c) order by c.month desc, c.name) from (
                select b.name, to_char(g.pickup_date, 'YYYY-MM') as month, count(*) as orders,
                       sum(o.total) as total, sum(o.commission_amount) as commission
                from public.orders o join public.bags g on g.id = o.bag_id join public.businesses b on b.id = g.business_id
                where o.payment_method = 'mekanda' and o.status = 'teslim' and o.payout_id is null and b.owner_id is not null
                group by b.name, 2) c), '[]'));
end $$;

create or replace function public.approve_business(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Yetkisiz'; end if;
  update public.businesses set approved = true where id = p_id;
end $$;

revoke execute on function public.admin_overview(), public.approve_business(uuid) from public, anon;
grant execute on function public.admin_overview(), public.approve_business(uuid) to authenticated;
revoke execute on function public.guard_business_approval(), public.guard_order_approved() from public, anon, authenticated;
