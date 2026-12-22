import { withoutLocale } from '#shared/i18n'

const DEFAULT_REDIRECT = '/dashboard'

const MAX_LENGTH = 2048
const BASE = 'http://same-origin.invalid'
// Going back to these after sign-in would loop.
const AUTH_PAGES = ['/login', '/sign-up']

/**
 * Returns the path if it stays on this site, otherwise the fallback.
 * Takes unknown because query values can be missing or repeated.
 */
export function safeRedirect(path: unknown, fallback = DEFAULT_REDIRECT): string {
  if (typeof path !== 'string' || path.length > MAX_LENGTH) return fallback
  if (!path.startsWith('/') || /[\\\p{Cc}]/u.test(path)) return fallback

  let url: URL
  try {
    url = new URL(path, BASE)
  } catch {
    return fallback
  }

  // Checked after parsing: '/.//host' only becomes '//host' once normalized.
  if (url.origin !== BASE || url.pathname.includes('//')) return fallback

  const page = withoutLocale(url.pathname).toLowerCase().replace(/\/$/, '')
  if (AUTH_PAGES.includes(page)) return fallback

  return url.pathname + url.search + url.hash
}
