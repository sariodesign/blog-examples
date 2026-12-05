import { defineConfig } from '@pandacss/dev';

export default defineConfig({
  // preset-panda adds the full default token set (~4 KB gzip of CSS
  // variables). This Button uses no tokens, so only the base preset is kept.
  presets: ['@pandacss/preset-base'],
  // No CSS reset: every variant ships only the Button styles.
  preflight: false,
  include: ['./variants/panda/**/*.{ts,tsx}'],
  exclude: [],
  jsxFramework: 'react',
  outdir: 'styled-system',
});
