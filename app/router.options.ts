import type { RouterConfig } from '@nuxt/schema'

// Height of the fixed header in px.
const HEADER_OFFSET = 64

export default <RouterConfig>{
  scrollBehavior(to) {
    if (!to.hash) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return { el: to.hash, top: HEADER_OFFSET, behavior: reduce ? 'auto' : 'smooth' }
  },
}
