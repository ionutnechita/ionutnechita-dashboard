import { getRouterParam } from 'h3'
import { projects, published } from '#shared/content'
import { ApiError } from '../../../utils/apiError'
import { defineApiV1 } from '../../../utils/apiV1'
import { toPublicProject } from '../../../utils/publicContent'

export default defineApiV1((event) => {
  const slug = getRouterParam(event, 'slug')
  const project = published(projects).find(item => item.slug === slug)
  if (!project) throw new ApiError(404, 'No published project has this slug.')
  return toPublicProject(project)
})
