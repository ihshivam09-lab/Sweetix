export interface SavedDeliveryDetails {
  user_id?: string;
  email: string;
  full_name: string;
  phone_number: string;
  delivery_address: string;
  houseNo?: string;
  street?: string;
  city: string;
  state?: string;
  pincode: string;
  google_maps_link?: string | null;
  detected_latitude?: number | null;
  detected_longitude?: number | null;
  updated_at?: string;
}

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // 365 days
const VERIFIED_DELIVERY_COOKIE = 'sweetix_verified_delivery';
const VERIFIED_DELIVERY_STORAGE_KEY = 'sweetix_verified_delivery_backup';

export function getDeliveryCookieName(email?: string | null): string {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) return '';
  return `sweetix_delivery_${cleanEmail}`;
}

export function getProfileStorageKey(email?: string | null): string {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) return '';
  return `sweetix_profile_${cleanEmail}`;
}

export function isDeliveryDetailsComplete(details?: Partial<SavedDeliveryDetails> | null): boolean {
  if (!details) return false;
  const hasName = Boolean(String(details.full_name || '').trim());
  const digits = String(details.phone_number || '').replace(/\D/g, '');
  const validPhone =
    digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
  const hasAddress = Boolean(String(details.delivery_address || '').trim());
  const hasCity = Boolean(String(details.city || '').trim());
  const hasState = Boolean(String(details.state || '').trim());
  const validPin = /^\d{6}$/.test(String(details.pincode || '').trim());
  return hasName && validPhone && hasAddress && hasCity && hasState && validPin;
}

export function readDeliveryCookie(email?: string | null): SavedDeliveryDetails | null {
  if (typeof document === 'undefined') return null;
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) return null;
  const cookieNames = [getDeliveryCookieName(cleanEmail), VERIFIED_DELIVERY_COOKIE].filter(Boolean);

  const parts = document.cookie ? document.cookie.split('; ') : [];
  for (const name of cookieNames) {
    const targetPrefix = `${name}=`;
    for (const part of parts) {
      if (part.startsWith(targetPrefix)) {
        const rawValue = part.slice(targetPrefix.length);
        try {
          const parsed = JSON.parse(decodeURIComponent(rawValue)) as SavedDeliveryDetails;
          if (parsed && String(parsed.email || '').trim().toLowerCase() === cleanEmail) {
            return parsed;
          }
        } catch {
          // try next
        }
      }
    }
  }

  try {
    const scopedKey = getProfileStorageKey(cleanEmail);
    const rawScoped = scopedKey ? localStorage.getItem(scopedKey) : null;
    const rawBackup = rawScoped || localStorage.getItem(VERIFIED_DELIVERY_STORAGE_KEY);
    if (rawBackup) {
      const parsed = JSON.parse(rawBackup) as SavedDeliveryDetails;
      if (parsed && String(parsed.email || '').trim().toLowerCase() === cleanEmail) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function writeDeliveryCookie(
  email?: string | null,
  details?: Partial<SavedDeliveryDetails> | null
): SavedDeliveryDetails | null {
  if (typeof document === 'undefined') return null;
  const cleanEmail = String(email || details?.email || '').trim().toLowerCase();
  const cookieName = getDeliveryCookieName(cleanEmail);
  if (!cookieName || !details) return null;

  const payload: SavedDeliveryDetails = {
    user_id: details.user_id || '',
    email: cleanEmail,
    full_name: String(details.full_name || '').trim(),
    phone_number: String(details.phone_number || '').trim(),
    delivery_address: String(details.delivery_address || '').trim(),
    houseNo: details.houseNo ? String(details.houseNo).trim() : '',
    street: details.street ? String(details.street).trim() : '',
    city: String(details.city || '').trim(),
    state: details.state ? String(details.state).trim() : '',
    pincode: String(details.pincode || '').trim(),
    google_maps_link: details.google_maps_link || null,
    detected_latitude:
      typeof details.detected_latitude === 'number' ? details.detected_latitude : null,
    detected_longitude:
      typeof details.detected_longitude === 'number' ? details.detected_longitude : null,
    updated_at: new Date().toISOString(),
  };

  const encoded = encodeURIComponent(JSON.stringify(payload));
  const secureFlag =
    typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${cookieName}=${encoded}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secureFlag}`;
  document.cookie = `${VERIFIED_DELIVERY_COOKIE}=${encoded}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secureFlag}`;
  try {
    const scopedKey = getProfileStorageKey(cleanEmail);
    if (scopedKey) {
      localStorage.setItem(scopedKey, JSON.stringify(payload));
    }
    localStorage.setItem(VERIFIED_DELIVERY_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
  return payload;
}

export function clearDeliveryCookie(email?: string | null): void {
  if (typeof document === 'undefined') return;
  const cookieName = getDeliveryCookieName(email);
  [cookieName, VERIFIED_DELIVERY_COOKIE].filter(Boolean).forEach((name) => {
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
  });
  try {
    const scopedKey = getProfileStorageKey(email);
    if (scopedKey) localStorage.removeItem(scopedKey);
    localStorage.removeItem(VERIFIED_DELIVERY_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
