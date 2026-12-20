/** The Clerk host named inside a publishable key: pk_test_<base64 of "host$">. */
export function clerkHost(publishableKey: string): string | null {
  const encoded = /^pk_(?:test|live)_([A-Za-z0-9+/=]+)$/.exec(publishableKey)?.[1]
  if (!encoded) return null
  const host = Buffer.from(encoded, 'base64').toString('utf8').replace(/\$$/, '')
  return /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(host) ? host : null
}

/** The policy of an HTML page: scripts of this site and of Clerk, and inline ones with the nonce. */
export function contentSecurityPolicy(nonce: string, publishableKey: string): string {
  const host = clerkHost(publishableKey)
  const clerk = host ? [`https://${host}`] : []
  // Clerk shows Cloudflare's challenge on sign-up.
  const challenge = 'https://challenges.cloudflare.com'
  const telemetry = publishableKey.startsWith('pk_test_') ? ['https://clerk-telemetry.com'] : []
  const directives: [string, ...string[]][] = [
    ['default-src', '\'self\''],
    ['script-src', '\'self\'', `'nonce-${nonce}'`, ...clerk, challenge],
    // Vue and Clerk set styles inline.
    ['style-src', '\'self\'', '\'unsafe-inline\''],
    ['img-src', '\'self\'', 'data:', 'https://img.clerk.com'],
    ['font-src', '\'self\'', 'data:'],
    ['connect-src', '\'self\'', ...clerk, ...telemetry],
    ['worker-src', '\'self\'', 'blob:'],
    ['frame-src', challenge],
    ['form-action', '\'self\''],
    ['object-src', '\'none\''],
    ['base-uri', '\'self\''],
    ['frame-ancestors', '\'none\''],
  ]
  return directives.map(parts => parts.join(' ')).join('; ')
}

/** Marks the script tags of a rendered page. Nuxt escapes "<" in the data it embeds. */
export function addNonce(html: string, nonce: string): string {
  return html.replace(/<script(?=[\s>])/g, `<script nonce="${nonce}"`)
}
