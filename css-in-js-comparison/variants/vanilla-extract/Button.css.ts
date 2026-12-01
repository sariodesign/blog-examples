import { createVar, fallbackVar, style, styleVariants } from '@vanilla-extract/css';

export const accentVar = createVar();
const accent = fallbackVar(accentVar, '#4f46e5');

export const base = style({
  display: 'inline-flex',
  alignItems: 'center',
  border: `2px solid ${accent}`,
  borderRadius: 8,
  font: 'inherit',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'background-color 150ms, color 150ms',
  selectors: {
    '&:focus-visible': { outline: `3px solid ${accent}`, outlineOffset: 2 },
  },
});

export const tone = styleVariants({
  primary: {
    background: accent,
    color: 'white',
    ':hover': { background: `color-mix(in srgb, ${accent} 85%, black)` },
  },
  ghost: {
    background: 'transparent',
    color: accent,
    ':hover': { background: `color-mix(in srgb, ${accent} 10%, transparent)` },
  },
});

export const size = styleVariants({
  sm: { padding: '4px 10px', fontSize: 14 },
  md: { padding: '8px 16px', fontSize: 16 },
});
