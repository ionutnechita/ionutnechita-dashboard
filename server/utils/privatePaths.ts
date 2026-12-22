import { withoutLocale } from '../../shared/i18n'

const PRIVATE_PREFIXES = ['/dashboard', '/account', '/api/private']

/** Whether a request path (the query string is ignored) belongs to the signed-in area. */
export function isPrivatePath(path: string): boolean {
  // In any language: /en/account is the account too.
  const pathname = withoutLocale(path.split('?', 1)[0] ?? '')
  return PRIVATE_PREFIXES.some(prefix => pathname === prefix || pathname.startsWith(`${prefix}/`))
}
