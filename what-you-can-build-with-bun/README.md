# What you can build with Bun

Example for the article "What you can build with Bun" on [sariodesign.dev](https://sariodesign.dev/en/blog).

A tiny link shortener that uses only Bun's built-in tools, with no runtime dependencies:

- **package manager**: `bun install` and a text `bun.lock`;
- **HTTP server**: `Bun.serve` with the `routes` object, route params and per-method handlers (`src/app.ts`);
- **frontend bundler**: `public/index.html` is imported in the server and Bun bundles its TypeScript and CSS (`public/client.ts`, `public/style.css`);
- **SQLite**: `bun:sqlite` with strict named parameters, WAL mode and `RETURNING` (`src/db.ts`);
- **test runner**: `bun test` starts the real server on a random port against an in-memory database (`test/app.test.ts`);
- **single-file executable**: `bun build --compile` bundles the server, the frontend and the Bun runtime into `dist/shortener`.

## Versions

- Bun 1.4.5
- @types/bun 1.4.5
- TypeScript 7.0.2 (type checking only)

## Requirements

- [Bun](https://bun.com/docs/installation) 1.4 or later. Node.js is not needed.

## Run locally

```bash
bun install
cp .env.example .env   # optional: Bun loads .env automatically
bun run dev            # bun --hot, http://localhost:3000
```

In dev mode the frontend is bundled on demand, with hot reloading. The database is a `links.sqlite` file in the current folder (set `DB_PATH` to change it).

## Test

```bash
bun test
bun run typecheck
```

## Build a single executable

```bash
bun run build          # bun build --compile --minify --sourcemap --bytecode
NODE_ENV=production ./dist/shortener
```

The binary includes the Bun runtime, so it runs on a machine without Bun installed. It only runs on the OS and CPU it was built for; to cross-compile, add `--target`, for example `--target=bun-linux-arm64`. Expect a large file: about 104 MiB on Linux x64 with Bun 1.4.5.

## API

- `GET /api/links`: the latest 20 links
- `POST /api/links` with `{"url": "https://..."}`: creates a link (201) or returns 400
- `GET /api/links/:code`: one link as JSON
- `GET /l/:code`: 302 redirect to the URL, increments `hits`

## What was verified

- `bun install`, `bun test` (4 tests pass) and `tsc --noEmit` pass on Linux x64.
- `bun run dev` serves the API and the frontend, which is bundled on demand.
- `bun run build` creates `dist/shortener`. I copied it alone to an empty folder and ran it: it served the bundled HTML, JS and CSS, created links, redirected, and wrote `links.sqlite` next to it.
- `bun build --compile --target=bun-linux-arm64` produced an ARM64 ELF binary. I did not run it, because I had no ARM64 machine.

**Not verified:** the macOS and Windows binaries.

## Notes

- `bun:sqlite` and `Bun.serve` exist only in Bun, so this code does not run on Node.js. That is the trade-off the article discusses.
- No authentication or rate limiting: this is a demo, not a production shortener.
