export type IntegrationState = 'ok' | 'degraded' | 'down' | 'unknown'

/** What an integration may use. Secrets are reduced to whether they are set. */
export interface IntegrationContext {
  clerkPublishableKey: string
  clerkSecretKeySet: boolean
  /** Calls a route of this server without going through the network. */
  fetchLocal: (path: string) => Promise<Response>
}

export interface Integration {
  id: string
  name: string
  configured: (context: IntegrationContext) => boolean
  /** Runs only when configured. Throwing or running out of time counts as down. */
  check?: (context: IntegrationContext, signal: AbortSignal) => Promise<'ok' | 'degraded' | 'down'>
}

export interface IntegrationStatus {
  id: string
  name: string
  configured: boolean
  state: IntegrationState
  latencyMs: number | null
}
