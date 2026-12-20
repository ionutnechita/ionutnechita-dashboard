import { createError } from 'h3'
import { describe, expect, it } from 'vitest'
import { ApiError, toProblem } from '../server/utils/apiError'

describe('toProblem', () => {
  it('shows the detail of an ApiError', () => {
    expect(toProblem(new ApiError(404, 'No such project.'), 'r1')).toEqual({
      type: 'about:blank', title: 'Not Found', status: 404, detail: 'No such project.', requestId: 'r1',
    })
  })

  it('keeps the status of an h3 error but not its message', () => {
    expect(toProblem(createError({ statusCode: 400, message: 'secret' }), 'r1')).toEqual({
      type: 'about:blank', title: 'Bad Request', status: 400, requestId: 'r1',
    })
  })

  it.each([
    ['a plain error', new Error('secret')],
    ['an upstream error with a status', Object.assign(new Error('secret'), { statusCode: 404 })],
    ['a thrown string', 'secret'],
    ['nothing', undefined],
    ['a status that is not an error', new ApiError(200)],
  ])('turns %s into a generic 500', (_name, error) => {
    expect(toProblem(error, 'r1')).toEqual({
      type: 'about:blank', title: 'Internal Server Error', status: 500, requestId: 'r1',
    })
  })
})
