import { randomUUID } from 'node:crypto'
import { setResponseHeader, type H3Event } from 'h3'

const ids = new WeakMap<H3Event, string>()

/** The id of this request. It is always ours: an id sent by the client is not trusted. */
export function ensureRequestId(event: H3Event): string {
  const known = ids.get(event)
  if (known) return known
  const id = randomUUID()
  ids.set(event, id)
  setResponseHeader(event, 'X-Request-Id', id)
  return id
}
