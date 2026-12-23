import type { Integration } from './types'

function serviceUrl(value: string): string | null {
  if (!URL.canParse(value)) return null
  const url = new URL(value)
  // fetch() refuses addresses that carry a user name or a password.
  return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null
}

/**
 * Reads NUXT_MONITORED_SERVICES: "Name=https://address" entries separated by commas.
 * An entry without a usable address stays in the list as not configured, so that a
 * typing mistake is visible in the dashboard.
 */
export function parseServices(value: unknown): Integration[] {
  if (typeof value !== 'string') return []
  return value.split(',').map(entry => entry.trim()).filter(Boolean).map((entry, index) => {
    const separator = entry.indexOf('=')
    const url = separator < 0 ? null : serviceUrl(entry.slice(separator + 1).trim())
    const name = (separator < 0 ? entry : entry.slice(0, separator)).trim()
    // An address without a name: it can hold a secret, and names reach the browser.
    // Left empty, for the dashboard to name it by its number in the page's language.
    const unnamed = !name || name.includes('://')
    return {
      id: `service-${index + 1}`,
      name: unnamed ? '' : name,
      configured: () => url !== null && !unnamed,
      async check(_context, signal) {
        // A redirect, for example to a sign-in page, is an answer too.
        const response = await fetch(url!, { signal, redirect: 'manual' })
        await response.body?.cancel()
        if (response.status >= 500) return 'down'
        return response.status >= 400 ? 'degraded' : 'ok'
      },
    }
  })
}
