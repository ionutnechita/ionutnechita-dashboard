import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createApp, createRouter, defineEventHandler, toNodeListener } from 'h3'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import unknownApi from '../server/api/[...]'
import apiRoot from '../server/api/index'
import health from '../server/api/health'
import privateStatus from '../server/api/private/status'
import v1 from '../server/api/v1/index'
import openapiRoute from '../server/api/v1/openapi.json'
import profileRoute from '../server/api/v1/profile'
import projectRoute from '../server/api/v1/projects/[slug]'
import projectsRoute from '../server/api/v1/projects/index'
import version from '../server/api/version'
import { defineApi, matchesEtag } from '../server/utils/defineApi'
import { openapi } from '../server/utils/openapi'
import { projects, published } from '../shared/content'
import { sampleProjects } from '../shared/content/samples'

const build = { version: '1.2.3', commit: 'abc1234', builtAt: '2026-01-01T00:00:00.000Z' }
const config = {
  ownerUserIds: 'user_owner',
  build: { ...build, internal: 'hidden' },
  clerk: { secretKey: '' },
  public: { clerk: { publishableKey: '' } },
}

// A real HTTP server, because HEAD and 304 depend on Node's own response handling.
let server: Server
let base: string

beforeAll(async () => {
  vi.stubGlobal('useRuntimeConfig', () => config)
  vi.stubGlobal('useNitroApp', () => ({ localFetch: async () => new Response('{}') }))
  const app = createApp()
  app.use(defineEventHandler((event) => {
    // Stands in for the Clerk middleware.
    const user = event.node.req.headers['x-test-user']
    if (user !== undefined) Object.assign(event.context, { auth: () => ({ userId: user === 'none' ? null : user }) })
  }))
  const router = createRouter({ preemptive: true })
  const routes = {
    '/api': apiRoot,
    '/api/**': unknownApi,
    '/api/health': health,
    '/api/version': version,
    '/api/private/status': privateStatus,
    '/api/v1': v1,
    '/api/v1/openapi.json': openapiRoute,
    '/api/v1/profile': profileRoute,
    '/api/v1/projects': projectsRoute,
    '/api/v1/projects/:slug': projectRoute,
    '/api/broken': defineApi(() => { throw new Error('secret detail') }, { maxAge: 60 }),
  }
  for (const [path, handler] of Object.entries(routes)) router.use(path, handler)
  app.use(router)
  server = createServer(toNodeListener(app))
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

afterAll(async () => {
  vi.unstubAllGlobals()
  await new Promise(resolve => server.close(resolve))
})

const get = (path: string, init?: RequestInit) => fetch(base + path, init)

async function expectProblem(response: Response, status: number) {
  expect(response.status).toBe(status)
  expect(response.headers.get('content-type')).toContain('application/problem+json')
  expect(response.headers.get('cache-control')).toContain('no-store')
  const body = await response.json()
  expect(body).toMatchObject({ type: 'about:blank', status, requestId: response.headers.get('x-request-id') })
  return body
}

describe('health and version', () => {
  it('answers GET and HEAD', async () => {
    const response = await get('/api/health')
    expect(await response.json()).toEqual({ status: 'ok' })
    expect(response.headers.get('cache-control')).toContain('no-store')
    const head = await get('/api/health', { method: 'HEAD' })
    expect(head.status).toBe(200)
    expect(await head.text()).toBe('')
  })

  it('reports the build and nothing else', async () => {
    expect(await (await get('/api/version')).json()).toEqual(build)
  })
})

describe('errors', () => {
  it.each(['/api', '/api/nope', '/api/v1/nope', '/api/v1/projects/a/b'])('answers %s with a JSON 404', async (path) => {
    await expectProblem(await get(path, { headers: { accept: 'text/html' } }), 404)
  })

  it('refuses other methods', async () => {
    const response = await get('/api/health', { method: 'POST' })
    expect(response.headers.get('allow')).toBe('GET, HEAD')
    await expectProblem(response, 405)
  })

  it('logs an unexpected error and does not reveal it', async () => {
    const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true)
    const response = await get('/api/broken?token=abc')
    const lines = write.mock.calls.map(([line]) => String(line)).join('')
    write.mockRestore()
    const body = await expectProblem(response, 500)
    expect(JSON.stringify(body)).not.toContain('secret')
    expect(lines).toContain('secret detail')
    expect(lines).toContain(body.requestId)
    expect(lines).not.toContain('token=abc')
  })

  it('ignores a request id sent by the client', async () => {
    const response = await get('/api/health', { headers: { 'x-request-id': 'mine' } })
    expect(response.headers.get('x-request-id')).toMatch(/^[0-9a-f-]{36}$/)
  })
})

describe('public API v1', () => {
  it('can be cached, read from any site and revalidated', async () => {
    const first = await get('/api/v1/profile')
    const etag = first.headers.get('etag') ?? ''
    expect(first.headers.get('cache-control')).toBe('public, max-age=300')
    expect(first.headers.get('access-control-allow-origin')).toBe('*')
    expect(await first.json()).toMatchObject({ data: { name: expect.any(String) }, meta: { apiVersion: '1' } })
    const second = await get('/api/v1/profile', { headers: { 'if-none-match': `W/${etag}` } })
    expect(second.status).toBe(304)
    expect(second.headers.get('etag')).toBe(etag)
    expect(await second.text()).toBe('')
  })

  it('lists only published projects', async () => {
    const { data } = await (await get('/api/v1/projects')).json()
    expect(data.map((item: { slug: string }) => item.slug)).toEqual(published(projects).map(item => item.slug))
  })

  it('hides every sample project', async () => {
    for (const { slug } of [...sampleProjects, ...projects.filter(item => item.status === 'sample')]) {
      await expectProblem(await get(`/api/v1/projects/${slug}`), 404)
    }
  })

  it('serves every path it documents and links to', async () => {
    const { data } = await (await get('/api/v1')).json()
    const documented = Object.keys(openapi.paths).filter(path => !path.includes('{'))
    for (const path of [...Object.values<string>(data), ...documented]) expect((await get(path)).status).toBe(200)
  })
})

describe('private status', () => {
  it.each([
    ['without the Clerk middleware', undefined, 401],
    ['signed out', 'none', 401],
    ['signed in as someone else', 'user_other', 403],
  ])('is closed %s', async (_name, user, status) => {
    await expectProblem(await get('/api/private/status', { headers: user ? { 'x-test-user': user } : {} }), status)
  })

  it('is closed to everyone when no owner is set', async () => {
    config.ownerUserIds = ''
    const response = await get('/api/private/status', { headers: { 'x-test-user': 'user_owner' } })
    config.ownerUserIds = 'user_owner'
    await expectProblem(response, 403)
  })

  it('answers the owner and is never stored', async () => {
    const response = await get('/api/private/status', { headers: { 'x-test-user': 'user_owner' } })
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(await response.json()).toEqual({
      version: build,
      uptimeSeconds: expect.any(Number),
      memoryMb: expect.any(Number),
      integrations: [
        { id: 'clerk', name: 'Clerk', configured: false, state: 'unknown', latencyMs: null },
        { id: 'public-api', name: 'API public', configured: true, state: 'ok', latencyMs: expect.any(Number) },
      ],
    })
  })
})

describe('matchesEtag', () => {
  it.each([
    ['"a"', true], ['W/"a"', true], ['"b", "a"', true], ['*', true], ['"b"', false], ['a', false], [undefined, false],
  ])('%s -> %s', (header, expected) => expect(matchesEtag(header, '"a"')).toBe(expected))
})
