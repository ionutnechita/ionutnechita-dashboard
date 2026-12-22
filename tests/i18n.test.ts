import { describe, expect, it } from 'vitest'
import { localePrefix, withoutLocale } from '../shared/i18n'

describe('withoutLocale', () => {
  it.each([
    ['/en', '/'], ['/de/', '/'], ['/en/account', '/account'], ['/de?x=1', '/?x=1'], ['/en#about', '/#about'],
    ['/DE/Account', '/Account'],
  ])('%s → %s', (path, expected) => expect(withoutLocale(path)).toBe(expected))

  it.each(['/', '/account', '/ro/account', '/english', '/enx/account', '/fr', '/x/en'])('leaves %s', path =>
    expect(withoutLocale(path)).toBe(path))
})

describe('localePrefix', () => {
  it.each([['/en/account', '/en'], ['/DE', '/de'], ['/', ''], ['/account', ''], ['/english', '']])('%s → %j', (path, expected) =>
    expect(localePrefix(path)).toBe(expected))
})
