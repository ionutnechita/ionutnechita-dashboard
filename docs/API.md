# API

JSON endpoints for reading, with `GET` and `HEAD` only. Any other method gets 405.

| Endpoint | Answer |
| --- | --- |
| `/api/health` | `{ "status": "ok" }` while the server runs; it checks no other service |
| `/api/version` | `{ version, commit, builtAt }` of the running build |
| `/api/v1` | links to the endpoints below |
| `/api/v1/profile` | name and public links |
| `/api/v1/projects` | published projects |
| `/api/v1/projects/:slug` | one published project, or 404 |
| `/api/v1/openapi.json` | OpenAPI 3.1 description |
| `/.well-known/security.txt` | where to report a security problem (RFC 9116); it expires 180 days after the build |
| `/api/private/status` | version, uptime, memory and integration states; owner only |

## Public API v1

- Answers are `{ "data": ..., "meta": { "apiVersion": "1" } }`, except `openapi.json`, which is the plain document.
- They can be cached for 5 minutes and have an `ETag`. Send it back in `If-None-Match` to get 304 when nothing changed.
- Any site can read them from a browser, without credentials or custom headers (`OPTIONS` is not supported).
- Within v1, fields are only added. A breaking change goes to v2.
- Content comes from `shared/content`. Only items with `status: 'published'` appear, so the project list is empty until
  one is published. Email and phone are never included.

## Errors

Errors are `application/problem+json` (RFC 9457): `{ type, title, status, detail?, requestId }`. The same id is in the
`X-Request-Id` header and in the server log. An unexpected error is a 500 without a detail; its stack is only in the log.

The server logs one JSON line for each API call, each 5xx answer and each request slower than one second. The line has no
query string, cookie or address.

## Private endpoints

`NUXT_OWNER_USER_IDS` lists the Clerk user ids of the owners, separated by commas. Signed-out visitors get 401 and other
accounts get 403. When the variable is empty, everyone gets 403.

A new private endpoint goes under `server/api/private/` and must call `requireOwner` itself.

## Adding an endpoint

Wrap the handler in `defineApi` (or `defineApiV1`) and throw `ApiError` for expected errors. Do not name the file
`*.get.ts`: `HEAD` would then get a 404.

## Watching a service

`NUXT_MONITORED_SERVICES` adds services to the owner's dashboard without code, for example
`Grafana=https://grafana.example,Wiki=https://wiki.example/health`. The server sends a `GET` to each address: below 400 is
`ok`, 4xx is `degraded`, and 5xx or no answer in 2 seconds is `down`. The addresses are never sent to the browser. An
address cannot contain a comma, a user name or a password.

## Adding an integration

For a service that needs its own check, write a file in `server/integrations/` that exports an `Integration`, and list
it in `registry.ts`. Checks run in parallel with a limit of 2 seconds, and their results are kept for 60 seconds. Report
only whether a key is set, never its value.
