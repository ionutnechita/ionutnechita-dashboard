import { defineEventHandler, getQuery, setResponseHeader } from 'h3'
import { profile } from '#shared/content'
import { vcard } from '#shared/vcard'
import { DEFAULT_LOCALE, LOCALES } from '../../shared/i18n'
import ro from '../../i18n/locales/ro.json'
import en from '../../i18n/locales/en.json'
import de from '../../i18n/locales/de.json'

const SITE_URL = 'https://ionutnechita.ro'
const LOCATIONS: Record<string, string> = { ro: ro.profile.location, en: en.profile.location, de: de.profile.location }

// The contact card a phone adds to its contacts in one tap, in the language
// of the page it came from (?lang=en); Romanian without one.
export default defineEventHandler((event) => {
  const asked = getQuery(event).lang
  const code = LOCALES.find(locale => locale.code === asked)?.code ?? DEFAULT_LOCALE
  setResponseHeader(event, 'content-type', 'text/vcard; charset=utf-8')
  setResponseHeader(event, 'content-disposition', 'attachment; filename="ionut-nechita.vcf"')
  setResponseHeader(event, 'cache-control', 'public, max-age=3600')
  return vcard(profile, {
    site: code === DEFAULT_LOCALE ? SITE_URL : `${SITE_URL}/${code}`,
    location: LOCATIONS[code]!,
  })
})
