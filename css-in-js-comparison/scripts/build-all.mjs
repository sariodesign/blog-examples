import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import { variants } from './variants.mjs';

const root = resolve(import.meta.dirname, '..');
const only = process.argv[2];

const sizeOf = (dir, ext) => {
  let raw = 0;
  let gz = 0;
  for (const file of readdirSync(dir).filter((f) => f.endsWith(ext))) {
    const buf = readFileSync(join(dir, file));
    raw += buf.length;
    gz += gzipSync(buf, { level: 9 }).length;
  }
  return { raw, gz };
};

const rows = [];
for (const [name, plugins] of Object.entries(variants)) {
  if (only && only !== name) continue;
  const outDir = join(root, 'dist', name);
  await build({
    configFile: false,
    root: join(root, 'variants', name),
    base: './',
    logLevel: 'warn',
    plugins: plugins(),
    build: { outDir, emptyOutDir: true },
  });
  // Same component, server bundle: used by the test to check SSR output.
  await build({
    configFile: false,
    root: join(root, 'variants', name),
    logLevel: 'warn',
    plugins: plugins(),
    // styled-components ships CommonJS with a `default` export that Node's
    // ESM loader does not unwrap: bundling it into the server build avoids that.
    ssr: { noExternal: name === 'styled-components' ? ['styled-components'] : [] },
    build: { ssr: 'server.tsx', outDir: join(root, 'dist-ssr', name), emptyOutDir: true },
  });
  const assets = join(outDir, 'assets');
  rows.push({ name, js: sizeOf(assets, '.js'), css: sizeOf(assets, '.css') });
}

const base = rows.find((r) => r.name === 'baseline');
const kb = (n) => (n / 1024).toFixed(2);
const lines = [
  '| Variant | JS gzip (KB) | CSS gzip (KB) | JS vs baseline |',
  '| --- | ---: | ---: | ---: |',
  ...rows.map(
    (r) =>
      `| ${r.name} | ${kb(r.js.gz)} | ${kb(r.css.gz)} | ${base ? `${r.js.gz - base.js.gz >= 0 ? '+' : ''}${kb(r.js.gz - base.js.gz)}` : '-'} |`,
  ),
];
console.log(lines.join('\n'));
writeFileSync(join(root, 'dist', 'sizes.json'), JSON.stringify(rows, null, 2));
