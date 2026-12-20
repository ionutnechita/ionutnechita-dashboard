import type { EventHandler } from 'h3'
import { logLine, loggablePath } from './log'
import { ensureRequestId } from './requestId'

/**
 * Clerk throws on a malformed token instead of calling it signed out. Without this,
 * anyone could get a 500 and a stack trace in the log for each request. The request
 * goes on without event.context.auth, which requireOwner answers with 401.
 */
export function signedOutOnError(authenticate: EventHandler) {
  return async (event: Parameters<EventHandler>[0]) => {
    try {
      return await authenticate(event)
    }
    catch (error) {
      event.context.auth = undefined
      logLine('warn', {
        requestId: ensureRequestId(event),
        path: loggablePath(event.path),
        message: 'authentication failed',
        error: error instanceof Error ? error.name : typeof error,
      })
    }
  }
}
