// Run after `pnpm build`. Checks where each variant's styles end up.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const zeroRuntime = ['vanilla-extract', 'panda', 'stylex', 'linaria'];

const clientCss = (name) => {
  const dir = join(root, 'dist', name, 'assets');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(join(dir, f), 'utf8'))
    .join('\n');
};

const ssr = async (name) => {
  const mod = await import(pathToFileURL(join(root, 'dist-ssr', name, 'server.js')).href);
  return mod.render();
};

for (const name of zeroRuntime) {
  test(`${name}: styles are in a static CSS file, SSR emits only markup`, async () => {
    const css = clientCss(name);
    assert.match(css, /color-mix/, 'hover rules in the CSS file');

    const { html, styleTags } = await ssr(name);
    // Linaria sets every function interpolation inline, default included.
    assert.match(name === 'linaria' ? html : css, /4f46e5/i, 'default accent color');
    assert.equal(styleTags, '');
    assert.doesNotMatch(html, /<style/);
    // The runtime accent is passed as an inline CSS variable.
    assert.match(html, /style="[^"]*#0f766e/);
  });
}

test('styled-components: no CSS file, styles are collected during SSR', async () => {
  assert.equal(clientCss('styled-components'), '');

  const { html, styleTags } = await ssr('styled-components');
  assert.doesNotMatch(html, /<style/);
  assert.match(styleTags, /^<style/);
  assert.match(styleTags, /4f46e5/i);
  // The runtime accent produces its own generated class and rule.
  assert.match(styleTags, /0f766e/i);
});
