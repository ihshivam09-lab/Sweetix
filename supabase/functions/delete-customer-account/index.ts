import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (d: unknown, s = 200) =>
  new Response(JSON.stringify(d), {
    status: s,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  try {
    const sbUrl = Deno.env.get('SUPABASE_URL') || '';
    const sbKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!sbUrl || !sbKey) {
      return json({ ok: false, error: 'Supabase service configuration missing' }, 500);
    }

    const body = await req.json().catch(() => ({}));
    const uid = String(body?.user_id || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    if (!uid && !email) {
      return json({ ok: false, error: 'user_id or email is required' }, 400);
    }

    const admin = createClient(sbUrl, sbKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const anonId = 'deleted:' + (uid || email).slice(0, 12);
    const anonPayload = {
      user_id: anonId,
      customer_name: 'Deleted Customer',
      customer_email: 'deleted@anonymized.local',
      phone_number: '+910000000000',
      delivery_location: 'Anonymized upon account deletion',
      city: 'Anonymized',
      state: '',
      pincode: '000000',
      latitude: null,
      longitude: null,
      google_maps_link: null,
      ip_address: null,
      client_ip: null,
      last_ip_address: null,
      detected_latitude: null,
      detected_longitude: null,
      detected_location_label: null,
      updated_at: new Date().toISOString(),
    };

    const tasks: Promise<unknown>[] = [];

    if (uid) {
      tasks.push(
        admin.from('customer_orders').update(anonPayload).eq('user_id', uid),
        admin.from('addresses').delete().eq('user_id', uid),
        admin.from('wishlist_items').delete().eq('user_id', uid),
        admin.from('saved_designs').delete().eq('user_id', uid),
        admin.from('reward_coupons').delete().eq('user_id', uid),
        admin.from('fast_order_requests').delete().eq('user_id', uid),
        admin.from('support_tickets').delete().eq('user_id', uid),
        admin.from('razorpay_payments').delete().eq('user_id', uid),
        admin.from('leaderboard').delete().eq('user_id', uid),
        admin.from('repeat_customers').delete().eq('user_id', uid),
        admin.from('customer_profiles').delete().eq('firebase_uid', uid),
        admin.from('customer_profiles').delete().eq('user_id', uid),
        admin.from('users').delete().eq('id', uid)
      );
    }

    if (email) {
      tasks.push(
        admin.from('customer_orders').update(anonPayload).ilike('customer_email', email),
        admin.from('reward_coupons').delete().ilike('customer_email', email),
        admin.from('fast_order_requests').delete().ilike('customer_email', email),
        admin.from('razorpay_payments').delete().ilike('customer_email', email),
        admin.from('customer_profiles').delete().ilike('email', email),
        admin.from('users').delete().ilike('email', email)
      );
    }

    await Promise.allSettled(tasks);

    return json({ ok: true, deleted_uid: uid || null, deleted_email: email || null });
  } catch (e) {
    return json({ ok: false, error: e instanceof Error ? e.message : 'Delete failed' }, 500);
  }
});
