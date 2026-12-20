import type { Integration } from './types'

/** The Clerk host encoded in a publishable key (pk_test_ or pk_live_, base64 of "host$"). */
export function clerkHost(publishableKey: string): string | null {
  const encoded = /^pk_(?:test|live)_([\w+/=-]+)$/.exec(publishableKey)?.[1]
  if (!encoded) return null
  const host = /^([a-z0-9-]+(?:\.[a-z0-9-]+)+)\$$/i.exec(Buffer.from(encoded, 'base64').toString('utf8'))
  return host?.[1] ?? null
}

export const clerk: Integration = {
  id: 'clerk',
  name: 'Clerk',
  configured: context => context.clerkSecretKeySet && clerkHost(context.clerkPublishableKey) !== null,
  async check(context, signal) {
    // The public signing keys, which sessions are verified with. No secret is sent.
    const url = `https://${clerkHost(context.clerkPublishableKey)}/.well-known/jwks.json`
    const response = await fetch(url, { signal, redirect: 'error' })
    await response.body?.cancel()
    if (response.ok) return 'ok'
    return response.status >= 500 ? 'down' : 'degraded'
  },
}
