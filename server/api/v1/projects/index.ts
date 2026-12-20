import { projects, published } from '#shared/content'
import { defineApiV1 } from '../../../utils/apiV1'
import { toPublicProject } from '../../../utils/publicContent'

export default defineApiV1(() => published(projects).map(toPublicProject))
