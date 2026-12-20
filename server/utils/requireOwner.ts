import type { H3Event } from 'h3'
import { ApiError } from './apiError'

/** Reads NUXT_OWNER_USER_IDS: Clerk user ids separated by commas. */
export function parseOwnerIds(value: unknown): string[] {
  return typeof value === 'string' ? value.split(',').map(id => id.trim()).filter(Boolean) : []
}

/** Throws 401 when signed out and 403 for anyone not listed. An empty list admits nobody. */
export function assertOwner(userId: string | null | undefined, ownerUserIds: unknown): string {
  if (!userId) throw new ApiError(401, 'Sign in to use this endpoint.')
  if (!parseOwnerIds(ownerUserIds).includes(userId)) {
    throw new ApiError(403, 'This account is not an owner of this site.')
  }
  return userId
}

/**
 * Every private endpoint calls this itself. The Clerk middleware only says who is
 * asking; on a path it does not cover there is no auth, and that counts as signed out.
 */
export function requireOwner(event: H3Event, ownerUserIds: unknown): string {
  const auth: (() => { userId?: string | null }) | undefined = event.context.auth
  return assertOwner(auth?.().userId, ownerUserIds)
}
