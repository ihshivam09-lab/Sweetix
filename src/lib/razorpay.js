import { supabase } from './supabase';

async function extractInvokeError(error, data, fallback) {
  if (data?.error) return data.error;
  if (error?.context && typeof error.context.json === 'function') {
    try {
      const body = await error.context.json();
      if (body?.error) return body.error;
    } catch {
      // ignore parse errors
    }
  }
  return error?.message || fallback;
}

export async function createRazorpayOrder({ amountPaise, currency = 'INR', receipt }) {
  const payload = {
    amount: Math.round(Number(amountPaise || 0)),
    currency,
    receipt: receipt || `sw_${Date.now()}`,
  };

  let localErrMsg = '';
  // Try same-origin /api/create-order first (active in Vite dev server / Node host)
  try {
    const res = await fetch('/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.status !== 404 && res.status !== 405) {
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.order_id) {
        return data;
      }
      localErrMsg = data?.error || `Order creation failed (${res.status})`;
    }
  } catch (err) {
    localErrMsg = err instanceof Error ? err.message : 'Local /api/create-order unreachable';
  }

  // Fallback to Supabase Edge Function (production static Firebase Hosting)
  if (!supabase) {
    throw new Error(`[create-order] ${localErrMsg || 'Payment backend is not configured.'}`);
  }
  const { data, error } = await supabase.functions.invoke('razorpay-create-order', {
    body: payload,
  });
  if (error || !data?.order_id) {
    const edgeErr = await extractInvokeError(error, data, 'Unable to create Razorpay order.');
    throw new Error(`[create-order] ${edgeErr}${localErrMsg ? ` (local: ${localErrMsg})` : ''}`);
  }
  return data;
}

export async function verifyRazorpayPayment({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  customer_order_id = '',
  order_payload = null,
  amount_inr = 0,
  currency = 'INR',
  payment_method = 'Razorpay',
  customer_email = '',
  user_id = '',
  app_url = '',
}) {
  const payload = {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    customer_order_id,
    order_payload,
    amount_inr,
    currency,
    payment_method,
    customer_email,
    user_id,
    app_url,
  };

  // Prefer Supabase Edge Function first when order_payload is provided so SERVICE_ROLE inserts atomically
  if (supabase && order_payload) {
    try {
      const { data, error } = await supabase.functions.invoke('razorpay-verify-payment', {
        body: payload,
      });
      if (!error && data?.verified) {
        return data;
      }
      const errMsg = await extractInvokeError(error, data, '');
      if (errMsg && !errMsg.toLowerCase().includes('not configured') && !errMsg.toLowerCase().includes('401')) {
        throw new Error(errMsg);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || '');
      if (!msg.toLowerCase().includes('not configured') && !msg.toLowerCase().includes('non-2xx') && !msg.toLowerCase().includes('401')) {
        throw err;
      }
    }
  }

  try {
    const res = await fetch('/api/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.status !== 404 && res.status !== 405) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.verified) {
        throw new Error(data?.error || 'Payment signature verification failed.');
      }
      return data;
    }
  } catch (err) {
    if (err instanceof Error && !err.message.includes('Failed to fetch')) {
      throw err;
    }
  }

  if (!supabase) {
    throw new Error('[verify-payment] Payment verification backend is not configured.');
  }
  const { data, error } = await supabase.functions.invoke('razorpay-verify-payment', {
    body: payload,
  });
  if (error || !data?.verified) {
    throw new Error(
      `[verify-payment] ${await extractInvokeError(error, data, 'Payment signature verification failed.')}`
    );
  }
  return data;
}

export function openRazorpayCheckout({
  orderId,
  amountPaise,
  currency = 'INR',
  keyId,
  customerName = 'SWEETIX Customer',
  customerEmail = '',
  customerPhone = '',
  onSuccess,
  onDismiss,
  onError,
}) {
  const publicKey = keyId || import.meta.env.VITE_RAZORPAY_KEY_ID || '';
  if (!publicKey) {
    onError?.('[checkout-modal] Payment key is missing. Please contact support.');
    return;
  }
  if (typeof window === 'undefined' || typeof window.Razorpay !== 'function') {
    onError?.('[checkout-modal] Razorpay Checkout failed to load. Please refresh and try again.');
    return;
  }

  const rzp = new window.Razorpay({
    key: publicKey,
    amount: amountPaise,
    currency,
    name: 'SWEETIX Chocolatier',
    description: 'Handcrafted Personalized Chocolate Order',
    order_id: orderId,
    prefill: {
      name: customerName,
      email: customerEmail,
      contact: customerPhone,
    },
    theme: {
      color: '#24130F',
    },
    modal: {
      ondismiss: () => {
        onDismiss?.();
      },
    },
    handler: (response) => {
      onSuccess?.(response);
    },
  });

  rzp.on('payment.failed', (resp) => {
    const parts = [
      resp?.error?.description,
      resp?.error?.reason ? `(${resp.error.reason})` : '',
      resp?.error?.code ? `[${resp.error.code}]` : '',
    ].filter(Boolean);
    onError?.(`[checkout-modal] ${parts.join(' ') || 'Payment could not be completed. Please try again.'}`);
  });

  rzp.open();
}
