import { ensureClerk, mayBeSignedIn } from '~/utils/clerk'

// The header shows the dashboard and sign-out buttons to signed-in visitors.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    if (!mayBeSignedIn(document.cookie, location.search)) return
    ensureClerk(useNuxtApp()).catch(error => console.error('Clerk did not start:', error))
  })
})
