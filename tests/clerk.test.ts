import { describe, expect, it } from 'vitest'
import { mayBeSignedIn, pageNeedsClerk } from '../utils/clerk'

describe('pageNeedsClerk', () => {
  it.each(['/login', '/sign-up', '/account', '/dashboard', '/dashboard/', '/dashboard/x', '/Login', '/ACCOUNT', '/en/login', '/de/dashboard', '/DE/Account'])('%s: yes', path => expect(pageNeedsClerk(path)).toBe(true))
  it.each(['/', '/confidentialitate', '/accounts', '/nope', '/en', '/de/datenschutz', '/fr/login'])('%s: no', path => expect(pageNeedsClerk(path)).toBe(false))
})

describe('mayBeSignedIn', () => {
  it.each([
    ['__client_uat=1766260000', ''],
    ['a=b; __client_uat_AbC-1_x=1766260000', ''],
    ['', '?__clerk_db_jwt=x'],
    ['', '?a=b&__clerk_ticket=x'],
  ])('%s %s: yes', (cookies, search) => expect(mayBeSignedIn(cookies, search)).toBe(true))
  it.each([
    ['', ''],
    ['__client_uat=0; __client_uat_AbC=0', ''],
    ['x__client_uat=1', ''],
    ['sidebar_state=true', '?redirect=/account'],
  ])('%s %s: no', (cookies, search) => expect(mayBeSignedIn(cookies, search)).toBe(false))
})
