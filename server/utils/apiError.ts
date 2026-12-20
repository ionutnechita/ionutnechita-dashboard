import { STATUS_CODES } from 'node:http'
import { isError } from 'h3'

/** RFC 9457 error body. */
export interface Problem {
  type: string
  title: string
  status: number
  detail?: string
  requestId: string
}

/** An error whose detail is meant for the client. Every other error is reported without one. */
export class ApiError extends Error {
  readonly status: number
  readonly detail?: string

  constructor(status: number, detail?: string) {
    super(detail ?? STATUS_CODES[status] ?? 'Error')
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

function statusOf(error: unknown): number {
  // Only errors raised on purpose keep their status. An error from a failed
  // upstream call can also carry a statusCode, and that one is not ours.
  if (error instanceof ApiError) return error.status
  if (isError(error) && !error.unhandled) return error.statusCode
  return 500
}

export function toProblem(error: unknown, requestId: string): Problem {
  const raw = statusOf(error)
  const status = raw >= 400 && raw <= 599 ? raw : 500
  const detail = error instanceof ApiError ? error.detail : undefined
  return {
    type: 'about:blank',
    title: STATUS_CODES[status] ?? 'Error',
    status,
    ...(detail ? { detail } : {}),
    requestId,
  }
}
