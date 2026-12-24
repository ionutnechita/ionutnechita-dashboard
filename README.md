# ionutnechita.ro

The personal site and platform of Ionut Nechita: a public landing page, a signed-in area and a small JSON API.
Nuxt 4, Vue 3, Tailwind 4, shadcn-vue, and Clerk for sign-in.

## Run it

Node 22.12 or newer (`.nvmrc` names 22, as the server and GitHub Actions use).

```bash
npm ci
npm run dev
```

| Variable | Used for |
| --- | --- |
| `NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk, in the browser and on the server; also needed by the build |
| `NUXT_CLERK_SECRET_KEY` | Clerk, on the server. The build asks for one too: give it `sk_test_placeholder`, never the real key |
| `NUXT_OWNER_USER_IDS` | Clerk user ids that may see `/api/private/status`, separated by commas; empty means nobody |
| `NUXT_MONITORED_SERVICES` | services shown in the owner's dashboard, as `Name=https://address`, separated by commas |

For development, put them in `.env`, which git ignores.

## Check a change

```bash
npm run check      # lint, unit tests and types: a few seconds
npm run build
npm run test:e2e   # the build, with Firefox or Chrome
```

Lint fails on a warning too.

GitHub Actions runs the same five on every push, and checks the production dependencies for known vulnerabilities on
every push and each Monday.

## Where things are

| Path | Holds |
| --- | --- |
| `pages/`, `components/`, `layouts/` | the site; `components/ui/` comes from shadcn-vue |
| `shared/content/` | profile and projects, used by the page and the API. Only items with `status: 'published'` reach the API |
| `server/api/` | the API, described in [docs/API.md](docs/API.md) |
| `server/integrations/` | one file for each service the platform uses, listed in `registry.ts` |
| `server/middleware/clerk.ts` | runs Clerk on the private paths only |
| `modules/lazy-clerk.ts`, `utils/clerk.ts` | start Clerk in the browser only on the sign-in, account and dashboard pages, or for a browser that was signed in |
| `tests/` | unit tests; `tests/e2e/` checks a build over HTTP and in a browser |
| `docs/DESIGN.md` | the colours, motion, focus and print rules the pages follow |
| `CHANGELOG.md` | what each version brought; raise `version` in `package.json` with it, or `npm test` fails |
| `i18n/locales/` | the site's text in Romanian, English and German; `shared/i18n.ts` lists the languages |

## Languages

Every page is in Romanian at its own address (`/`, `/confidentialitate`), in English under `/en` and in German under
`/de`, where the privacy policy is `/en/privacy` and `/de/datenschutz`. The header switches the language of the page
that is open. Each page names its versions in other languages (`hreflang`), and the sitemap lists them all.

- A text is a key in the three files of `i18n/locales/`; `tests/locales.test.ts` fails when a key is missing from one
  of them. German addresses the reader as "Sie"; Romanian keeps "tu".
- The messages are plain text: the site ships without vue-i18n's message compiler, which would cost about 60 KB, so a
  `{name}`, `@` or `|` in a message would be shown as written. Join texts and values in the component instead, as
  `Contact.vue` does with the email address. The same test fails on those characters.
- Links go through `useLocalePath()`, so they stay in the page's language. A path the server or a middleware compares
  goes through `withoutLocale()` from `shared/i18n.ts` first.
- Clerk's forms take their text from `@clerk/localizations`, loaded by `useClerkLook()` in the page's language.

## Sign-in

The public pages ask no other site for anything and set no cookie. Clerk starts in the browser when a visitor opens
`/login`, `/sign-up`, `/account` or `/dashboard`, or when Clerk's `__client_uat` cookie says the browser was signed in.
Components outside those pages read the session from `clerkSession` in `utils/clerk.ts`, never with Clerk's composables,
which would fail before Clerk has started.

## Checks in a browser

`npm run test:e2e` runs the build with Firefox or Chrome (`BROWSER_PATH` chooses one). It checks the policy that blocks
foreign scripts, that the public pages reach no other host, accessibility with axe in both themes and on a phone,
the keyboard, and the signed-in pages. For those it replaces Clerk's script with a stand-in, so it shows that the site
handles a session, not that Clerk works.
