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

function escapeHtml(raw: string): string {
  return String(raw || '')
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
    const customerEmail = String(body?.customer_email || '').trim();
    if (!customerEmail || !customerEmail.includes('@')) {
      return json({ ok: false, error: 'Valid customer_email is required.' }, 400);
    }

    const rawName = String(body?.customer_name || '').trim();
    const customerName = escapeHtml(rawName || 'Chocolate Lover');

    const siteUrl = (Deno.env.get('PUBLIC_SITE_URL') || 'https://sweetix.in').replace(/\/+$/, '');
    const shopUrl = escapeHtml(`${siteUrl}/`);
    const heroImageUrl = escapeHtml(`${siteUrl}/images/welcome-hero.jpg`);
    const supportEmail = escapeHtml(
      String(Deno.env.get('SUPPORT_EMAIL') || 'sweetix.care@gmail.com').trim()
    );
    const currentYear = String(new Date().getFullYear() || 2026);

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Welcome to SWEETIX Chocolatier</title>
<style>
body { margin:0; padding:0; background:#160802; font-family:Georgia,'Times New Roman',serif; }
table { border-collapse:collapse; border-spacing:0; }
.wrapper { width:100%; background:#160802; padding:30px 10px; }
.container { max-width:620px; width:100%; background:#251007; border:1px solid #A77A43; }
.button { display:inline-block; padding:16px 34px; background:#D9AD70; color:#291006 !important; text-decoration:none; font-family:Arial,sans-serif; font-size:12px; font-weight:bold; letter-spacing:2px; border-radius:30px; }
@media(max-width:600px) {
  .content { padding:25px 18px !important; }
  .heading { font-size:32px !important; }
}
</style>
</head>
<body>
<table width="100%" role="presentation" class="wrapper">
<tr><td align="center">
<table width="100%" role="presentation" class="container">
<tr>
<td align="center" style="padding:35px 15px 25px;">
  <div style="font-size:43px;letter-spacing:6px;font-weight:bold;color:#EAC58D;">SWEETIX</div>
  <div style="font-size:10px;letter-spacing:6px;color:#D1AB76;margin-top:5px;">C H O C O L A T I E R</div>
  <div style="font-size:17px;color:#D9AD70;margin-top:20px;">❧ &nbsp; ✦ &nbsp; ❧</div>
  <div style="font-size:20px;font-style:italic;color:#F0D2A2;margin-top:8px;">Sweetix for Sweets.</div>
</td>
</tr>
<tr>
<td>
  <img src="${heroImageUrl}" width="620" alt="SWEETIX Premium Chocolatier" style="width:100%;max-width:620px;height:auto;display:block;">
</td>
</tr>
<tr>
<td align="center" class="content" style="padding:40px 35px;">
  <div style="font-size:11px;letter-spacing:4px;color:#D9AD70;">A NEW CHAPTER OF SWEETNESS</div>
  <div style="font-size:35px;color:#EAC58D;margin:22px 0;">✦</div>
  <h1 class="heading" style="font-size:39px;font-weight:normal;line-height:1.3;color:#F0D2A2;margin:0 0 18px;">Welcome to Our<br>Sweet World!</h1>
  <p style="font-size:16px;line-height:1.9;color:#E2C9A6;">
    Hello <strong style="color:#F0D2A2;">${customerName}</strong>,<br><br>
    We're absolutely delighted to welcome you to the SWEETIX family!<br><br>
    You've just stepped into a world where premium chocolates, delightful flavours and beautiful moments come together.<br><br>
    Whether you're treating yourself or making someone's day sweeter, we're here to make every moment special.
  </p>
  <div style="border-top:1px solid #78512E;border-bottom:1px solid #78512E;padding:22px 10px;margin-top:28px;">
    <div style="font-size:23px;color:#F0D2A2;font-style:italic;">Life is better with chocolate.</div>
    <div style="font-size:11px;letter-spacing:3px;color:#C5A77F;margin-top:12px;">AND LIFE IS SWEETER WITH SWEETIX.</div>
  </div>
</td>
</tr>
<tr>
<td style="padding:15px 25px 35px;">
  <h2 style="font-size:25px;font-weight:normal;color:#EAC58D;text-align:center;">A Little More About Us</h2>
  <table width="100%" role="presentation">
    <tr>
      <td align="center" width="33%" style="padding:15px 5px;">
        <div style="font-size:26px;color:#D9AD70;">◇</div>
        <div style="font-size:13px;color:#F0D2A2;">Premium<br>Quality</div>
      </td>
      <td align="center" width="33%" style="padding:15px 5px;">
        <div style="font-size:26px;color:#D9AD70;">♡</div>
        <div style="font-size:13px;color:#F0D2A2;">Crafted<br>with Love</div>
      </td>
      <td align="center" width="33%" style="padding:15px 5px;">
        <div style="font-size:26px;color:#D9AD70;">✧</div>
        <div style="font-size:13px;color:#F0D2A2;">Rich<br>Flavours</div>
      </td>
    </tr>
  </table>
</td>
</tr>
<tr>
<td align="center" style="padding:35px 20px;background:#1A0A04;border-top:1px solid #76502C;">
  <h2 style="font-size:27px;font-weight:normal;color:#F0D2A2;">Ready for Something Sweet?</h2>
  <p style="font-size:14px;color:#DCC29F;line-height:1.8;margin-bottom:25px;">Explore our delightful chocolate collection and find your new favourite indulgence.</p>
  <a href="${shopUrl}" class="button">EXPLORE OUR CHOCOLATES →</a>
  <p style="font-size:13px;color:#C5A77F;margin-top:28px;font-style:italic;">Your sweetest moments start here.</p>
</td>
</tr>
<tr>
<td align="center" style="padding:35px 20px;">
  <div style="font-size:26px;color:#EAC58D;letter-spacing:4px;">SWEETIX</div>
  <div style="font-size:10px;color:#C5A77F;letter-spacing:5px;margin-top:5px;">CHOCOLATIER</div>
  <div style="font-size:18px;color:#F0D2A2;font-style:italic;margin-top:17px;">Sweetix for Sweets.</div>
  <p style="font-size:13px;color:#DCC29F;line-height:1.8;">With love and sweetness,<br><strong style="color:#EAC58D;">Team SWEETIX</strong></p>
</td>
</tr>
<tr>
<td align="center" style="padding:25px 20px;background:#120601;border-top:1px solid #76502C;">
  <p style="font-size:12px;color:#C5A77F;line-height:1.9;">Need assistance?<br><a href="mailto:${supportEmail}" style="color:#EAC58D;text-decoration:none;">${supportEmail}</a></p>
  <div style="height:1px;background:#51351F;margin:20px 0;"></div>
  <p style="font-size:11px;color:#957757;line-height:1.9;">You received this email because you created an account with SWEETIX.<br><br>© ${currentYear} SWEETIX Chocolatier.<br>All Rights Reserved.</p>
</td>
</tr>
</table>
</td></tr>
</table>
</body>
</html>`;

    const mailRes = await sendLuxuryEmail({
      to: customerEmail,
      subject: 'Welcome to SWEETIX Chocolatier! ✦ Your Sweetest Moments Start Here',
      html,
    });

    if (!mailRes.ok) {
      return json(
        {
          ok: false,
          provider: mailRes.provider || null,
          error: mailRes.error || 'Unable to send welcome email.',
        },
        mailRes.statusCode || 500
      );
    }

    return json({
      ok: true,
      provider: mailRes.provider,
      id: mailRes.messageId || null,
    });
  } catch (err) {
    console.error('send-welcome-email error:', err);
    return json({ ok: false, error: 'Unable to send welcome email.' }, 500);
  }
});
