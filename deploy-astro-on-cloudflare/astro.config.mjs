// @ts-check
import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  // Default output is 'static': every page is prerendered unless it opts out
  // with `export const prerender = false`.
  adapter: cloudflare({
    // No Cloudflare Images binding needed: optimize images at build time only.
    imageService: 'compile',
  }),
  // This example does not use Astro sessions, so skip the SESSION KV binding.
  session: false,
  env: {
    schema: {
      GREETING: envField.string({ context: 'server', access: 'public', default: 'Hello' }),
      API_TOKEN: envField.string({ context: 'server', access: 'secret' }),
    },
  },
});
