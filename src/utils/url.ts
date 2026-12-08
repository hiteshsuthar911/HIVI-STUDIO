/** Prefix a public path with the configured `base`, e.g. url('/images/x.png') → '/mac/images/x.png'. */
export const url = (path = '/') => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\//, '');

/**
 * Sanitize an internal path, anchor, or external URL so unsafe schemes (`javascript:`, `data:`, etc.)
 * are rejected and plain `http://` external links are upgraded to `https://`.
 */
export function safeHref(raw: string | undefined | null, fallback = ''): string {
  const value = String(raw ?? '').trim();
  if (!value) return fallback;

  if (value.startsWith('#')) {
    return /^#[A-Za-z0-9_-]+$/.test(value) ? value : fallback;
  }

  // Allow root-relative internal paths, rejecting protocol-relative //evil.com
  if (value.startsWith('/') && !value.startsWith('//')) {
    return value;
  }

  const normalized =
    !/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(value) && /^[\w.-]+\.[a-z]{2,}/i.test(value) ? `https://${value}` : value;

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    if (parsed.protocol === 'http:') {
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        return parsed.toString();
      }
      parsed.protocol = 'https:';
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/** Return true when `href` points cleanly to an external `https:` (or local `http:`) URL. */
export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
