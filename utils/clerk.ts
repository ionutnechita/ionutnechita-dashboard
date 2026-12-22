import { shallowRef } from 'vue'
import type { NuxtApp } from '#app'
import { withoutLocale } from '#shared/i18n'

type ClerkSession = Awaited<ReturnType<typeof import('./clerkSession')['startClerk']>>

const CLERK_PAGES = ['/login', '/sign-up', '/account', '/dashboard']

/** Whether a page, in any language, cannot work without Clerk. The router ignores the letter case, so this does too. */
export function pageNeedsClerk(path: string): boolean {
  const lower = withoutLocale(path).toLowerCase()
  return CLERK_PAGES.some(page => lower === page || lower.startsWith(`${page}/`))
}

/** Whether this browser was signed in (Clerk keeps the time in a cookie, 0 when signed out) or returns from Clerk. */
export const mayBeSignedIn = (cookies: string, search: string): boolean =>
  /(?:^|;\s*)__client_uat(?:_[^=;]+)?=[1-9]/.test(cookies) || /[?&]__clerk_/.test(search)

/** Empty until Clerk has been started. Set in the browser only. */
export const clerkSession = shallowRef<ClerkSession | null>(null)

let starting: Promise<void> | undefined

/** Starts Clerk once; a failed download can be tried again. */
export function ensureClerk(nuxtApp: NuxtApp): Promise<void> {
  starting ??= import('./clerkSession')
    .then(({ startClerk }) => startClerk(nuxtApp))
    .then((session) => { clerkSession.value = session })
    .catch((error) => {
      starting = undefined
      throw error
    })
  return starting
}
