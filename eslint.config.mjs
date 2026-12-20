// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    // Nuxt names components after their path; Header and Logo are fine here.
    'vue/multi-word-component-names': 'off',
  },
})
