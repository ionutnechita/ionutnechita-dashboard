import { defineApi } from '../../utils/defineApi'
import { openapi } from '../../utils/openapi'

export default defineApi(() => openapi, { maxAge: 300, cors: true })
