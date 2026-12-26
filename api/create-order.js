export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || '').trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();

    if (!keyId || !keySecret) {
      return res.status(500).json({ error: 'Razorpay server credentials not configured.' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const amountPaise = Math.round(Number(body.amount || 0));
    const currency = String(body.currency || 'INR').toUpperCase();
    const receipt = String(body.receipt || `sw_${Date.now()}`).slice(0, 40);

    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return res.status(400).json({ error: 'Minimum order amount is 100 paise (INR 1).' });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount: amountPaise, currency, receipt }),
    });

    const rzpData = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok || !rzpData?.id) {
      return res.status(rzpRes.status || 500).json({
        error: rzpData?.error?.description || 'Failed to create Razorpay order.',
      });
    }

    return res.status(200).json({
      order_id: rzpData.id,
      amount: rzpData.amount,
      currency: rzpData.currency,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to create Razorpay order.',
    });
  }
}
