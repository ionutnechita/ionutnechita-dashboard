import { describe, expect, it } from 'vitest'
import de from '../i18n/locales/de.json'
import en from '../i18n/locales/en.json'
import ro from '../i18n/locales/ro.json'

type Messages = { [key: string]: string | Messages }

/** Every message as [key, text]. */
const entries = (messages: Messages, prefix = ''): [string, string][] =>
  Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value]] : entries(value, `${prefix}${key}.`))

const LOCALES = { ro, en, de } as Record<string, Messages>

describe('the messages', () => {
  it('have the same keys in every language', () => {
    const keys = (messages: Messages) => entries(messages).map(([key]) => key).sort()
    expect(keys(LOCALES.en!)).toEqual(keys(LOCALES.ro!))
    expect(keys(LOCALES.de!)).toEqual(keys(LOCALES.ro!))
  })

  // The browser has no message compiler (nuxt.config.ts): a placeholder, a
  // linked message or a plural form would be shown as written.
  it.each(Object.keys(LOCALES))('are plain text in %s', (locale) => {
    const special = entries(LOCALES[locale]!).filter(([, text]) => /[{}@|]/.test(text) || !text.trim())
    expect(special).toEqual([])
  })
})
