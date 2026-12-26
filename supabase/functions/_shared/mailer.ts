import nodemailer from 'npm:nodemailer@6';

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export interface SendMailResult {
  ok: boolean;
  provider?: 'smtp' | 'resend';
  messageId?: string | null;
  error?: string;
  statusCode?: number;
}

async function sendViaSmtp(input: SendMailInput): Promise<SendMailResult | null> {
  const gmailUser = (Deno.env.get('GMAIL_USER') || '').trim();
  const gmailPass = (Deno.env.get('GMAIL_APP_PASSWORD') || '').replace(/\s+/g, '').trim();
  const smtpHost = (Deno.env.get('SMTP_HOST') || (gmailUser && gmailPass ? 'smtp.gmail.com' : '')).trim();
  const smtpPort = Number((Deno.env.get('SMTP_PORT') || '465').trim()) || 465;
  const smtpUser = (Deno.env.get('SMTP_USER') || gmailUser).trim();
  const smtpPass = (Deno.env.get('SMTP_PASS') || gmailPass).replace(/\s+/g, '').trim();

  if (!smtpHost || !smtpUser || !smtpPass) {
    return null;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const fromHeader =
      (Deno.env.get('SENDER_EMAIL') || '').trim() || `SWEETIX Chocolatier <${smtpUser}>`;

    const info = await transporter.sendMail({
      from: fromHeader,
      to: input.to,
      subject: input.subject,
      html: input.html,
      replyTo: input.replyTo || smtpUser,
    });

    return {
      ok: true,
      provider: 'smtp',
      messageId: info?.messageId || null,
      statusCode: 200,
    };
  } catch (err) {
    return {
      ok: false,
      provider: 'smtp',
      error: err instanceof Error ? err.message : 'SMTP send failed',
      statusCode: 500,
    };
  }
}

async function sendViaResend(input: SendMailInput): Promise<SendMailResult | null> {
  const resendApiKey = (Deno.env.get('RESEND_API_KEY') || '').trim();
  if (!resendApiKey) return null;

  const fromEmail =
    (Deno.env.get('SENDER_EMAIL') || 'SWEETIX Chocolatier <onboarding@resend.dev>').trim();

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        provider: 'resend',
        error: data?.message || `Resend HTTP ${res.status}`,
        statusCode: res.status,
      };
    }

    return {
      ok: true,
      provider: 'resend',
      messageId: data?.id || null,
      statusCode: 200,
    };
  } catch (err) {
    return {
      ok: false,
      provider: 'resend',
      error: err instanceof Error ? err.message : 'Resend request failed',
      statusCode: 500,
    };
  }
}

export async function sendLuxuryEmail(input: SendMailInput): Promise<SendMailResult> {
  // Prefer Gmail/SMTP first when configured so any customer email delivers without domain restrictions
  const smtpAttempt = await sendViaSmtp(input);
  if (smtpAttempt?.ok) return smtpAttempt;

  const resendAttempt = await sendViaResend(input);
  if (resendAttempt?.ok) return resendAttempt;

  if (smtpAttempt && !smtpAttempt.ok) return smtpAttempt;
  if (resendAttempt && !resendAttempt.ok) return resendAttempt;

  return {
    ok: false,
    statusCode: 400,
    error:
      'No email provider configured. Add GMAIL_USER + GMAIL_APP_PASSWORD (or verified-domain RESEND_API_KEY) in Supabase Edge Function Secrets.',
  };
}
