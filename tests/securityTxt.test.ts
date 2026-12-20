import { describe, expect, it } from 'vitest'
import { securityTxt } from '../server/utils/securityTxt'

describe('securityTxt', () => {
  const body = securityTxt('https://example.com', 'me@example.com', '2026-12-20T20:00:00.000Z')

  it('has the fields RFC 9116 requires', () => {
    expect(body).toBe([
      'Contact: mailto:me@example.com',
      'Expires: 2027-06-18T20:00:00Z',
      'Preferred-Languages: ro, en',
      'Canonical: https://example.com/.well-known/security.txt',
      '',
    ].join('\n'))
  })

  it('expires in less than a year when the build time is unknown', () => {
    const expires = Date.parse(/Expires: (\S+)/.exec(securityTxt('https://example.com', 'a@b.c', 'unknown'))![1]!)
    expect(expires - Date.now()).toBeGreaterThan(170 * 86_400_000)
    expect(expires - Date.now()).toBeLessThan(365 * 86_400_000)
  })
})
