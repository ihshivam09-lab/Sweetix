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

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  try {
    const keyId = (Deno.env.get('RAZORPAY_KEY_ID') || '').trim();
    const keySecret = (Deno.env.get('RAZORPAY_KEY_SECRET') || '').trim();
    if (!keyId || !keySecret) {
      return json({ ok: false, error: 'Razorpay server credentials not configured.' }, 401);
    }

    const body = await req.json().catch(() => ({}));
    const amount = Math.round(Number(body?.amount || 0));
    const currency = String(body?.currency || 'INR').toUpperCase();
    const receipt = String(body?.receipt || `sw_${Date.now()}`).slice(0, 40);

    if (!Number.isFinite(amount) || amount < 100) {
      return json({ ok: false, error: 'Minimum order amount is 100 paise (₹1).' }, 400);
    }

    const authHeader = 'Basic ' + btoa(`${keyId}:${keySecret}`);
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount, currency, receipt }),
    });

    const data = await rzpRes.json().catch(() => ({}));
    if (rzpRes.status === 401) {
      return json({ ok: false, error: 'Razorpay authentication failed.' }, 401);
    }
    if (!rzpRes.ok || !data?.id) {
      return json(
        { ok: false, error: data?.error?.description || 'Failed to create Razorpay order.' },
        500
      );
    }

    return json({
      ok: true,
      order_id: data.id,
      amount: data.amount,
      currency: data.currency,
      key_id: keyId,
    });
  } catch (err) {
    console.error('razorpay-create-order error:', err);
    return json({ ok: false, error: 'Unable to create Razorpay order.' }, 500);
  }
});
