import { EventEmitter, once } from 'node:events'
import { createServer, get } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createApp, createRouter, defineEventHandler, toNodeListener } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import health from '../server/api/health'

type RequestHook = (event: unknown) => void

async function loadHook(): Promise<RequestHook> {
  vi.stubGlobal('defineNitroPlugin', (plugin: unknown) => plugin)
  const { default: plugin } = await import('../server/plugins/request-log')
  let hook: RequestHook | undefined
  const register = (_name: string, given: RequestHook) => { hook = given }
  Reflect.apply(plugin, undefined, [{ hooks: { hook: register } }])
  if (!hook) throw new Error('the plugin registered no hook')
  return hook
}

function makeEvent(req: object) {
  const setHeader = vi.fn()
  const res = Object.assign(new EventEmitter(), { statusCode: 200, writableFinished: true, setHeader })
  return { method: 'GET', path: '/api/health?token=abc', node: { req, res } }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('request log plugin', () => {
  it('writes one line without the query string, cookies or address', async () => {
    const hook = await loadHook()
    const event = makeEvent({ headers: { cookie: 'session=abc' }, socket: { remoteAddress: '192.0.2.1' } })
    const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true)
    hook(event)
    event.node.res.emit('close')
    const lines = write.mock.calls.map(([line]) => String(line))
    write.mockRestore()
    expect(lines).toHaveLength(1)
    const entry = JSON.parse(lines[0] ?? '')
    expect(entry).toEqual({
      ts: expect.any(String), level: 'info', requestId: expect.any(String),
      method: 'GET', path: '/api/health', status: 200, ms: expect.any(Number),
    })
    expect(event.node.res.setHeader).toHaveBeenCalledWith('X-Request-Id', entry.requestId)
  })

  it('leaves calls that Nitro makes to itself alone', async () => {
    const hook = await loadHook()
    const event = makeEvent({ headers: {}, __unenv__: undefined })
    hook(event)
    expect(event.node.res.setHeader).not.toHaveBeenCalled()
    expect(event.node.res.listenerCount('close')).toBe(0)
  })

  it('logs finished and aborted requests of a real server', async () => {
    const hook = await loadHook()
    const app = createApp({ onRequest: event => hook(event) })
    const router = createRouter({ preemptive: true })
    router.use('/api/health', health)
    let reached = () => {}
    const hanging = new Promise<void>((resolve) => { reached = resolve })
    router.use('/api/hang', defineEventHandler(() => {
      reached()
      return new Promise(() => {})
    }))
    app.use(router)
    const server = createServer(toNodeListener(app))
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

    const lines: string[] = []
    const write = vi.spyOn(process.stdout, 'write').mockImplementation((line) => {
      lines.push(String(line))
      return true
    })
    try {
      const response = await fetch(`${base}/api/health?token=abc`, { method: 'HEAD' })
      await vi.waitFor(() => expect(lines).toHaveLength(1))
      // The answer and the log line carry the same id.
      expect(JSON.parse(lines[0] ?? '')).toMatchObject({
        method: 'HEAD', path: '/api/health', status: 200, requestId: response.headers.get('x-request-id'),
      })

      const request = get(`${base}/api/hang`)
      request.on('error', () => {})
      await hanging
      request.destroy()
      await vi.waitFor(() => expect(lines).toHaveLength(2))
      expect(JSON.parse(lines[1] ?? '')).toMatchObject({ path: '/api/hang', aborted: true })
    }
    finally {
      write.mockRestore()
      server.closeAllConnections()
      server.close()
    }
  })
})
