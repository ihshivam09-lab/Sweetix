import { createClient } from 'npm:@supabase/supabase-js@2';
import { sendLuxuryEmail } from '../_shared/mailer.ts';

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

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  try {
    const body = await req.json().catch(() => ({}));
    const orderId = typeof body?.order_id === 'string' ? body.order_id.trim() : '';

    let orderRecord: Record<string, unknown> | null = null;
    if (orderId) {
      const sbUrl = Deno.env.get('SUPABASE_URL') || '';
      const sbKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
      if (sbUrl && sbKey) {
        const admin = createClient(sbUrl, sbKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const { data } = await admin
          .from('customer_orders')
          .select('*')
          .eq('id', orderId)
          .maybeSingle();
        if (data) orderRecord = data as Record<string, unknown>;
      }
    }

    const customerEmail = String(
      body?.customer_email || orderRecord?.customer_email || ''
    ).trim();
    if (!customerEmail || !customerEmail.includes('@')) {
      return json({ ok: false, error: 'Valid customer_email is required.' }, 400);
    }

    const customerName = escapeHtml(
      body?.customer_name || orderRecord?.customer_name || 'Sweetix Lover'
    );
    const orderNumber = escapeHtml(
      body?.order_number || orderRecord?.order_number || 'SW-2026-ORDER'
    );
    const paymentId = escapeHtml(
      body?.razorpay_payment_id || orderRecord?.razorpay_payment_id || ''
    );
    const subtotalPrice = Number(body?.subtotal_price ?? orderRecord?.subtotal_price ?? 0);
    const deliveryCharge = Number(body?.delivery_charge ?? orderRecord?.delivery_charge ?? 0);
    const rewardDiscount = Number(body?.reward_discount ?? orderRecord?.reward_discount ?? 0);
    const couponDiscount = Number(
      body?.coupon_discount ?? orderRecord?.coupon_discount ?? orderRecord?.discount_amount ?? 0
    );
    const totalPrice = Number(body?.total_price ?? orderRecord?.total_price ?? subtotalPrice);
    const appliedCoupons = escapeHtml(
      Array.isArray(orderRecord?.applied_coupons)
        ? (orderRecord.applied_coupons as unknown[]).join(', ')
        : orderRecord?.coupon_code || body?.coupon_code || ''
    );
    const deliveryAddress = escapeHtml(
      body?.delivery_location ||
        [orderRecord?.delivery_location, orderRecord?.city, orderRecord?.state, orderRecord?.pincode]
          .filter(Boolean)
          .join(', ')
    );
    const siteUrl = (Deno.env.get('PUBLIC_SITE_URL') || 'https://sweetix.in').replace(/\/+$/, '');
    const trackingUrl = escapeHtml(body?.order_tracking_url || `${siteUrl}/`);
    const supportEmail = escapeHtml(
      String(Deno.env.get('SUPPORT_EMAIL') || 'sweetix.care@gmail.com').trim()
    );

    const items = Array.isArray(orderRecord?.ordered_products)
      ? (orderRecord.ordered_products as Array<Record<string, unknown>>)
      : Array.isArray(body?.items)
        ? (body.items as Array<Record<string, unknown>>)
        : [];

    const itemsHtml = items
      .map(
        (it) => `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #4A2B1D;color:#F0D2A2;font-size:13px;">
            ${escapeHtml(it.quantity || 1)}× ${escapeHtml(it.product_name || it.name || 'Chocolate Box')}
            ${it.engraving_text ? `<br><span style="color:#C6A16B;font-size:11px;">Engraving: "${escapeHtml(it.engraving_text)}"</span>` : ''}
          </td>
          <td align="right" style="padding:8px 0;border-bottom:1px solid #4A2B1D;color:#EAC58D;font-size:13px;font-weight:bold;">
            ₹${escapeHtml(it.item_total ?? Number(it.unit_price || 0) * Number(it.quantity || 1))}
          </td>
        </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Order Confirmed #${orderNumber}</title></head>
<body style="margin:0;padding:0;background:#160802;font-family:Georgia,'Times New Roman',serif;">
<table width="100%" role="presentation" style="background:#160802;padding:24px 10px;">
<tr><td align="center">
<table width="100%" role="presentation" style="max-width:600px;background:#251007;border:1px solid #A77A43;color:#E2C9A6;">
  <tr>
    <td align="center" style="padding:28px 20px;border-bottom:1px solid #51351F;">
      <div style="font-size:32px;letter-spacing:5px;font-weight:bold;color:#EAC58D;">SWEETIX</div>
      <div style="font-size:10px;letter-spacing:4px;color:#C5A77F;margin-top:4px;">ORDER CONFIRMED • #${orderNumber}</div>
    </td>
  </tr>
  <tr>
    <td style="padding:26px 24px;">
      <h1 style="margin:0 0 10px;font-size:24px;font-weight:normal;color:#F0D2A2;">Thank You, ${customerName}!</h1>
      <p style="margin:0 0 18px;font-size:14px;line-height:1.7;color:#E2C9A6;">
        Your personalized SWEETIX order is confirmed and queued in our chocolatier studio.
      </p>
      <table width="100%" role="presentation" style="background:#1A0A04;border:1px solid #76502C;padding:14px;">
        ${itemsHtml}
        <tr><td style="padding:8px 0 4px;font-size:12px;color:#C5A77F;">Items Subtotal</td><td align="right" style="padding:8px 0 4px;font-size:12px;color:#F0D2A2;">₹${subtotalPrice}</td></tr>
        <tr><td style="padding:4px 0;font-size:12px;color:#C5A77F;">Delivery Charges</td><td align="right" style="padding:4px 0;font-size:12px;color:#F0D2A2;">${deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</td></tr>
        ${rewardDiscount > 0 ? `<tr><td style="padding:4px 0;font-size:12px;color:#6EE7B7;">Reward Points Discount</td><td align="right" style="padding:4px 0;font-size:12px;color:#6EE7B7;">-₹${rewardDiscount}</td></tr>` : ''}
        ${couponDiscount > 0 ? `<tr><td style="padding:4px 0;font-size:12px;color:#6EE7B7;">Coupon Discount${appliedCoupons ? ` (${appliedCoupons})` : ''}</td><td align="right" style="padding:4px 0;font-size:12px;color:#6EE7B7;">-₹${couponDiscount}</td></tr>` : ''}
        <tr><td style="padding:10px 0 0;border-top:1px solid #51351F;font-size:15px;font-weight:bold;color:#EAC58D;">Total Paid (Net Payable)</td><td align="right" style="padding:10px 0 0;border-top:1px solid #51351F;font-size:18px;font-weight:bold;color:#EAC58D;">₹${totalPrice}</td></tr>
      </table>
      ${paymentId ? `<p style="font-size:11px;color:#C5A77F;margin:12px 0 0;">Razorpay Payment ID: <strong style="color:#F0D2A2;">${paymentId}</strong></p>` : ''}
      ${deliveryAddress ? `<p style="font-size:12px;color:#C5A77F;margin:8px 0 18px;">Delivery Address: <span style="color:#F0D2A2;">${deliveryAddress}</span></p>` : ''}
      <div style="text-align:center;margin-top:20px;">
        <a href="${trackingUrl}" style="display:inline-block;padding:13px 28px;background:#D9AD70;color:#291006;text-decoration:none;font-family:Arial,sans-serif;font-size:12px;font-weight:bold;border-radius:24px;">TRACK YOUR ORDER LIVE →</a>
      </div>
    </td>
  </tr>
  <tr>
    <td align="center" style="padding:18px;background:#120601;border-top:1px solid #51351F;font-size:11px;color:#957757;">
      Need help? <a href="mailto:${supportEmail}" style="color:#EAC58D;text-decoration:none;">${supportEmail}</a>
    </td>
  </tr>
</table>
</td></tr>
</table>
</body>
</html>`;

    const mailRes = await sendLuxuryEmail({
      to: customerEmail,
      subject: `Order Confirmed #${orderNumber} • Thank You for Ordering with SWEETIX!`,
      html,
    });

    if (!mailRes.ok) {
      return json(
        {
          ok: false,
          provider: mailRes.provider || null,
          error: mailRes.error || 'Failed to send order confirmation email.',
        },
        mailRes.statusCode || 500
      );
    }

    return json({
      ok: true,
      provider: mailRes.provider,
      id: mailRes.messageId || null,
      order_number: orderNumber,
      total_price: totalPrice,
    });
  } catch (err) {
    console.error('send-order-confirmation-email error:', err);
    return json({ ok: false, error: 'Unable to send order confirmation email.' }, 500);
  }
});
