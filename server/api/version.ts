import { toBuildInfo } from '../utils/buildInfo'
import { defineApi } from '../utils/defineApi'

export default defineApi(event => toBuildInfo(useRuntimeConfig(event).build))
