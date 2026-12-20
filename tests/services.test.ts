import { createServer } from 'node:http'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { checkIntegrations } from '../server/integrations/registry'
import { parseServices } from '../server/integrations/services'
import type { IntegrationContext } from '../server/integrations/types'

const context: IntegrationContext = {
  clerkPublishableKey: '',
  clerkSecretKeySet: false,
  fetchLocal: () => Promise.reject(new Error('not used')),
}

let server: Server
let base = ''
beforeAll(async () => {
  // Answers with the status named in the path; /hang never answers.
  server = createServer((request, response) => {
    if (request.url === '/hang') return
    response.writeHead(Number(request.url?.slice(1, 4)), { location: '/500' }).end('x')
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})
afterAll(() => {
  server.closeAllConnections()
  server.close()
})

const states = async (value: unknown, timeoutMs = 2000) =>
  (await checkIntegrations(context, parseServices(value), timeoutMs)).map(({ name, configured, state }) => ({ name, configured, state }))

describe('monitored services', () => {
  it.each([undefined, '', ' , ', 5, {}])('%s lists nothing', value => expect(parseServices(value)).toEqual([]))

  it('reports each service by its answer', async () => {
    expect(await states(`Bun=${base}/200, Login = ${base}/302 ,Lipsă=${base}/404,Stricat=${base}/503`)).toEqual([
      { name: 'Bun', configured: true, state: 'ok' },
      { name: 'Login', configured: true, state: 'ok' },
      { name: 'Lipsă', configured: true, state: 'degraded' },
      { name: 'Stricat', configured: true, state: 'down' },
    ])
  })

  it('reports a service that does not answer in time as down', async () => {
    expect(await states(`Blocat=${base}/hang`, 300)).toEqual([{ name: 'Blocat', configured: true, state: 'down' }])
  })

  it('keeps the equals signs of an address', async () => {
    expect(await states(`A=${base}/200?b=c`)).toEqual([{ name: 'A', configured: true, state: 'ok' }])
  })

  it.each(['Grafana', 'Grafana=', 'Grafana=grafana.local', 'Grafana=file:///etc/passwd', 'Grafana=https://user:secret@a.example'])('shows %s as not configured', async (value) => {
    expect(await states(value)).toEqual([{ name: 'Grafana', configured: false, state: 'unknown' }])
  })

  it.each(['https://user:secret@a.example', 'https://a.example/?token=secret', 'https://a.example/?next=https://b.example'])('does not show the address in %s', async (value) => {
    expect(await states(value)).toEqual([{ name: 'Serviciul 1', configured: false, state: 'unknown' }])
  })

  it('gives every service its own id', () => {
    expect(parseServices('A=https://a.example,A=https://a.example').map(service => service.id)).toEqual(['service-1', 'service-2'])
  })
})
