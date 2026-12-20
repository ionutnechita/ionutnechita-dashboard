const DAY_MS = 24 * 60 * 60 * 1000
/** RFC 9116 asks for less than a year. Each deploy moves the date on. */
export const SECURITY_TXT_DAYS = 180

/** The body of /.well-known/security.txt (RFC 9116). */
export function securityTxt(site: string, email: string, builtAt: string): string {
  const built = Date.parse(builtAt)
  const from = Number.isNaN(built) ? Date.now() : built
  const expires = new Date(from + SECURITY_TXT_DAYS * DAY_MS).toISOString().replace(/\.\d{3}Z$/, 'Z')
  return [
    `Contact: mailto:${email}`,
    `Expires: ${expires}`,
    'Preferred-Languages: ro, en',
    `Canonical: ${site}/.well-known/security.txt`,
    '',
  ].join('\n')
}
