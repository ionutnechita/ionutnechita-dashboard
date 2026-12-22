import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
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

const ROOT = join(__dirname, '..')
const sources = (path: string): string[] =>
  statSync(path).isDirectory()
    ? readdirSync(path).flatMap(name => sources(join(path, name)))
    : /\.(vue|ts)$/.test(path) ? [path] : []
const SOURCES = ['components', 'composables', 'layouts', 'pages', 'app.vue', 'error.vue'].flatMap(name => sources(join(ROOT, name)))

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

  // A key with no message is shown as written, in every language, and no
  // other check would notice. Keys built at run time are not checked here.
  it('hold every key the code asks for by name', () => {
    const known = new Set(entries(LOCALES.ro!).map(([key]) => key))
    const used = SOURCES.flatMap(path =>
      [...readFileSync(path, 'utf8').matchAll(/(?<![\w.$])\$?t\(\s*(['"])([\w.-]+)\1/g)]
        .map(match => `${relative(ROOT, path)}: ${match[2]}`))
    expect(used.length).toBeGreaterThan(100)
    expect(used.filter(entry => !known.has(entry.split(': ')[1]!))).toEqual([])
  })
})
