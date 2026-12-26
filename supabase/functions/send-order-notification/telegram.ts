import { collectMediaSignedUrls } from './media.ts';

export async function sendTelegramAlert(admin: any, orderId: string, tgHtml: string | null) {
  const token = Deno.env.get('TELEGRAM_BOT_TOKEN') || '';
  let chatId = Deno.env.get('TELEGRAM_CHAT_ID') || '';
  if (!tgHtml || !token || !chatId) return { skipped: true };

  try {
    const { data: claimed } = await admin
      .from('customer_orders')
      .update({ telegram_notified_at: new Date().toISOString() })
      .eq('id', orderId)
      .is('telegram_notified_at', null)
      .select('id, order_number, customer_name, ordered_products, greeting_letter_path, box_cover_path')
      .maybeSingle();

    if (!claimed) return { skipped: true, deduplicated: true };

    const { data: ov } = await admin
      .from('store_settings')
      .select('value')
      .eq('key', 'telegram_supergroup_chat_id')
      .maybeSingle();
    if (ov?.value) chatId = String(ov.value);

    const { linksHtml, photos } = await collectMediaSignedUrls(admin, claimed);
    const fullText = linksHtml ? tgHtml + '\n\n' + linksHtml : tgHtml;

    const callTg = async (method: string, payload: Record<string, unknown>) => {
      const r = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
    };

    let attempt = await callTg('sendMessage', {
      chat_id: chatId,
      text: fullText,
      parse_mode: 'HTML',
      disable_web_page_preview: false,
    });

    let migratedTo: string | null = null;
    if (!attempt.data?.ok && attempt.data?.parameters?.migrate_to_chat_id) {
      migratedTo = String(attempt.data.parameters.migrate_to_chat_id);
      await admin
        .from('store_settings')
        .upsert(
          { key: 'telegram_supergroup_chat_id', value: migratedTo, updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );
      chatId = migratedTo;
      attempt = await callTg('sendMessage', {
        chat_id: chatId,
        text: fullText,
        parse_mode: 'HTML',
        disable_web_page_preview: false,
      });
    }

    if (!attempt.ok || !attempt.data?.ok) {
      await admin.from('customer_orders').update({ telegram_notified_at: null }).eq('id', orderId);
      return { ok: false, error: attempt.data?.description || 'Telegram HTTP ' + attempt.status };
    }

    for (const p of photos) {
      await callTg('sendPhoto', {
        chat_id: chatId,
        photo: p.url,
        caption: p.label + ' — Order #' + claimed.order_number + ' • ' + claimed.customer_name,
      }).catch(() => {});
    }

    return {
      ok: true,
      message_id: attempt.data?.result?.message_id || null,
      photos_sent: photos.length,
      ...(migratedTo ? { migrated_to_chat_id: migratedTo } : {}),
    };
  } catch (e) {
    await admin
      .from('customer_orders')
      .update({ telegram_notified_at: null })
      .eq('id', orderId)
      .catch(() => {});
    return { ok: false, error: e instanceof Error ? e.message : 'Telegram network error' };
  }
}
