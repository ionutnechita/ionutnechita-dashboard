import { describe, expect, it } from 'vitest'
import { assertOwner, parseOwnerIds } from '../server/utils/requireOwner'

describe('parseOwnerIds', () => {
  it('trims ids and drops empty ones', () => {
    expect(parseOwnerIds(' user_a, ,user_b,')).toEqual(['user_a', 'user_b'])
  })

  it.each([undefined, null, '', ' , ', 5, {}])('reads %s as nobody', value => expect(parseOwnerIds(value)).toEqual([]))
})

describe('assertOwner', () => {
  it('returns the id of an owner', () => {
    expect(assertOwner('user_b', 'user_a,user_b')).toBe('user_b')
  })

  it.each([null, undefined, ''])('rejects a signed-out visitor (%s) with 401', (userId) => {
    expect(() => assertOwner(userId, 'user_a')).toThrow(expect.objectContaining({ status: 401 }))
  })

  it.each([
    ['another user', 'user_x', 'user_a'],
    ['part of an id', 'user_', 'user_a'],
    ['different case', 'USER_A', 'user_a'],
    ['an empty list', 'user_a', ''],
    ['a missing list', 'user_a', undefined],
  ])('rejects %s with 403', (_name, userId, owners) => {
    expect(() => assertOwner(userId, owners)).toThrow(expect.objectContaining({ status: 403 }))
  })
})
