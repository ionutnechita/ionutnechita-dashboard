import type { H3Event } from 'h3'
import { defineApi } from './defineApi'

export interface Envelope<T> {
  data: T
  meta: { apiVersion: '1' }
}

/** A public v1 endpoint: cached for five minutes and readable from any site. */
export function defineApiV1<T>(handler: (event: H3Event) => T | Promise<T>) {
  return defineApi<Envelope<T>>(
    async event => ({ data: await handler(event), meta: { apiVersion: '1' } }),
    { maxAge: 300, cors: true },
  )
}
