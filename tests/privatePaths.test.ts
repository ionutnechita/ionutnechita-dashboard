import { describe, expect, it } from 'vitest'
import { isPrivatePath } from '../server/utils/privatePaths'

describe('isPrivatePath', () => {
  it.each([
    '/dashboard', '/dashboard/', '/dashboard/x', '/dashboard?tab=1', '/account', '/api/private/status',
  ])('covers %s', path => expect(isPrivatePath(path)).toBe(true))

  it.each([
    '/', '/login', '/dashboardx', '/accounts', '/api/health', '/api/privatex', '/x/dashboard', '/?next=/dashboard',
  ])('leaves %s public', path => expect(isPrivatePath(path)).toBe(false))
})
