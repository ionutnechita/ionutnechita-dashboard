import { profile } from '#shared/content'
import { defineApiV1 } from '../../utils/apiV1'
import { toPublicProfile } from '../../utils/publicContent'

export default defineApiV1(() => toPublicProfile(profile))
