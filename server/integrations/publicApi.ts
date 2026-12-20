import type { Integration } from './types'

export const publicApi: Integration = {
  id: 'public-api',
  name: 'API public',
  configured: () => true,
  async check(context) {
    const response = await context.fetchLocal('/api/v1/profile')
    return response.ok ? 'ok' : 'down'
  },
}
