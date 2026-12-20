import clerkPlugin from '#clerk-plugin'
import type { NuxtApp } from '#app'

/** Only imported by utils/clerk.ts, so that Clerk's library stays out of the public pages. */
export async function startClerk(nuxtApp: NuxtApp) {
  await nuxtApp.runWithContext(() => clerkPlugin(nuxtApp))
  return nuxtApp.runWithContext(() => ({ clerk: useClerk(), isSignedIn: useAuth().isSignedIn }))
}
