import { describe, expect, it } from 'vitest'
import { safeRedirect } from '../utils/safeRedirect'

describe('safeRedirect', () => {
  it.each(['/account', '/dashboard?tab=1', '/dashboard#top', '/en/account', '/de/dashboard?tab=1'])('keeps the local path %s', (path) => {
    expect(safeRedirect(path)).toBe(path)
  })

  it.each([
    'https://evil.example', '//evil.example', '/\\evil.example', '\\\\evil.example', '/\t/evil.example',
    '/\n/evil.example', '/.//evil.example', '/login', '/en/login', '/de/sign-up/', 'javascript:alert(1)', 'account', '', undefined, null, 5, ['/account', '//evil.example'],
  ])('replaces %j with the dashboard', path => expect(safeRedirect(path)).toBe('/dashboard'))

  it('uses the given fallback', () => {
    expect(safeRedirect('//evil.example', '/account')).toBe('/account')
  })
})
