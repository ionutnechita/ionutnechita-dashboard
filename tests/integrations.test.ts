import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clerk, clerkHost } from '../server/integrations/clerk'
import { cached, checkIntegrations } from '../server/integrations/registry'
import type { Integration, IntegrationContext } from '../server/integrations/types'

const key = `pk_test_${Buffer.from('demo.clerk.accounts.dev$').toString('base64')}`
const context: IntegrationContext = {
  clerkPublishableKey: key,
  clerkSecretKeySet: true,
  fetchLocal: async () => new Response('{}'),
}
const make = (id: string, check?: Integration['check'], configured = true): Integration => ({
  id, name: id, configured: () => configured, check,
})

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('checkIntegrations', () => {
  it('reports each state without one check affecting another', async () => {
    const skipped = vi.fn(async () => 'ok' as const)
    const result = await checkIntegrations(context, [
      make('good', async () => 'ok'),
      make('broken', async () => { throw new Error('secret') }),
      make('no-check'),
      make('not-configured', skipped, false),
      { ...make('bad-config', skipped), configured: () => { throw new Error('secret') } },
    ])
    expect(result).toEqual([
      { id: 'good', name: 'good', configured: true, state: 'ok', latencyMs: expect.any(Number) },
      { id: 'broken', name: 'broken', configured: true, state: 'down', latencyMs: null },
      { id: 'no-check', name: 'no-check', configured: true, state: 'unknown', latencyMs: null },
      { id: 'not-configured', name: 'not-configured', configured: false, state: 'unknown', latencyMs: null },
      { id: 'bad-config', name: 'bad-config', configured: false, state: 'unknown', latencyMs: null },
    ])
    expect(skipped).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('gives up after 2 seconds on a check that ignores its signal', async () => {
    let signal: AbortSignal | undefined
    const pending = checkIntegrations(context, [
      make('stuck', (_context, given) => {
        signal = given
        return new Promise(() => {})
      }),
    ])
    let done = false
    void pending.then(() => { done = true })
    await vi.advanceTimersByTimeAsync(1999)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect((await pending)[0]).toMatchObject({ state: 'down', latencyMs: null })
    expect(signal?.aborted).toBe(true)
  })
})

describe('cached', () => {
  it('shares one result for 60 seconds', async () => {
    const load = vi.fn(async () => ({}))
    const get = cached(load)
    const [first, second] = await Promise.all([get(), get()])
    expect(second).toBe(first)
    await vi.advanceTimersByTimeAsync(59_999)
    await get()
    expect(load).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    await get()
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('does not keep a failure', async () => {
    const load = vi.fn(async () => 'ok').mockRejectedValueOnce(new Error('once'))
    const get = cached(load)
    await expect(get()).rejects.toThrow('once')
    expect(await get()).toBe('ok')
  })
})

describe('clerk', () => {
  it('reads the host from the publishable key', () => {
    expect(clerkHost(key)).toBe('demo.clerk.accounts.dev')
  })

  it.each(['', 'pk_test_', 'sk_test_abc', `pk_test_${Buffer.from('evil.example/path$').toString('base64')}`])(
    'rejects the key %j', value => expect(clerkHost(value)).toBeNull(),
  )

  it('is configured only with both keys', () => {
    expect(clerk.configured(context)).toBe(true)
    expect(clerk.configured({ ...context, clerkSecretKeySet: false })).toBe(false)
    expect(clerk.configured({ ...context, clerkPublishableKey: '' })).toBe(false)
  })

  it.each([[200, 'ok'], [404, 'degraded'], [503, 'down']])('maps status %i to %s', async (status, state) => {
    const fetchMock = vi.fn(async () => new Response('{}', { status }))
    vi.stubGlobal('fetch', fetchMock)
    expect((await checkIntegrations(context, [clerk]))[0]?.state).toBe(state)
    expect(fetchMock).toHaveBeenCalledWith('https://demo.clerk.accounts.dev/.well-known/jwks.json', expect.anything())
  })
})
