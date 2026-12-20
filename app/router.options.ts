import type { RouterConfig } from '@nuxt/schema'

// Nuxt's own scrollBehavior does the rest: top of a new page, the old position on
// Back, and the header offset from scroll-padding-top in tailwind.css.
const reduceMotion = import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default <RouterConfig>{
  scrollBehaviorType: reduceMotion ? 'auto' : 'smooth',
}
