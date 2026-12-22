import { defineEventHandler, setResponseHeader } from 'h3'
import { LOCALES } from '../../shared/i18n'

const SITE = 'https://ionutnechita.ro'
// Public, indexable pages only, each in every language: the Romanian path, then the others.
const PAGES: Record<string, string>[] = [
  { ro: '/', en: '/en', de: '/de' },
  { ro: '/confidentialitate', en: '/en/privacy', de: '/de/datenschutz' },
]

export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'cache-control', 'public, max-age=3600')
  // Each address names its versions in the other languages (hreflang).
  const urls = PAGES.flatMap(page => LOCALES.map((locale) => {
    const alternates = LOCALES.map(other =>
      `    <xhtml:link rel="alternate" hreflang="${other.code}" href="${SITE}${page[other.code]}"/>`).join('\n')
    return `  <url>\n    <loc>${SITE}${page[locale.code]}</loc>\n${alternates}\n  </url>`
  })).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`
})
