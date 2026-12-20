import { clerk } from './clerk'
import { publicApi } from './publicApi'
import type { Integration, IntegrationContext, IntegrationStatus } from './types'

/** To add a service, write one file next to this one and list it here. */
export const integrations: readonly Integration[] = [clerk, publicApi]

export const CHECK_TIMEOUT_MS = 2000
export const CACHE_MS = 60_000

async function checkOne(
  integration: Integration,
  context: IntegrationContext,
  timeoutMs: number,
): Promise<IntegrationStatus> {
  const { id, name, check } = integration
  let configured = false
  try {
    configured = integration.configured(context)
  }
  catch {
    return { id, name, configured, state: 'unknown', latencyMs: null }
  }
  if (!configured || !check) return { id, name, configured, state: 'unknown', latencyMs: null }

  const controller = new AbortController()
  let timer: NodeJS.Timeout | undefined
  // A race, because a check may ignore the abort signal.
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('timeout'))
      controller.abort()
    }, timeoutMs)
  })
  const start = performance.now()
  try {
    const state = await Promise.race([check(context, controller.signal), timeout])
    return { id, name, configured, state, latencyMs: Math.round(performance.now() - start) }
  }
  catch {
    return { id, name, configured, state: 'down', latencyMs: null }
  }
  finally {
    clearTimeout(timer)
  }
}

/** Checks every integration in parallel. One that fails does not affect the others. */
export function checkIntegrations(
  context: IntegrationContext,
  list: readonly Integration[] = integrations,
  timeoutMs = CHECK_TIMEOUT_MS,
): Promise<IntegrationStatus[]> {
  return Promise.all(list.map(integration => checkOne(integration, context, timeoutMs)))
}

/** Keeps the last result for a while; requests that arrive during a check share it. */
export function cached<A extends unknown[], T>(
  load: (...args: A) => Promise<T>,
  ttlMs = CACHE_MS,
): (...args: A) => Promise<T> {
  let entry: { value: Promise<T>, expires: number } | undefined
  return (...args) => {
    if (entry && Date.now() < entry.expires) return entry.value
    const current = { value: load(...args), expires: Date.now() + ttlMs }
    entry = current
    current.value.catch(() => {
      if (entry === current) entry = undefined
    })
    return current.value
  }
}
