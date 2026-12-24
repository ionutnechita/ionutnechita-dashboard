import { randomBytes } from 'node:crypto'
import { addNonce, contentSecurityPolicy } from '../utils/csp'

// The nonce is new for each answer, so pages must not be kept in a shared cache.
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:response', (response, { event }) => {
    if (typeof response.body !== 'string' || !response.body.includes('<html')) return
    const nonce = randomBytes(16).toString('base64')
    response.body = addNonce(response.body, nonce)
    response.headers = {
      ...response.headers,
      'content-security-policy': contentSecurityPolicy(nonce, useRuntimeConfig(event).public.clerk.publishableKey ?? ''),
      // A window this page opens may still answer it (a sign-in popup), but
      // a page that opens this one gets no handle on it.
      'cross-origin-opener-policy': 'same-origin-allow-popups',
    }
  })
})
