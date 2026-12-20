import { createHash } from 'node:crypto'
import {
  defineEventHandler,
  getRequestHeader,
  removeResponseHeader,
  setResponseHeader,
  setResponseStatus,
  type EventHandler,
  type EventHandlerRequest,
  type H3Event,
} from 'h3'
import { ApiError, toProblem } from './apiError'
import { logLine, loggablePath } from './log'
import { ensureRequestId } from './requestId'

export interface ApiOptions {
  /** Seconds that shared caches may keep the answer. Without it nothing is stored. */
  maxAge?: number
  /** Let any site read the answer, without credentials. */
  cors?: boolean
}

const NO_STORE = 'private, no-store'

/** If-None-Match uses weak comparison, and nginx makes the tag weak when it compresses. */
export function matchesEtag(header: string | undefined, etag: string): boolean {
  if (!header) return false
  const strong = (tag: string) => tag.trim().replace(/^W\//, '')
  return header.split(',').some(tag => tag.trim() === '*' || strong(tag) === strong(etag))
}

/**
 * Wraps a read-only JSON endpoint: GET and HEAD, cache headers, ETag, and
 * problem+json errors. Route files must not be named *.get.ts, because h3 has no
 * HEAD fallback for them. Node drops the body of a HEAD answer by itself.
 */
export function defineApi<T>(
  handler: (event: H3Event) => T | Promise<T>,
  options: ApiOptions = {},
): EventHandler<EventHandlerRequest, Promise<T>> {
  const respond = async (event: H3Event): Promise<string | null> => {
    const requestId = ensureRequestId(event)
    if (options.cors) setResponseHeader(event, 'Access-Control-Allow-Origin', '*')
    try {
      if (event.method !== 'GET' && event.method !== 'HEAD') {
        setResponseHeader(event, 'Allow', 'GET, HEAD')
        throw new ApiError(405)
      }
      const body = JSON.stringify(await handler(event))
      if (options.maxAge === undefined) {
        setResponseHeader(event, 'Cache-Control', NO_STORE)
      }
      else {
        const etag = `"${createHash('sha256').update(body).digest('base64url').slice(0, 27)}"`
        setResponseHeader(event, 'Cache-Control', `public, max-age=${options.maxAge}`)
        setResponseHeader(event, 'ETag', etag)
        if (matchesEtag(getRequestHeader(event, 'if-none-match'), etag)) {
          setResponseStatus(event, 304)
          return null
        }
      }
      setResponseHeader(event, 'Content-Type', 'application/json; charset=utf-8')
      return body
    }
    catch (error) {
      const problem = toProblem(error, requestId)
      if (problem.status >= 500) {
        logLine('error', {
          requestId,
          path: loggablePath(event.path),
          error: error instanceof Error ? (error.stack ?? error.message) : String(error),
        })
      }
      removeResponseHeader(event, 'ETag')
      setResponseHeader(event, 'Cache-Control', NO_STORE)
      setResponseHeader(event, 'Content-Type', 'application/problem+json; charset=utf-8')
      setResponseStatus(event, problem.status, problem.title)
      return JSON.stringify(problem)
    }
  }
  // Serialized here for the ETag; typed as T, which is what $fetch callers get.
  return defineEventHandler(respond) as unknown as EventHandler<EventHandlerRequest, Promise<T>>
}
