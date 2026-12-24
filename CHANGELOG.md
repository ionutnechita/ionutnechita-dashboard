# Changelog

What each version of ionutnechita.ro brought. The version is the one in `package.json`, which the dashboard and
`/api/version` show.

## 0.3.0 (2026-12-24)

**Languages**

- Every page in Romanian at `/`, in English under `/en` and in German under `/de`, with the header's language switch,
  `hreflang` links and a sitemap that lists all three.
- A hint that offers the visitor's browser language, which closes for good once dismissed.
- Clerk's sign-in and sign-up forms, the contact card (`/contact.vcf`) and the dashboard in the page's language.

**Platform**

- The JSON API under `/api/v1`, with `/api/health`, `/api/version` and an OpenAPI description
  ([docs/API.md](docs/API.md)).
- The owner's dashboard: the server's state, the version running and the services in `NUXT_MONITORED_SERVICES`.
- Clerk starts only on the sign-in, account and dashboard pages, or for a browser that was signed in; the public pages
  set no cookie and reach no other host.

**Design and accessibility**

- A light theme next to the dark one, the browser's bar in the page's colour, and a print style that gives a plain CV.
- One keyboard focus ring everywhere, Windows' high contrast mode, more contrast on request, and the menu showing the
  section being read.
- Layouts checked from 320 pixels up, tap targets of at least 24 pixels, and readable link colours in both themes.
- The design rules the pages follow, in [docs/DESIGN.md](docs/DESIGN.md).

**Security and checks**

- A Content-Security-Policy with a nonce for each answer, `Cross-Origin-Opener-Policy` and a `security.txt`.
- CI on every push: lint without warnings, unit tests, types, the build, and browser tests of the build, with
  accessibility checks in both themes; production dependencies checked for known vulnerabilities each week.

## 0.2.0

The move to Nuxt 4, with the vulnerable dependencies cleared.
