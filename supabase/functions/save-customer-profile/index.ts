import { createClient } from 'npm:@supabase/supabase-js@2';
import { createRemoteJWKSet, jwtVerify } from 'npm:jose@5';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-firebase-token',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const FIREBASE_PROJECT_ID = 'sweetix-b3b49';
const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

const json = (d: unknown, s = 200) =>
  new Response(JSON.stringify(d), {
    status: s,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  try {
    const authHeader = req.headers.get('authorization') || '';
    const customToken = req.headers.get('x-firebase-token') || '';
    const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
    const token = customToken.trim() || bearer;

    if (!token) {
      return json({ ok: false, error: 'Missing authentication token.' }, 401);
    }

    let verifiedUid = '';
    let verifiedEmail = '';
    try {
      const { payload } = await jwtVerify(token, JWKS, {
        issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
        audience: FIREBASE_PROJECT_ID,
      });
      verifiedUid = typeof payload.sub === 'string' ? payload.sub : '';
      verifiedEmail = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    } catch (err) {
      return json({ ok: false, error: `Invalid Firebase token: ${(err as Error).message}` }, 401);
    }

    if (!verifiedUid) {
      return json({ ok: false, error: 'Invalid Firebase user ID.' }, 401);
    }

    const body = await req.json().catch(() => ({}));
    const sbUrl = Deno.env.get('SUPABASE_URL') || '';
    const sbKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!sbUrl || !sbKey) {
      return json({ ok: false, error: 'Supabase server configuration missing.' }, 500);
    }

    const admin = createClient(sbUrl, sbKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const candidateEmail = (
      verifiedEmail ||
      (typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '')
    ).trim();

    if (!candidateEmail) {
      return json({ ok: false, error: 'Customer email is required.' }, 400);
    }

    let { data: existing } = await admin
      .from('customer_profiles')
      .select('*')
      .eq('firebase_uid', verifiedUid)
      .maybeSingle();

    if (!existing) {
      const { data: byEmail } = await admin
        .from('customer_profiles')
        .select('*')
        .ilike('email', candidateEmail)
        .maybeSingle();
      existing = byEmail;
    }

    const headerIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-real-ip') ||
      '';
    const resolvedIp =
      (typeof body?.ip_address === 'string' ? body.ip_address.trim() : '') || headerIp || null;

    const fullName =
      (typeof body?.full_name === 'string' ? body.full_name.trim() : '') ||
      existing?.full_name ||
      candidateEmail.split('@')[0] ||
      'Sweetix Lover';

    const nowIso = new Date().toISOString();

    if (!existing) {
      const insertPayload: Record<string, unknown> = {
        firebase_uid: verifiedUid,
        user_id: verifiedUid,
        google_id: typeof body?.google_id === 'string' ? body.google_id : null,
        auth_provider: body?.auth_provider === 'google' ? 'google' : 'email',
        email: candidateEmail,
        full_name: fullName,
        avatar_url: typeof body?.avatar_url === 'string' ? body.avatar_url : null,
        phone_number: typeof body?.phone_number === 'string' ? body.phone_number : null,
        location_address:
          typeof body?.delivery_address === 'string'
            ? body.delivery_address
            : typeof body?.location_address === 'string'
              ? body.location_address
              : null,
        delivery_address:
          typeof body?.delivery_address === 'string'
            ? body.delivery_address
            : typeof body?.location_address === 'string'
              ? body.location_address
              : null,
        city: typeof body?.city === 'string' ? body.city : null,
        state: typeof body?.state === 'string' ? body.state : null,
        pincode: typeof body?.pincode === 'string' ? body.pincode : null,
        latitude: typeof body?.latitude === 'number' ? body.latitude : null,
        longitude: typeof body?.longitude === 'number' ? body.longitude : null,
        detected_latitude: typeof body?.detected_latitude === 'number' ? body.detected_latitude : null,
        detected_longitude: typeof body?.detected_longitude === 'number' ? body.detected_longitude : null,
        google_maps_link: typeof body?.google_maps_link === 'string' ? body.google_maps_link : null,
        ip_address: resolvedIp,
        last_ip_address: resolvedIp,
        reward_points: 0,
        is_admin: false,
        profile_completed: Boolean(body?.profile_completed),
        terms_accepted_at: nowIso,
        last_login_at: nowIso,
        location_updated_at: typeof body?.location_updated_at === 'string' ? body.location_updated_at : nowIso,
        created_at: nowIso,
        updated_at: nowIso,
      };

      const { data, error } = await admin
        .from('customer_profiles')
        .insert(insertPayload)
        .select()
        .single();

      if (error) {
        return json({ ok: false, error: error.message }, 400);
      }
      return json({ ok: true, profile: data });
    }

    const updatePayload: Record<string, unknown> = {
      firebase_uid: verifiedUid,
      user_id: verifiedUid,
      email: existing.email || candidateEmail,
      full_name: fullName,
      last_login_at: nowIso,
      updated_at: nowIso,
    };

    if (typeof body?.phone_number === 'string') updatePayload.phone_number = body.phone_number;
    if (typeof body?.delivery_address === 'string' || typeof body?.location_address === 'string') {
      const addr =
        typeof body?.delivery_address === 'string'
          ? body.delivery_address
          : body.location_address;
      updatePayload.delivery_address = addr;
      updatePayload.location_address = addr;
    }
    if (typeof body?.city === 'string') updatePayload.city = body.city;
    if (typeof body?.state === 'string') updatePayload.state = body.state;
    if (typeof body?.pincode === 'string') updatePayload.pincode = body.pincode;
    if (typeof body?.latitude === 'number') {
      updatePayload.latitude = body.latitude;
      updatePayload.detected_latitude =
        typeof body?.detected_latitude === 'number' ? body.detected_latitude : body.latitude;
    }
    if (typeof body?.longitude === 'number') {
      updatePayload.longitude = body.longitude;
      updatePayload.detected_longitude =
        typeof body?.detected_longitude === 'number' ? body.detected_longitude : body.longitude;
    }
    if (typeof body?.google_maps_link === 'string') {
      updatePayload.google_maps_link = body.google_maps_link;
    }
    if (typeof body?.profile_completed === 'boolean') {
      updatePayload.profile_completed = body.profile_completed;
    }
    if (resolvedIp) {
      updatePayload.ip_address = resolvedIp;
      updatePayload.last_ip_address = resolvedIp;
    }
    if (typeof body?.location_updated_at === 'string') {
      updatePayload.location_updated_at = body.location_updated_at;
    }

    const { data, error } = await admin
      .from('customer_profiles')
      .update(updatePayload)
      .eq('id', existing.id)
      .select()
      .single();

    if (error) {
      return json({ ok: false, error: error.message }, 400);
    }

    return json({ ok: true, profile: data });
  } catch (err) {
    return json({ ok: false, error: (err as Error).message || 'Unexpected error' }, 500);
  }
});
