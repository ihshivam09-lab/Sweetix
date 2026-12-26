export async function sendPriorityTelegramEvent(admin: any, orderId: string, eventType: string) {
  const token = Deno.env.get('TELEGRAM_BOT_TOKEN') || '';
  let chatId = Deno.env.get('TELEGRAM_CHAT_ID') || '';
  if (!token || !chatId) return { skipped: true };

  const { data: ord } = await admin
    .from('customer_orders')
    .select('id, order_number, customer_name, phone_number, city, pincode, total_price, delivery_date, occasion, is_fast_order, damage_claim_status, damage_video_path, damage_reason')
    .eq('id', orderId)
    .maybeSingle();

  if (!ord) return { skipped: true, reason: 'ORDER_NOT_FOUND' };

  const { data: ov } = await admin
    .from('store_settings')
    .select('value')
    .eq('key', 'telegram_supergroup_chat_id')
    .maybeSingle();
  if (ov?.value) chatId = String(ov.value);

  const esc = (s: unknown) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  let text = '';
  if (eventType === 'FAST_ORDER_REQUESTED') {
    text =
      `⚡ <b>FAST ORDER REQUESTED!</b>\n\n` +
      `<b>Order ID:</b> #${esc(ord.order_number)}\n` +
      `<b>Customer:</b> ${esc(ord.customer_name)}\n` +
      `<b>Phone:</b> ${esc(ord.phone_number)}\n` +
      `<b>Preferred Date:</b> ${esc(ord.delivery_date || 'ASAP / Earliest')}\n` +
      `<b>Occasion:</b> ${esc(ord.occasion || 'Not specified')}\n` +
      `<b>Location:</b> ${esc(ord.city)} - ${esc(ord.pincode)}\n` +
      `<b>Total Paid:</b> ₹${Math.round(Number(ord.total_price || 0))}`;
  } else if (eventType === 'DAMAGE_CLAIM') {
    let linkHtml = '';
    if (ord.damage_video_path) {
      const { data: signed } = await admin.storage
        .from('damage-claims')
        .createSignedUrl(ord.damage_video_path, 604800);
      if (signed?.signedUrl) {
        await admin
          .from('customer_orders')
          .update({ damage_video_url: signed.signedUrl })
          .eq('id', ord.id);
        linkHtml = `\n\n🎥 <a href="${signed.signedUrl}">Download Unboxing Video</a>`;
      }
    }
    const cashback = Math.round(Number(ord.total_price || 0) * 0.5);
    text =
      `🚨 <b>50% CASHBACK DAMAGE CLAIM</b>\n\n` +
      `<b>Order ID:</b> #${esc(ord.order_number)}\n` +
      `<b>Customer:</b> ${esc(ord.customer_name)}\n` +
      `<b>Phone:</b> ${esc(ord.phone_number)}\n` +
      `<b>Total Paid:</b> ₹${Math.round(Number(ord.total_price || 0))}\n` +
      `<b>Est. 50% Cashback:</b> ₹${cashback}\n` +
      `<b>Reason:</b> ${esc(ord.damage_reason || 'Broken or melted chocolate')}` +
      linkHtml;
  } else {
    return { skipped: true };
  }

  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: false,
    }),
  });
  const d = await r.json().catch(() => ({}));
  return { ok: Boolean(r.ok && d?.ok), message_id: d?.result?.message_id || null };
}

