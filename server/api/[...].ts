import { ApiError } from '../utils/apiError'
import { defineApi } from '../utils/defineApi'

// Unknown API paths answer in JSON instead of reaching the page renderer.
export default defineApi((): never => {
  throw new ApiError(404, 'There is no such API endpoint.')
})
