import { createClient } from 'npm:@supabase/supabase-js@2';
import { sendPriorityTelegramEvent, sendTestOrderTelegram } from './alerts.ts';
import { dispatchOrderEmail } from './email.ts';
import { sendTelegramAlert } from './telegram.ts';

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

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  try {
    const body = await req.json().catch(() => ({}));
    const rawType = String(body?.type || '').toUpperCase();
    const isTestMode = Boolean(body?.test_mode) && rawType === 'ORDER_CONFIRMED';
    const orderId = typeof body?.order_id === 'string' ? body.order_id.trim() : '';

    const sbUrl = Deno.env.get('SUPABASE_URL') || '';
    const sbKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!sbUrl || !sbKey) {
      return json({ ok: false, skipped: true, reason: 'SERVER_CONFIG_MISSING' });
    }

    const admin = createClient(sbUrl, sbKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const ip =
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';

    // Distributed anti-spam rate limit: max 10 notification dispatches per IP per 60s
    const { data: withinLimit } = await admin.rpc('check_edge_rate_limit', {
      p_key: `notify:${ip}`,
      p_max: 10,
      p_window_seconds: 60,
    });
    if (withinLimit === false) {
      return json({ ok: false, error: 'Too many requests. Please wait a moment.' }, 429);
    }

    if (isTestMode) {
      const testRes = await sendTestOrderTelegram(admin, body);
      return json({ ok: Boolean(testRes.ok), test_mode: true, telegram: testRes });
    }

    if (
      !UUID_RE.test(orderId) ||
      !['ORDER_CONFIRMED', 'ORDER_SHIPPED', 'ORDER_DELIVERED', 'FAST_ORDER_REQUESTED', 'DAMAGE_CLAIM'].includes(rawType)
    ) {
      return json({ ok: false, error: 'Invalid payload' }, 400);
    }

    if (rawType === 'FAST_ORDER_REQUESTED' || rawType === 'DAMAGE_CLAIM') {
      const tg = await sendPriorityTelegramEvent(admin, orderId, rawType);
      return json({ ok: true, event_type: rawType, telegram: tg });
    }

    if (ip && ip !== 'unknown') {
      await admin
        .from('customer_orders')
        .update({ last_ip_address: ip })
        .eq('id', orderId)
        .is('last_ip_address', null);
    }

    const appUrl = String(
      body?.app_url || Deno.env.get('SITE_URL') || Deno.env.get('APP_URL') || 'https://sweetix.in'
    );
    const waNum = String(body?.whatsapp_number || Deno.env.get('SUPPORT_WHATSAPP') || '');

    const { data: prep, error: prepErr } = await admin.rpc('prepare_order_notification_email', {
      p_order_id: orderId,
      p_event_type: rawType,
      p_app_url: appUrl,
      p_whatsapp_number: waNum,
    });

    if (prepErr) return json({ ok: false, error: 'Unable to prepare notification' }, 400);
    if (prep?.reason === 'ORDER_NOT_FOUND' || prep?.reason === 'INVALID_EVENT_TYPE') {
      return json({ ok: true, skipped: true, reason: prep.reason });
    }

    let tgHtml = String(prep?.telegram_html || '');
    if (prep?.should_send_telegram && orderId) {
      const { data: tplRow } = await admin
        .from('customer_orders')
        .select('selected_template, uploaded_photo_urls, recipient_name, sender_name, custom_note')
        .eq('id', orderId)
        .maybeSingle();
      if (tplRow?.selected_template) {
        const escTg = (s: unknown) =>
          String(s ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        const extras: string[] = [
          `\n\n🎨 <b>Greeting Template:</b> ${escTg(tplRow.selected_template)}`,
        ];
        if (tplRow.recipient_name) extras.push(`<b>To:</b> ${escTg(tplRow.recipient_name)}`);
        if (tplRow.sender_name) extras.push(`<b>From:</b> ${escTg(tplRow.sender_name)}`);
        if (tplRow.custom_note) extras.push(`<b>Card Note:</b> ${escTg(tplRow.custom_note)}`);
        if (Array.isArray(tplRow.uploaded_photo_urls) && tplRow.uploaded_photo_urls.length > 0) {
          tplRow.uploaded_photo_urls.forEach((u: unknown, idx: number) => {
            if (typeof u === 'string' && /^https?:\/\//i.test(u)) {
              extras.push(`📷 <a href="${u}">Template Photo ${idx + 1}</a>`);
            }
          });
        }
        tgHtml += extras.join('\n');
      }
    }

    const tgPromise = prep?.should_send_telegram
      ? sendTelegramAlert(admin, prep.order_id, tgHtml)
      : Promise.resolve({ skipped: true });

    const [emailRes, telegramRes] = await Promise.allSettled([
      dispatchOrderEmail(admin, prep),
      tgPromise,
    ]);
    return json({
      ok: true,
      order_number: prep?.order_number || null,
      event_type: prep?.event_type || rawType,
      email: emailRes.status === 'fulfilled' ? emailRes.value : { ok: false },
      telegram: telegramRes.status === 'fulfilled' ? telegramRes.value : { ok: false },
    });
  } catch (err) {
    console.error('send-order-notification error:', err);
    return json({ ok: false, error: 'Unable to process notification' }, 500);
  }
});
