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

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  try {
    const keySecret = (Deno.env.get('RAZORPAY_KEY_SECRET') || '').trim();
    if (!keySecret) {
      return json({ ok: false, error: 'Razorpay secret not configured.' }, 401);
    }

    const body = await req.json().catch(() => ({}));
    const orderId = String(body?.razorpay_order_id || '').trim();
    const paymentId = String(body?.razorpay_payment_id || '').trim();
    const signature = String(body?.razorpay_signature || '').trim().toLowerCase();
    const customerOrderId =
      typeof body?.customer_order_id === 'string' ? body.customer_order_id.trim() : '';

    if (!orderId || !paymentId || !signature) {
      return json({ ok: false, error: 'Missing Razorpay payment verification fields.' }, 400);
    }

    const enc = new TextEncoder();
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      enc.encode(keySecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sigBuf = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(`${orderId}|${paymentId}`));
    const generated = Array.from(new Uint8Array(sigBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    if (!timingSafeEqualHex(generated, signature)) {
      return json({ ok: false, verified: false, error: 'Invalid payment signature.' }, 400);
    }

    const nowIso = new Date().toISOString();
    let confirmedOrder: Record<string, unknown> | null = null;

    const sbUrl = Deno.env.get('SUPABASE_URL') || '';
    const sbKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (sbUrl && sbKey) {
      const admin = createClient(sbUrl, sbKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      if (customerOrderId) {
        const { data, error: updateErr } = await admin
          .from('customer_orders')
          .update({
            order_status: 'Order Confirmed',
            status_step: 1,
            payment_status: 'paid',
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId,
            razorpay_verified_at: nowIso,
            paid_at: nowIso,
            updated_at: nowIso,
          })
          .eq('id', customerOrderId)
          .select()
          .maybeSingle();
        if (updateErr) {
          return json({ ok: false, error: updateErr.message }, 500);
        }
        confirmedOrder = data as Record<string, unknown> | null;
      } else if (body?.order_payload && typeof body.order_payload === 'object') {
        const payload = body.order_payload as Record<string, unknown>;
        const { data, error: insertErr } = await admin
          .from('customer_orders')
          .insert({
            ...payload,
            order_status: 'Order Confirmed',
            status_step: 1,
            payment_status: 'paid',
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId,
            razorpay_verified_at: nowIso,
            paid_at: nowIso,
          })
          .select()
          .maybeSingle();
        if (insertErr) {
          return json({ ok: false, error: insertErr.message }, 500);
        }
        confirmedOrder = data as Record<string, unknown> | null;
      }

      // Record complete Razorpay transaction into public.razorpay_payments
      const orderPayload = (body?.order_payload as Record<string, unknown>) || {};
      const resolvedOrderId = (confirmedOrder?.id as string) || customerOrderId || null;
      const resolvedUserId =
        String(body?.user_id || confirmedOrder?.user_id || orderPayload?.user_id || '').trim() || null;
      const resolvedEmail =
        String(
          body?.customer_email ||
            confirmedOrder?.customer_email ||
            orderPayload?.customer_email ||
            ''
        ).trim() || null;
      const resolvedAmount = Number(
        confirmedOrder?.total_price ?? orderPayload?.total_price ?? body?.amount_inr ?? 0
      );
      const resolvedMethod =
        String(
          body?.payment_method ||
            confirmedOrder?.payment_method ||
            orderPayload?.payment_method ||
            'Razorpay'
        ).trim() || 'Razorpay';

      await admin
        .from('razorpay_payments')
        .upsert(
          {
            order_id: resolvedOrderId,
            user_id: resolvedUserId,
            customer_email: resolvedEmail,
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId,
            razorpay_signature: signature,
            amount_inr: resolvedAmount,
            currency: String(body?.currency || 'INR').toUpperCase(),
            payment_method: resolvedMethod,
            status: 'captured',
            raw_payload: {
              razorpay_order_id: orderId,
              razorpay_payment_id: paymentId,
              verified_at: nowIso,
            },
          },
          { onConflict: 'razorpay_payment_id' }
        );

      // Trigger Telegram + Resend confirmation asynchronously when a new order is inserted
      if (confirmedOrder?.id) {
        const appliedArray = Array.isArray(confirmedOrder?.applied_coupons)
          ? (confirmedOrder.applied_coupons as unknown[])
          : Array.isArray(orderPayload?.applied_coupons)
            ? (orderPayload.applied_coupons as unknown[])
            : [];
        const rawCodeStr = String(
          confirmedOrder?.coupon_code || orderPayload?.coupon_code || ''
        );
        const allCodes = Array.from(
          new Set([
            ...appliedArray.map((c) => String(c || '').trim().toUpperCase()),
            ...rawCodeStr
              .split(',')
              .map((c) => c.trim().toUpperCase()),
          ].filter(Boolean))
        );
        if (allCodes.length > 0 && resolvedUserId) {
          const orFilter = allCodes.map((c) => `code.eq.${c},coupon_code.eq.${c}`).join(',');
          await admin
            .from('reward_coupons')
            .update({
              status: 'used',
              is_used: true,
              used_at: nowIso,
              used_order_id: confirmedOrder.id,
              used_order_number: String(confirmedOrder.order_number || ''),
            })
            .eq('user_id', resolvedUserId)
            .eq('status', 'active')
            .or(orFilter);
        }
      }

      if (confirmedOrder?.id && !customerOrderId) {
        admin.functions
          .invoke('send-order-notification', {
            body: {
              type: 'ORDER_CONFIRMED',
              order_id: confirmedOrder.id,
              app_url: String(body?.app_url || ''),
            },
          })
          .catch(() => {});

        admin.functions
          .invoke('send-order-confirmation-email', {
            body: {
              order_id: confirmedOrder.id,
              order_tracking_url: String(body?.app_url || ''),
            },
          })
          .catch(() => {});
      }
    }

    return json({
      ok: true,
      verified: true,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      paid_at: nowIso,
      order: confirmedOrder,
    });
  } catch (err) {
    console.error('razorpay-verify-payment error:', err);
    return json({ ok: false, error: 'Unable to verify payment signature.' }, 500);
  }
});
