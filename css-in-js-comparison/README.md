# CSS-in-JS in 2026: one Button, five libraries

Example for the article "CSS-in-JS in 2026, a comparison" on [sariodesign.dev](https://sariodesign.dev/en/blog).

The same React `Button` (two tones, two sizes, hover and focus styles, and an `accent` color known only at runtime) is implemented with:

| Variant | Approach | Folder |
| --- | --- | --- |
| baseline | CSS Modules, for reference | `variants/baseline` |
| styled-components | runtime | `variants/styled-components` |
| vanilla-extract | zero-runtime, `.css.ts` files | `variants/vanilla-extract` |
| Panda CSS | build-time atomic CSS + `cva` | `variants/panda` |
| StyleX | build-time atomic CSS | `variants/stylex` |
| Linaria | zero-runtime `styled` | `variants/linaria` |

Every variant renders the same page (`shared/App.tsx`) and has a `server.tsx` that renders it with `react-dom/server`.

## Versions

- react / react-dom 19.3.1
- vite 8.4.0, @vitejs/plugin-react 6.3.0, typescript 7.0.2
- styled-components 6.7.0
- @vanilla-extract/css 1.21.3, @vanilla-extract/dynamic 2.1.5, @vanilla-extract/vite-plugin 5.2.6
- @pandacss/dev, @pandacss/vite, @pandacss/preset-base 2.6.0
- @stylexjs/stylex, @stylexjs/unplugin 0.19.2
- @linaria/core, @linaria/react 8.4.0, @wyw-in-js/vite 2.7.2
- Node.js 22.23.5, pnpm 10.34.9

## Requirements

Node.js 22+ and pnpm.

## Run

```bash
pnpm install          # also runs `panda codegen` (prepare)
pnpm dev stylex       # dev server for one variant
pnpm build            # builds every variant (client + SSR) and prints sizes
pnpm test             # checks where the styles end up (run after build)
pnpm typecheck
pnpm preview          # serves dist/: open /baseline/, /panda/, ...
```

`pnpm build` uses `scripts/build-all.mjs`: one Vite build per variant with the plugins listed in `scripts/variants.mjs`, then gzip (level 9) sizes of the JS and CSS assets.

## Results

Measured on Linux with the versions above. Sizes include React and React DOM (which is why the baseline is ~66 KB); the last column is what each library adds.

| Variant | JS gzip (KB) | CSS gzip (KB) | JS vs baseline |
| --- | ---: | ---: | ---: |
| baseline | 66.34 | 0.33 | +0.00 |
| styled-components | 76.89 | 0.00 | +10.54 |
| vanilla-extract | 66.72 | 0.31 | +0.38 |
| panda | 68.06 | 0.55 | +1.72 |
| stylex | 67.28 | 0.59 | +0.94 |
| linaria | 68.99 | 0.33 | +2.64 |

This is one small component, not a real app: it shows the fixed runtime cost of each library, not how CSS grows with a codebase.

## What `pnpm test` checks

- Zero-runtime variants: the hover rules are in a static `.css` file, the server render contains no `<style>` tags, and the runtime `accent` is passed as an inline CSS variable.
- styled-components: there is no `.css` file; styles only exist after `ServerStyleSheet` collects them during the server render.

## Notes and gotchas

- **Panda + Vite root.** `@pandacss/vite` looks for the config from Vite's `root`. Here every variant has its own root, so the plugin gets `cwd` pointing to the project root; without it, it silently generated no utilities.
- **Panda `transform: true`** rewrites static `css()`/`cva()` calls to class strings at build time. Without it the Panda variant added about 6.6 KB gzip of JS instead of 1.7 KB.
- **Panda tokens.** With `@pandacss/preset-panda` (the default from `panda init`) the CSS grew by about 4 KB gzip of token variables this Button doesn't use, so only `@pandacss/preset-base` is kept.
- **Linaria + TypeScript** needs `@babel/preset-typescript` and `@babel/preset-react` passed to `@wyw-in-js/vite`, as in the Linaria docs.
- **styled-components SSR build.** The package is CommonJS; loading the SSR bundle in Node's ESM loader gave `styled.button is not a function`, so `styled-components` is bundled into the server build (`ssr.noExternal`).
- **StyleX** appends its CSS to an existing CSS asset, so the variant imports a tiny `index.css`.

## What was verified

- Clean `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm test` (5 passing) and `pnpm typecheck`.
- Each built variant served statically from `dist/` and opened in headless Chromium: all six render the same buttons. `pnpm preview` serves the variants.
- `pnpm dev stylex` starts and renders the page.

**Not verified:** React Server Components (no RSC framework is used here), Next.js integrations, and dev-mode HMR for each variant.
