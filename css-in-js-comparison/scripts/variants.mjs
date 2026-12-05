import react from '@vitejs/plugin-react';
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import pandacss from '@pandacss/vite';
import stylex from '@stylexjs/unplugin';
import wyw from '@wyw-in-js/vite';

const root = new URL('..', import.meta.url).pathname;

// Each variant is the same React app with a different Button.
// Styling plugins go before the React plugin.
export const variants = {
  baseline: () => [react()],
  'styled-components': () => [react()],
  'vanilla-extract': () => [vanillaExtractPlugin(), react()],
  // cwd: the Panda config lives at the project root, not in the variant folder.
  panda: () => [pandacss({ cwd: root, transform: true }), react()],
  stylex: () => [stylex.vite({ useCSSLayers: true }), react()],
  linaria: () => [
    wyw({
      include: ['**/variants/linaria/**/*.tsx'],
      babelOptions: { presets: ['@babel/preset-typescript', '@babel/preset-react'] },
    }),
    react(),
  ],
};
