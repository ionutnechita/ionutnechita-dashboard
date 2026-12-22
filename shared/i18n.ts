/** The site's languages. Romanian is the default and has no prefix: /, /en, /de. */
export const LOCALES = [
  { code: 'ro', language: 'ro-RO', name: 'Română', file: 'ro.json' },
  { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
  { code: 'de', language: 'de-DE', name: 'Deutsch', file: 'de.json' },
] as const

export type LocaleCode = typeof LOCALES[number]['code']

export const DEFAULT_LOCALE: LocaleCode = 'ro'

/** The prefixes of the other languages: '', '/en', '/de'. */
export const LOCALE_PREFIXES = LOCALES.map(locale => (locale.code === DEFAULT_LOCALE ? '' : `/${locale.code}`))

const PREFIX = new RegExp(`^/(?:${LOCALES.filter(locale => locale.code !== DEFAULT_LOCALE).map(locale => locale.code).join('|')})(?=[/?#]|$)`, 'i')

/** A path without its language prefix: /en/account → /account, /de → /, /de?x=1 → /?x=1. */
export function withoutLocale(path: string): string {
  const prefix = PREFIX.exec(path)
  if (!prefix) return path
  const rest = path.slice(prefix[0].length)
  return rest.startsWith('/') ? rest : `/${rest}`
}

/** A path's language prefix, '' for Romanian: /en/account → /en. */
export function localePrefix(path: string): string {
  return PREFIX.exec(path)?.[0].toLowerCase() ?? ''
}
