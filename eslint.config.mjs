// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    rules: {
      // Nuxt names components after their path; Header and Logo are fine here.
      'vue/multi-word-component-names': 'off',
    },
  },
  {
    // shadcn-vue's generated components: optional TypeScript props without
    // defaults are its pattern, and the files are kept close to upstream.
    files: ['components/ui/**/*.vue'],
    rules: {
      'vue/require-default-prop': 'off',
    },
  },
)
