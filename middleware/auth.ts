import { until } from '@vueuse/core'
import { localePrefix, withoutLocale } from '#shared/i18n'

const CLERK_TIMEOUT_MS = 4000
const AUTH_PAGES = ['/login', '/sign-up']

// Decides only which page to show. The server checks access to the data itself.
export default defineNuxtRouteMiddleware(async (to, from) => {
  if (import.meta.server) return

  const clerk = useClerk()
  const { isLoaded, isSignedIn } = useAuth()

  if (!isLoaded.value) {
    // While Clerk activates a new session it reports "not loaded" and waits for
    // this navigation to finish, so waiting here would block the sign-in.
    if (clerk.value?.loaded && AUTH_PAGES.includes(withoutLocale(from.path).toLowerCase())) return

    await until(isLoaded).toBe(true, { timeout: CLERK_TIMEOUT_MS })
  }

  if (isSignedIn.value) return

  // Also the way out when Clerk is slow or down: the login page keeps waiting,
  // returns here if the session turns up, and offers a retry if it does not.
  // The sign-in page in the language of the page asked for.
  return navigateTo({ path: `${localePrefix(to.path)}/login`, query: { redirect: to.fullPath } }, { replace: true })
})
