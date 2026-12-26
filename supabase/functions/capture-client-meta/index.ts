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
    const body = await req.json().catch(() => ({}));
    const headerIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-real-ip') ||
      '';
    const bodyIp = typeof body?.ip_address === 'string' ? body.ip_address.trim() : '';
    const ip = headerIp || bodyIp;

    const auth = req.headers.get('authorization') || '';
    const sbUrl = Deno.env.get('SUPABASE_URL') || '';
    const sbAnon = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const sbKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!sbUrl || !sbAnon || !sbKey) return json({ ok: false, ip_address: ip || null });
    if (!auth) return json({ ok: true, ip_address: ip || null, verified: false });

    const userClient = createClient(sbUrl, sbAnon, {
      global: { headers: { Authorization: auth } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: prof } = await userClient
      .from('customer_profiles')
      .select('firebase_uid')
      .maybeSingle();

    if (!prof?.firebase_uid) return json({ ok: true, ip_address: ip || null, verified: false });

    const admin = createClient(sbUrl, sbKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (ip) {
      patch.ip_address = ip;
      patch.last_ip_address = ip;
    }
    if (typeof body?.latitude === 'number') {
      patch.latitude = body.latitude;
      patch.detected_latitude = body.latitude;
    }
    if (typeof body?.longitude === 'number') {
      patch.longitude = body.longitude;
      patch.detected_longitude = body.longitude;
    }
    if (typeof body?.location_label === 'string' && body.location_label.trim()) {
      patch.detected_location_label = body.location_label.trim();
    }
    if (typeof body?.google_place_id === 'string' && body.google_place_id.trim()) {
      patch.google_place_id = body.google_place_id.trim();
    }
    if (typeof body?.location_source === 'string' && body.location_source.trim()) {
      patch.location_source = body.location_source.trim();
    }

    await admin.from('customer_profiles').update(patch).eq('firebase_uid', prof.firebase_uid);

    if (typeof body?.order_id === 'string' && body.order_id.trim()) {
      const op: Record<string, unknown> = {};
      if (ip) {
        op.ip_address = ip;
        op.last_ip_address = ip;
      }
      if (typeof body?.latitude === 'number') {
        op.latitude = body.latitude;
        op.detected_latitude = body.latitude;
      }
      if (typeof body?.longitude === 'number') {
        op.longitude = body.longitude;
        op.detected_longitude = body.longitude;
      }
      if (typeof body?.location_label === 'string' && body.location_label.trim()) {
        op.detected_location_label = body.location_label.trim();
      }
      if (typeof body?.google_place_id === 'string' && body.google_place_id.trim()) {
        op.google_place_id = body.google_place_id.trim();
      }
      if (typeof body?.location_source === 'string' && body.location_source.trim()) {
        op.location_source = body.location_source.trim();
      }
      if (Object.keys(op).length > 0) {
        await admin
          .from('customer_orders')
          .update(op)
          .eq('id', body.order_id.trim())
          .eq('user_id', prof.firebase_uid);
      }
    }

    return json({ ok: true, verified: true, ip_address: ip || null });
  } catch (e) {
    return json({ ok: false, error: e instanceof Error ? e.message : 'Unknown error' });
  }
});
