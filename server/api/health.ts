import { defineApi } from '../utils/defineApi'

// Liveness only. It must not call Clerk: an outage there would fail a good deploy.
export default defineApi(() => ({ status: 'ok' as const }))