export async function sendTestOrderTelegram(admin: any, body?: any) {
  const token = Deno.env.get('TELEGRAM_BOT_TOKEN') || '';
  let chatId = Deno.env.get('TELEGRAM_CHAT_ID') || '';
  if (!token || !chatId) return { ok: false, error: 'TELEGRAM_NOT_CONFIGURED' };

  const { data: ov } = await admin
    .from('store_settings')
    .select('value')
    .eq('key', 'telegram_supergroup_chat_id')
    .maybeSingle();
  if (ov?.value) chatId = String(ov.value);

  const coverPath = 'test-orders/sample-box-cover-SW-2026-TEST01.jpg';
  const letterPath = 'test-orders/sample-greeting-card-SW-2026-TEST01.jpg';

  const decodeB64 = (b64: string) =>
    Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

  if (body?.cover_base64) {
    await admin.storage.from('box-covers').upload(coverPath, decodeB64(body.cover_base64), {
      contentType: 'image/jpeg',
      upsert: true,
    });
  }
  if (body?.letter_base64) {
    await admin.storage.from('greeting-letters').upload(letterPath, decodeB64(body.letter_base64), {
      contentType: 'image/jpeg',
      upsert: true,
    });
  }

  const [{ data: coverSigned }, { data: letterSigned }] = await Promise.all([
    admin.storage.from('box-covers').createSignedUrl(coverPath, 604800),
    admin.storage.from('greeting-letters').createSignedUrl(letterPath, 604800),
  ]);

  const coverUrl = coverSigned?.signedUrl || '';
  const letterUrl = letterSigned?.signedUrl || '';

  const text =
    `🍫 <b>NEW SWEETIX ORDER CONFIRMED!</b>\n` +
    `🧪 <b>[TEST ORDER — DO NOT DISPATCH]</b>\n\n` +
    `<b>Order ID:</b> #SW-2026-TEST01\n` +
    `<b>Customer Name:</b> Aarav Sharma\n` +
    `<b>Phone Number:</b> +91 98765 43210\n` +
    `<b>Email:</b> aarav.test@sweetix.in\n\n` +
    `📦 <b>PRODUCT ORDER:</b>\n` +
    `• <b>1× Milk Chocolate Hearts Duo</b> — ₹899\n` +
    `   Custom Chocolate Engraving: <b>"Happy Anniversary Riya ❤️"</b>\n` +
    `   Custom Box Cover Add-On: <b>Included (+₹100)</b>\n` +
    `   Free Greeting Letter: <b>Included</b> — "To my favorite person, every moment with you is sweeter than dark Belgian chocolate."\n\n` +
    `💰 <b>PAYMENT &amp; REWARDS SUMMARY:</b>\n` +
    `   <b>Total Paid: ₹999</b> (Prepaid / UPI)\n` +
    `   Reward Points Earned: <b>+135 pts</b>\n\n` +
    `📍 <b>DELIVERY ADDRESS:</b>\n` +
    `Flat 402, Sea Breeze Residency, Bandra West, Mumbai, Maharashtra 400050\n\n` +
    `🗺️ <b>GOOGLE MAPS PIN:</b>\n` +
    `<a href="https://maps.google.com/?q=19.0596,72.8295">Open Exact Location on Google Maps</a>\n\n` +
    (coverUrl ? `🎁 <a href="${coverUrl}">Download Custom Box Cover (7-Day Link)</a>\n` : '') +
    (letterUrl ? `📎 <a href="${letterUrl}">Download Greeting Card (7-Day Link)</a>` : '');

  const callTg = async (method: string, payload: Record<string, unknown>) => {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return { ok: r.ok, data: await r.json().catch(() => ({})) };
  };

  let msgRes = await callTg('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: false,
  });

  if (!msgRes.data?.ok && msgRes.data?.parameters?.migrate_to_chat_id) {
    chatId = String(msgRes.data.parameters.migrate_to_chat_id);
    await admin
      .from('store_settings')
      .upsert({ key: 'telegram_supergroup_chat_id', value: chatId, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    msgRes = await callTg('sendMessage', {
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: false,
    });
  }

  let photosSent = 0;
  if (coverUrl) {
    const p1 = await callTg('sendPhoto', {
      chat_id: chatId,
      photo: coverUrl,
      caption: '🎁 Sample Custom Box Cover — #SW-2026-TEST01 [TEST ORDER — DO NOT DISPATCH] • Aarav Sharma',
    });
    if (p1.ok && p1.data?.ok) photosSent += 1;
  }
  if (letterUrl) {
    const p2 = await callTg('sendPhoto', {
      chat_id: chatId,
      photo: letterUrl,
      caption: '📎 Sample Greeting Card — #SW-2026-TEST01 [TEST ORDER — DO NOT DISPATCH] • Aarav Sharma',
    });
    if (p2.ok && p2.data?.ok) photosSent += 1;
  }

  return {
    ok: Boolean(msgRes.ok && msgRes.data?.ok),
    chat_id: chatId,
    message_id: msgRes.data?.result?.message_id || null,
    photos_sent: photosSent,
    cover_signed_url_created: Boolean(coverUrl),
    letter_signed_url_created: Boolean(letterUrl),
  };
}
