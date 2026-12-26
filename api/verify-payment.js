import crypto from 'node:crypto';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ verified: false, error: 'Method not allowed' });
  }

  try {
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    if (!keySecret) {
      return res.status(500).json({ verified: false, error: 'Razorpay server secret not configured.' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const razorpay_order_id = String(body.razorpay_order_id || '');
    const razorpay_payment_id = String(body.razorpay_payment_id || '');
    const razorpay_signature = String(body.razorpay_signature || '');

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ verified: false, error: 'Missing Razorpay verification fields.' });
    }

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(razorpay_signature, 'utf8');
    const verified = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!verified) {
      return res.status(400).json({ verified: false, error: 'Payment signature verification failed.' });
    }

    return res.status(200).json({
      verified: true,
      razorpay_order_id,
      razorpay_payment_id,
    });
  } catch (err) {
    return res.status(500).json({
      verified: false,
      error: err instanceof Error ? err.message : 'Signature verification error.',
    });
  }
}
