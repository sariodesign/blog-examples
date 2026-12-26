# Node backend frameworks compared

The same small books API built five times: **Express**, **Fastify**, **NestJS**, **Hono** and **Elysia**. One contract test suite runs against all five, and two small benchmark scripts measure throughput and startup.

Companion code for the article on [sariodesign.dev](https://sariodesign.dev/en/blog/node-backend-frameworks-compared).

## The API

- `GET /health`
- `GET /api/books?author=&limit=`: `limit` is coerced to a number, 1-50, default 10.
- `GET /api/books/:id`: returns 404 `{ "error": "Book not found" }` for an unknown id.
- `POST /api/books` with body `{ title, author, year }`: returns 201.
- Validation errors return 400 `{ "error": "Invalid request", "issues": { "<field>": ["message"] } }` in all five apps.

Every app validates with the **same Zod 4 schemas** (`src/shared/books.ts`), each one through its own idiomatic hook:

- Express: `schema.safeParse()` inside the handler.
- Fastify: `@fastify/type-provider-zod` (validator compiler + type provider).
- NestJS: `@Body({ schema })` / `@Query({ schema })` + the built-in `StandardSchemaValidationPipe` (Nest 12).
- Hono: `@hono/zod-validator`.
- Elysia: Zod passed directly as a route schema (Standard Schema support).

One known difference: malformed JSON returns Nest's default error envelope (`{ message, error, statusCode }`) instead of `{ error }`. Fixing it needs an exception filter, which I left out on purpose.

## Layout

- `src/shared/books.ts`: schemas, error helper, in-memory store.
- `src/<framework>/app.ts`: one app per framework, each exporting `start(port)`.
- `src/nest/books.ts`: Nest module, controller and service.
- `src/servers.ts`: lazy registry of the five apps.
- `src/serve.ts`: start one app on Node. `src/bun.ts`: start Hono or Elysia on Bun.
- `test/contract.test.ts`: 9 HTTP tests × 5 frameworks, with `node:test`.
- `bench/run.ts`: autocannon throughput. `bench/startup.ts`: startup time and idle memory.

## Requirements

- Node.js 22.12 or later (I used 22.24.0). pnpm 10.
- Bun 1.4+ is optional, used only for the Bun rows of the benchmark.

## Run

```bash
pnpm install
pnpm test                      # builds with tsc, then runs the contract suite (45 tests)
pnpm start -- fastify 3000     # express | fastify | nest | hono | elysia
pnpm build && bun dist/src/bun.js elysia 3000   # hono | elysia on Bun
```

Everything is compiled with `tsc` to `dist/` because NestJS needs `experimentalDecorators` and `emitDecoratorMetadata`, which Node's type stripping does not support.

## Benchmarks

```bash
pnpm bench            # 10 s per scenario, 50 connections, after a 2 s warm-up
pnpm bench:startup    # spawn -> first 200 on /health, median of 5; idle RSS (Linux only)
```

Results from three runs on a GitHub Actions runner (2 vCPU, Node 22.24.0, Bun 1.4.4), with server and autocannon on the **same machine**. Read them as an order of magnitude, not a ranking:

| Framework | GET req/s | POST req/s |
| --- | --- | --- |
| Express (Node) | 10.8k-11.4k | 8.8k-8.9k |
| Fastify (Node) | 33k-50k | 27k-30k |
| NestJS (Node) | 9.2k-9.5k | 7.1k-7.4k |
| Hono (Node) | 33k-35k | 25k-26k |
| Elysia (Node) | 35k-42k | 20k-21k |
| Hono (Bun) | 62k-74k | 65k-71k |
| Elysia (Bun) | 54k-59k | 66k-75k |

On Bun, POST beat GET and the results jumped between runs: the load generator itself was probably the limit there.

Startup (median) and idle RSS on Node: Hono ~96 ms / 74 MB, Express ~134 ms / 74 MB, Fastify ~180 ms / 79 MB, Elysia ~190 ms / 85 MB, NestJS ~346 ms / 118 MB.

## Versions used

- express 5.3.0
- fastify 5.12.10, @fastify/type-provider-zod 1.0.4
- @nestjs/core, @nestjs/common, @nestjs/platform-express 12.7.6
- hono 5.0.6, @hono/node-server 2.2.0, @hono/zod-validator 0.9.2
- elysia 1.4.34, @elysia/node 1.4.7
- zod 4.6.7, typescript 7.1.2, autocannon 9.0.0
- Node.js 22.24.0, Bun 1.4.4, pnpm 10.34.10

## What was verified

- `pnpm build` and `pnpm test` pass: 45 contract tests, 9 per framework, on Node.
- On Bun, the contract suite was not run. Elysia was checked by hand with curl (GET, POST, validation error); Hono was checked with a GET. In the benchmark both returned 0 errors and 0 non-2xx responses for GET and POST.
- The benchmark numbers above are from three real runs on one 2 vCPU machine. They were not repeated on other hardware.
