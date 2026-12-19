# A typed API with Hono

A small books API built with [Hono](https://hono.dev) 5, validated with Zod 4, consumed with Hono's typed RPC client, and run unchanged on **Node.js**, **Bun** and **Cloudflare Workers**.

Companion code for the article on [sariodesign.dev](https://sariodesign.dev/en/blog/typed-api-with-hono).

## What it shows

- Routes grouped in a sub-app and mounted with `.route()`, chained so the types flow to the client.
- Validation of `query`, `param` and `json` with `@hono/zod-validator`, with one shared 400 error shape.
- Middleware: the built-in `logger` and `bearerAuth`, plus a typed custom middleware (`c.var.requestId`).
- `env()` from `hono/adapter` to read `API_TOKEN` the same way on all three runtimes.
- `onError` and `notFound` returning JSON, and `ApplyGlobalResponse` to tell the client about the 401/500 they produce.
- A typed client (`hc<AppType>`) and tests with `testClient` + `node:test`, without starting a server.

## Layout

- `src/app.ts`: the whole app, runtime-agnostic. Exports `app` and `AppType`.
- `src/store.ts`: in-memory demo store (per process on Node/Bun, per isolate on Workers).
- `src/node.ts`, `src/bun.ts`, `src/worker.ts`: one tiny entry point per runtime.
- `src/client.ts`: calls the API with the typed client.
- `test/app.test.ts`: tests through `testClient`.

## Requirements

- Node.js 22.19 or later (Hono 5 needs 22.12+, Wrangler 4.176 needs 22.19+; the scripts run `.ts` files directly with Node's type stripping).
- pnpm 10.
- Bun 1.4+ (optional, only for `dev:bun`).
- A Cloudflare account (optional, only to deploy).

## Run

```bash
pnpm install
cp .env.example .env     # sets API_TOKEN=change-me

pnpm dev:node            # http://localhost:3000, Node + @hono/node-server
pnpm dev:bun             # http://localhost:3000, Bun (reads .env by itself)
pnpm dev:worker          # http://localhost:8787, workerd via wrangler dev (reads .env as secrets)

# in another terminal, against whichever server is running
API_TOKEN=change-me pnpm client
API_URL=http://localhost:8787 API_TOKEN=change-me pnpm client
```

`GET /` returns `getRuntimeKey()`, so you can see which runtime answered (`node`, `bun` or `workerd`).

## Test and build

```bash
pnpm typecheck   # tsc --noEmit
pnpm test        # node --test, uses testClient (no server)
pnpm build       # typecheck + wrangler deploy --dry-run --outdir dist
```

## Deploy to Cloudflare Workers

```bash
pnpm wrangler login
pnpm wrangler secret put API_TOKEN
pnpm deploy
```

The in-memory store is not shared between isolates and resets often on Workers: use D1, KV or another database for real data.

## Versions used

- hono 5.0.3
- @hono/zod-validator 0.9.1
- @hono/node-server 2.1.13
- zod 4.6.7
- wrangler 4.176.0
- typescript 7.1.2
- Node.js 22.24.0, Bun 1.4.4, pnpm 10.34.10

## What was verified

- `pnpm typecheck`, `pnpm test` (8 tests) and `pnpm build` (Wrangler dry run) pass.
- The same `src/client.ts` was run against Node 22.24.0, Bun 1.4.4 and `wrangler dev` (local workerd), with the same results.
- A real deploy to Cloudflare was **not** done (no account credentials in the build environment).
