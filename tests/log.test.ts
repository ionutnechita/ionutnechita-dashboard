import { describe, expect, it } from 'vitest'
import { loggablePath, requestLogLevel } from '../server/utils/log'

describe('request log', () => {
  it('drops the query string', () => {
    expect(loggablePath('/dashboard?__clerk_handshake=secret')).toBe('/dashboard')
  })

  it.each([
    ['/api/v1?x=1', 200, 5, 'info'],
    ['/api/nope', 404, 5, 'info'],
    ['/', 500, 5, 'error'],
    ['/', 200, 1500, 'warn'],
    ['/', 200, 5, null],
    ['/apix', 404, 5, null],
  ])('%s %i in %i ms is logged as %s', (path, status, ms, level) => {
    expect(requestLogLevel(path, status, ms)).toBe(level)
  })
})
