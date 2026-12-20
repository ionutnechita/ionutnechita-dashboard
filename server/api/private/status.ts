import { cached, checkIntegrations, integrations } from '../../integrations/registry'
import { parseServices } from '../../integrations/services'
import type { IntegrationContext } from '../../integrations/types'
import { toBuildInfo } from '../../utils/buildInfo'
import { defineApi } from '../../utils/defineApi'
import { requireOwner } from '../../utils/requireOwner'

const integrationStatus = cached((context: IntegrationContext, services: unknown) =>
  checkIntegrations(context, [...integrations, ...parseServices(services)]))

export default defineApi(async (event) => {
  const config = useRuntimeConfig(event)
  requireOwner(event, config.ownerUserIds)
  return {
    version: toBuildInfo(config.build),
    uptimeSeconds: Math.floor(process.uptime()),
    memoryMb: Math.round(process.memoryUsage.rss() / 1024 / 1024),
    integrations: await integrationStatus({
      clerkPublishableKey: config.public.clerk.publishableKey ?? '',
      clerkSecretKeySet: Boolean(config.clerk.secretKey),
      fetchLocal: path => useNitroApp().localFetch(path),
    }, config.monitoredServices),
  }
})
