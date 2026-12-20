import { defineNuxtModule } from 'nuxt/kit'

// @clerk/nuxt starts Clerk on every page: third-party requests and cookies for
// visitors who never sign in. This takes its plugin out of the start of the app;
// utils/clerk.ts runs it when it is needed.
export default defineNuxtModule({
  meta: { name: 'lazy-clerk' },
  setup(_options, nuxt) {
    const source = (plugin: typeof nuxt.options.plugins[number]) => typeof plugin === 'string' ? plugin : plugin.src
    const index = nuxt.options.plugins.findIndex(plugin => /@clerk\/nuxt\/dist\/runtime\/plugin/.test(source(plugin)))
    const [plugin] = index < 0 ? [] : nuxt.options.plugins.splice(index, 1)
    if (!plugin) throw new Error('lazy-clerk: the plugin of @clerk/nuxt was not found; check its version.')
    nuxt.options.alias['#clerk-plugin'] = source(plugin)
  },
})
