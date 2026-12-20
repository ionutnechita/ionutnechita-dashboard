import { clerkMiddleware } from '@clerk/nuxt/server'
import { isPrivatePath } from '../utils/privatePaths'
import { signedOutOnError } from '../utils/signedOutOnError'

const clerk = signedOutOnError(clerkMiddleware())

// Clerk returns its handshake redirect as the response, so it must be returned.
export default defineEventHandler((event) => {
  if (isPrivatePath(event.path)) return clerk(event)
})
