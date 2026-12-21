import { defineEventHandler, setResponseHeader } from 'h3'
import { profile } from '#shared/content'
import { vcard } from '#shared/vcard'

// The contact card a phone adds to its contacts in one tap.
export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'text/vcard; charset=utf-8')
  setResponseHeader(event, 'content-disposition', 'attachment; filename="ionut-nechita.vcf"')
  setResponseHeader(event, 'cache-control', 'public, max-age=3600')
  return vcard(profile, 'https://ionutnechita.ro')
})
