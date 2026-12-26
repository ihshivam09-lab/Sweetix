import DOMPurify from 'dompurify';

/**
 * Strips all HTML tags, event handlers, and script payloads using cure53/DOMPurify.
 */
export function sanitizeText(value: unknown, maxLength = 500): string {
  const raw = String(value ?? '');
  const clean = DOMPurify.sanitize(raw, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  }).trim();
  return maxLength > 0 ? clean.slice(0, maxLength) : clean;
}

/**
 * Validates URLs to allow only safe http(s) or relative paths (blocks javascript: / data: XSS).
 */
export function sanitizeUrl(value: unknown): string {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}
