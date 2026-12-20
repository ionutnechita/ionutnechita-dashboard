import { defineEventHandler, setResponseHeader } from 'h3'

const SITE = 'https://ionutnechita.ro'
// Public, indexable pages only.
const PATHS = ['/', '/confidentialitate']

export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'cache-control', 'public, max-age=3600')
  const urls = PATHS.map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
})
