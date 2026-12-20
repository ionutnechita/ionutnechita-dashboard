import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createApp, eventHandler, toNodeListener } from 'h3'
import type { EventHandler } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { signedOutOnError } from '../server/utils/signedOutOnError'

async function request(authenticate: EventHandler) {
  const app = createApp()
  app.use(eventHandler(signedOutOnError(authenticate)))
  app.use(eventHandler(event => ({ signedIn: Boolean(event.context.auth) })))
  const server = createServer(toNodeListener(app))
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const response = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/x?token=secret`, { redirect: 'manual' })
    return { status: response.status, body: await response.text() }
  }
  finally {
    server.closeAllConnections()
    server.close()
  }
}

afterEach(() => vi.restoreAllMocks())

describe('signedOutOnError', () => {
  it('goes on as signed out, and logs neither the message nor the query string', async () => {
    const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true)
    const answer = await request(eventHandler((event) => {
      event.context.auth = () => ({ userId: 'user_a' })
      throw new SyntaxError('bad token abc')
    }))
    const log = write.mock.calls.map(call => String(call[0])).join('')
    expect(answer).toEqual({ status: 200, body: JSON.stringify({ signedIn: false }) })
    expect(log).toContain('"error":"SyntaxError"')
    expect(log).not.toMatch(/secret|abc/)
  })

  it('passes a returned response on', async () => {
    const answer = await request(eventHandler(() => new Response(null, { status: 307, headers: { location: '/y' } })))
    expect(answer.status).toBe(307)
  })
})
