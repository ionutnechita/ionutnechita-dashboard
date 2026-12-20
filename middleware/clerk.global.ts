import { ensureClerk, pageNeedsClerk } from '~/utils/clerk'

// Runs before middleware/auth.ts, which uses Clerk.
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.client && pageNeedsClerk(to.path)) await ensureClerk(useNuxtApp())
})
