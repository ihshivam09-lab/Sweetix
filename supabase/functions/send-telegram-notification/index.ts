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

function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  try {
    const botToken = (Deno.env.get('TELEGRAM_BOT_TOKEN') || '').trim();
    const chatId = (Deno.env.get('TELEGRAM_CHAT_ID') || '').trim();
    if (!botToken || !chatId) {
      return json({ ok: false, error: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured.' }, 500);
    }

    const body = await req.json().catch(() => ({}));
    const eventType = String(body?.type || '').toUpperCase();
    const forwardedIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('cf-connecting-ip') ||
      '';
    const clientIp = String(body?.ip_address || forwardedIp || 'N/A');

    let text = '';

    if (eventType === 'FAST_ORDER') {
      const itemsText = Array.isArray(body?.items)
        ? body.items
            .map((i: Record<string, unknown>) => `• ${esc(i.quantity || 1)}× ${esc(i.product_name || i.name || 'Chocolate')}`)
            .join('\n')
        : esc(body?.items_summary || 'See Order Details');

      text =
        `⚡ <b>FAST ORDER REQUEST — SWEETIX</b>\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `<b>Order #:</b> ${esc(body?.order_number || 'Priority')}\n` +
        `<b>Customer:</b> ${esc(body?.customer_name || 'Customer')}\n` +
        `<b>Phone:</b> ${esc(body?.phone_number || 'N/A')}\n` +
        `<b>Email:</b> ${esc(body?.customer_email || 'N/A')}\n` +
        `<b>Address:</b> ${esc(body?.delivery_address || 'N/A')} ${body?.pincode ? `(${esc(body.pincode)})` : ''}\n` +
        `<b>Requested Date:</b> ${esc(body?.requested_date || 'ASAP')}\n` +
        (body?.note ? `<b>Note:</b> ${esc(body.note)}\n` : '') +
        `<b>Items:</b>\n${itemsText}\n` +
        `<b>Client IP:</b> <code>${esc(clientIp)}</code>`;
    } else if (eventType === 'SUPPORT_MESSAGE') {
      text =
        `💬 <b>NEW SUPPORT / CONTACT MESSAGE</b>\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `<b>Ticket #:</b> ${esc(body?.ticket_number || 'General')}\n` +
        `<b>Order Ref:</b> ${esc(body?.order_number || 'General')}\n` +
        `<b>Issue Type:</b> ${esc(body?.issue_type || 'General Inquiry')}\n` +
        `<b>Name:</b> ${esc(body?.customer_name || 'Customer')}\n` +
        `<b>Phone:</b> ${esc(body?.phone_number || 'N/A')}\n` +
        `<b>Email:</b> ${esc(body?.customer_email || 'N/A')}\n` +
        `<b>Message:</b>\n${esc(body?.message || '')}\n` +
        `<b>Client IP:</b> <code>${esc(clientIp)}</code>`;
    } else {
      const itemsText = Array.isArray(body?.items)
        ? body.items
            .map(
              (i: Record<string, unknown>) =>
                `• ${esc(i.quantity || 1)}× ${esc(i.product_name || i.name || 'Chocolate')} — ₹${esc(
                  i.item_total ?? Number(i.unit_price || 0) * Number(i.quantity || 1)
                )}`
            )
            .join('\n')
        : '';

      text =
        `🍫 <b>NEW PAID ORDER CONFIRMED — SWEETIX</b>\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `<b>Order #:</b> ${esc(body?.order_number || 'PENDING')}\n` +
        `<b>Customer:</b> ${esc(body?.customer_name || 'Customer')}\n` +
        `<b>Phone:</b> ${esc(body?.phone_number || 'N/A')}\n` +
        `<b>Email:</b> ${esc(body?.customer_email || 'N/A')}\n` +
        `<b>Delivery Address:</b> ${esc(body?.delivery_address || 'N/A')} ${body?.pincode ? `- ${esc(body.pincode)}` : ''}\n` +
        (itemsText ? `<b>Items:</b>\n${itemsText}\n` : '') +
        `<b>Total Paid:</b> ₹${esc(body?.total_price ?? 0)}\n` +
        `<b>Razorpay Payment ID:</b> <code>${esc(body?.razorpay_payment_id || 'Prepaid')}</code>\n` +
        `<b>Client IP:</b> <code>${esc(clientIp)}</code>`;
    }

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const tgJson = await tgRes.json().catch(() => ({}));
    if (!tgRes.ok || !tgJson?.ok) {
      return json({ ok: false, error: tgJson?.description || 'Telegram API error' }, 502);
    }

    return json({ ok: true, message_id: tgJson?.result?.message_id || null });
  } catch (err) {
    return json({ ok: false, error: err instanceof Error ? err.message : 'Telegram dispatch error' }, 500);
  }
});
