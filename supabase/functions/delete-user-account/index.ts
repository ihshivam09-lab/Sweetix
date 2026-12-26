import { createClient } from 'npm:@supabase/supabase-js@2';
import { purgeCustomerData } from './cleanup.ts';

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
    const auth = req.headers.get('authorization') || '';
    const sbUrl = Deno.env.get('SUPABASE_URL') || '';
    const sbAnon = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const sbKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!auth || !sbUrl || !sbAnon || !sbKey) {
      return json({ ok: false, error: 'Authentication required' }, 401);
    }

    const userClient = createClient(sbUrl, sbAnon, {
      global: { headers: { Authorization: auth } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: prof } = await userClient
      .from('customer_profiles')
      .select('firebase_uid')
      .maybeSingle();

    const uid = prof?.firebase_uid;
    if (!uid) return json({ ok: false, error: 'Account profile not verified' }, 401);

    const admin = createClient(sbUrl, sbKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    await purgeCustomerData(admin, uid);

    return json({ ok: true, deleted_uid: uid });
  } catch (e) {
    return json({ ok: false, error: e instanceof Error ? e.message : 'Delete failed' }, 500);
  }
});
