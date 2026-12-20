import { ensureClerk, pageNeedsClerk } from '~/utils/clerk'

// Runs before middleware/auth.ts, which uses Clerk.
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server || !pageNeedsClerk(to.path)) return
  const nuxtApp = useNuxtApp()
  try {
    await ensureClerk(nuxtApp)
  }
  catch (error) {
    console.error('Clerk did not start:', error)
    // Already the first page of a load: loading it again would only repeat this.
    if (nuxtApp.isHydrating) throw createError({ statusCode: 503, fatal: true, cause: error })
    // A tab older than the last deploy asks for files that are gone. Nuxt reloads
    // by itself only for errors outside middleware.
    reloadNuxtApp({ path: to.fullPath, force: true })
    return abortNavigation()
  }
})
