# Deploy an Astro site on Cloudflare Workers

Example for the article "Deploy an Astro site on Cloudflare" on [sariodesign.dev](https://sariodesign.dev/en/blog).

It shows:

- a **static** home page (`src/pages/index.astro`), served as a plain asset;
- an **on-demand** page (`src/pages/visits.astro`) and API route (`src/pages/api/info.ts`) rendered by the Worker;
- a plain variable (`GREETING`, in `wrangler.jsonc` → `vars`) and a secret (`API_TOKEN`), both read with `astro:env/server`;
- a **KV binding** (`VISITS`) read with `import { env } from 'cloudflare:workers'`;
- `locals.cfContext.waitUntil()` and `Astro.request.cf`;
- a custom 404 page with `"not_found_handling": "404-page"`.

## Versions

| Tool | Version |
| --- | --- |
| astro | 7.4.13 |
| @astrojs/cloudflare | 14.4.9 |
| wrangler | 4.169.1 |
| Node.js | 22.23.5 |
| pnpm | 10.34.9 |

## Requirements

- Node.js 22+ and pnpm
- A Cloudflare account (only for deploying)

## Run locally

```bash
pnpm install
cp .dev.vars.example .dev.vars   # local value for the API_TOKEN secret
pnpm dev                          # http://localhost:4321, runs in workerd
```

`pnpm dev` runs `wrangler types` first, which generates `worker-configuration.d.ts` with the types of your bindings. Local KV data is stored in `.wrangler/`.

To test the production build locally in the Workers runtime:

```bash
pnpm preview
```

## Deploy

### From the CLI

```bash
pnpm exec wrangler login
pnpm exec wrangler secret put API_TOKEN
pnpm deploy                       # astro build && wrangler deploy
```

The `VISITS` KV namespace has no `id` in `wrangler.jsonc`: Wrangler creates it on the first deploy. When you deploy from the CLI, Wrangler writes the new `id` back into `wrangler.jsonc`; with Git deploys it does not, so commit the `id` once it exists. If you prefer to manage it yourself, create it with `pnpm exec wrangler kv namespace create VISITS` and add the returned `id`.

### From Git (Workers Builds)

In the Cloudflare dashboard: **Workers & Pages → Create application → Import a repository**, then set:

- Build command: `pnpm run build`
- Deploy command: `npx wrangler deploy`

Add the `API_TOKEN` secret under the Worker's **Settings → Variables and Secrets**.

## Scripts

| Script | What it does |
| --- | --- |
| `dev` | `wrangler types` + `astro dev` |
| `build` | `wrangler types` + `astro build` |
| `preview` | build and serve with `astro preview` (workerd) |
| `deploy` | build and `wrangler deploy` |
| `check` | `wrangler types` + `astro check` |

## What was verified

- `pnpm build` and `pnpm check` pass (also on a clean checkout without `.dev.vars`).
- `astro preview` and `astro dev`: the static page, `/visits` (counter increments in local KV), `/api/info` and the 404 page respond as expected.
- `wrangler deploy --dry-run` lists the expected bindings (`VISITS`, `ASSETS`, `GREETING`).

**Not verified:** a real deploy to a Cloudflare account and the Git integration (no credentials in the environment where the example was built). KV auto-provisioning on first deploy comes from the docs, not from a test.

## Notes

- `API_TOKEN` is declared as a required secret in `astro.config.mjs`. The build does not need it, but the routes that read it fail at runtime if it is not set.
- `session: false` skips the `SESSION` KV binding the adapter adds by default. Remove it if you use Astro sessions.
- `imageService: 'compile'` optimizes images at build time only, so no Cloudflare Images binding is needed.
