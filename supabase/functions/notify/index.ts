// Web push gönderimi. GET: herkese açık VAPID anahtarı. POST: yalnızca veritabanı tetikleyicisi (x-hook-secret).
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function config() {
  const { data, error } = await db.from('push_config').select('*').eq('id', 1).single();
  if (error) throw error;
  if (data.public_key) return data;
  const k = webpush.generateVAPIDKeys();
  await db.from('push_config').update({ public_key: k.publicKey, private_key: k.privateKey }).eq('id', 1).is('public_key', null);
  return (await db.from('push_config').select('*').eq('id', 1).single()).data!;
}

async function message(type: string, id: string): Promise<{ users: string[]; title: string; body: string } | null> {
  const admins = async () => ((await db.from('app_admins').select('user_id')).data || []).map((a) => a.user_id as string);
  if (type === 'order' || type === 'cancel') {
    const { data: o } = await db.from('orders').select('qty, bags(title, pickup_from, pickup_to, businesses(owner_id))').eq('id', id).maybeSingle();
    // deno-lint-ignore no-explicit-any
    const bag = (o as any)?.bags, owner = bag?.businesses?.owner_id;
    if (!owner) return null;
    const when = `${String(bag.pickup_from).slice(0, 5)} - ${String(bag.pickup_to).slice(0, 5)}`;
    return { users: [owner], title: type === 'order' ? 'Yeni sipariş 🎉' : 'Sipariş iptal edildi', body: `${o!.qty}× ${bag.title} · teslim ${when}` };
  }
  if (type === 'business') {
    const { data: b } = await db.from('businesses').select('name').eq('id', id).maybeSingle();
    return b ? { users: await admins(), title: 'Yeni işletme onay bekliyor', body: b.name } : null;
  }
  if (type === 'application') {
    const { data: a } = await db.from('business_applications').select('business_name').eq('id', id).maybeSingle();
    return a ? { users: await admins(), title: 'Yeni işletme başvurusu', body: a.business_name } : null;
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const cfg = await config();
  if (req.method === 'GET') return json({ key: cfg.public_key });
  if (req.headers.get('x-hook-secret') !== cfg.hook_secret) return json({ error: 'yetkisiz' }, 401);
  const { type, id } = await req.json();
  const m = await message(type, id);
  if (!m || !m.users.length) return json({ sent: 0 });
  webpush.setVapidDetails('mailto:destek@kirinti-app.com', cfg.public_key, cfg.private_key);
  const { data: subs } = await db.from('push_subscriptions').select('*').in('user_id', m.users);
  let sent = 0;
  for (const s of subs || []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ title: m.title, body: m.body, url: '/app/#isletme' }), { TTL: 3600, urgency: 'high' });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
      console.error('push', code, (e as Error).message);
    }
  }
  return json({ sent });
});
