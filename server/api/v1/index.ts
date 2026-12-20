import { defineApiV1 } from '../../utils/apiV1'

export default defineApiV1(() => ({
  profile: '/api/v1/profile',
  projects: '/api/v1/projects',
  openapi: '/api/v1/openapi.json',
}))
