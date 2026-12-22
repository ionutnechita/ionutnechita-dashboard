import { describe, expect, it } from 'vitest'
import { isPrivatePath } from '../server/utils/privatePaths'

describe('isPrivatePath', () => {
  it.each([
    '/dashboard', '/dashboard/', '/dashboard/x', '/dashboard?tab=1', '/account', '/api/private/status',
    '/en/dashboard', '/de/account', '/de/account/', '/EN/dashboard?x=1',
  ])('covers %s', path => expect(isPrivatePath(path)).toBe(true))

  it.each([
    '/', '/login', '/dashboardx', '/accounts', '/api/health', '/api/privatex', '/x/dashboard', '/?next=/dashboard',
    '/en', '/de/login', '/fr/dashboard', '/english/dashboard', '/en/accounts',
  ])('leaves %s public', path => expect(isPrivatePath(path)).toBe(false))
})
