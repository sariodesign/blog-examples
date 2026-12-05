import { join, resolve } from 'node:path';
import { createServer } from 'vite';
import { variants } from './variants.mjs';

const name = process.argv[2];
if (!variants[name]) {
  console.error(`Usage: pnpm dev <${Object.keys(variants).join('|')}>`);
  process.exit(1);
}

const server = await createServer({
  configFile: false,
  root: join(resolve(import.meta.dirname, '..'), 'variants', name),
  plugins: variants[name](),
});
await server.listen();
server.printUrls();
