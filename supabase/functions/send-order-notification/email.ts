import { sendLuxuryEmail } from '../_shared/mailer.ts';

export async function dispatchOrderEmail(admin: any, prep: any) {
  if (!prep?.should_send) {
    return {
      skipped: !prep?.deduplicated,
      deduplicated: Boolean(prep?.deduplicated),
      reason: prep?.reason || null,
    };
  }

  const mailRes = await sendLuxuryEmail({
    to: prep.recipient_email,
    subject: prep.subject,
    html: prep.html,
  });

  await admin.from('email_notification_logs').upsert(
    {
      order_id: prep.order_id,
      order_number: prep.order_number,
      recipient_email: prep.recipient_email,
      event_type: prep.event_type,
      status: mailRes.ok ? 'sent' : 'failed',
      resend_id: mailRes.messageId || null,
      error_message: mailRes.ok ? null : mailRes.error || 'Email delivery failed',
      payload: mailRes.ok
        ? { subject: prep.subject, provider: mailRes.provider }
        : { error: mailRes.error, provider: mailRes.provider },
    },
    { onConflict: 'order_id,event_type' }
  );

  return mailRes.ok
    ? { ok: true, sent: true, provider: mailRes.provider, resend_id: mailRes.messageId || null }
    : { ok: false, error: mailRes.error || 'Email delivery failed' };
}
