// https://nuxt.com/docs/api/configuration/nuxt-config
import { execFileSync } from 'node:child_process'
import tailwindcss from '@tailwindcss/vite'
import pkg from './package.json'
import { DEFAULT_LOCALE, LOCALE_PREFIXES, LOCALES } from './shared/i18n'

/** The commit being built: BUILD_COMMIT, else git, else 'unknown' (a copy without .git). */
function buildCommit(): string {
  if (process.env.BUILD_COMMIT) return process.env.BUILD_COMMIT
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  }
  catch {
    return 'unknown'
  }
}

const description = 'Site-ul personal al lui Ionut Nechita.'

const noindex = { 'x-robots-tag': 'noindex, nofollow' }

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', 'shadcn-nuxt', '@clerk/nuxt', '@nuxtjs/i18n'],
  devtools: { enabled: true },

  app: {
    // A short cross-fade between pages where the browser supports it; Nuxt
    // skips it for reduced motion and for links within the same page.
    viewTransition: true,
    head: {
      titleTemplate: '%s · Ionut Nechita',
      title: 'Acasă',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: description },
        // The browser's own bar in the colour of the page: the dark one
        // here, and ThemeProvider's useHead follows the theme.
        { name: 'theme-color', content: '#020617' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', sizes: '32x32', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
      // Before the first paint, so the page never flashes the other theme.
      script: [{
        innerHTML: 'try{document.documentElement.classList.toggle("dark",localStorage.getItem("darkMode")!=="light")}catch(e){document.documentElement.classList.add("dark")}',
        tagPosition: 'head',
        tagPriority: 'critical',
      }],
    },
  },
  css: ['~/assets/css/tailwind.css'],

  runtimeConfig: {
    // Clerk user ids allowed to see the private status, comma separated:
    // NUXT_OWNER_USER_IDS. Empty means nobody.
    ownerUserIds: '',
    // Services whose state the owner sees in the dashboard, as Name=https://address,
    // comma separated: NUXT_MONITORED_SERVICES.
    monitoredServices: '',
    build: {
      version: pkg.version,
      commit: buildCommit(),
      builtAt: new Date().toISOString(),
    },
  },
  // The sources live at the root, not in app/, which Nuxt 4 looks for first.
  srcDir: '.',

  routeRules: {
    // Pages get their policy, with a nonce, from server/plugins/csp.ts.
    '/api/**': { headers: { 'content-security-policy': "default-src 'none'; frame-ancestors 'none'" } },
    // The pages of the account, in each language: rendered in the browser, kept out of search engines.
    ...Object.fromEntries(LOCALE_PREFIXES.flatMap(prefix => ['/login', '/sign-up', '/account', '/dashboard']
      .map(path => [prefix + path, { ssr: false, headers: noindex }]))),
  },
  compatibilityDate: '2026-12-01',
  vite: {
    plugins: [tailwindcss()],
  },
  clerk: {
    // A development instance would report how the site uses Clerk's library to
    // clerk-telemetry.com, from the visitor's browser and from the server.
    telemetry: { disabled: true },
    // server/middleware/clerk.ts runs it, for the private paths only. On every
    // path it redirects visitors without cookies, crawlers included, to Clerk.
    skipServerMiddleware: true,
    // The look and the Romanian text come later, from useClerkLook(), on the
    // pages that show a Clerk form: put here, they would be sent with every page.
  },
  // Romanian at /, English at /en, German at /de. A visitor is never sent to
  // another language on their own: the header offers the switch.
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    strategy: 'prefix_except_default',
    baseUrl: 'https://ionutnechita.ro',
    detectBrowserLanguage: false,
    locales: LOCALES.map(locale => ({ ...locale })),
    // No message compiler in the browser (about 25 KB), nor the legacy API.
    // So a message is plain text, without {placeholders}, @links or plural
    // forms: tests/locales.test.ts keeps it so.
    bundle: { runtimeOnly: true, dropMessageCompiler: true, fullInstall: false },
    customRoutes: 'config',
    pages: {
      confidentialitate: { ro: '/confidentialitate', en: '/privacy', de: '/datenschutz' },
    },
  },
  shadcn: {
    prefix: '',
    componentDir: './components/ui',
  },
})
