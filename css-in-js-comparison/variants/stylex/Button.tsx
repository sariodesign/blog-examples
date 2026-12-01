import * as stylex from '@stylexjs/stylex';
import type { ButtonProps } from '../../shared/App';

const styles = stylex.create({
  base: {
    '--accent': '#4f46e5',
    display: 'inline-flex',
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'solid',
    borderColor: 'var(--accent)',
    borderRadius: 8,
    font: 'inherit',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 150ms, color 150ms',
    outline: { default: 'none', ':focus-visible': '3px solid var(--accent)' },
    outlineOffset: 2,
  },
  primary: {
    color: 'white',
    backgroundColor: {
      default: 'var(--accent)',
      ':hover': 'color-mix(in srgb, var(--accent) 85%, black)',
    },
  },
  ghost: {
    color: 'var(--accent)',
    backgroundColor: {
      default: 'transparent',
      ':hover': 'color-mix(in srgb, var(--accent) 10%, transparent)',
    },
  },
  sm: { paddingBlock: 4, paddingInline: 10, fontSize: 14 },
  md: { paddingBlock: 8, paddingInline: 16, fontSize: 16 },
  // A dynamic style: compiled to a CSS variable set inline at runtime.
  accent: (color: string) => ({ '--accent': color }),
});

export function Button({ tone = 'primary', size = 'md', accent, onClick, children }: ButtonProps) {
  return (
    <button
      {...stylex.props(styles.base, styles[tone], styles[size], accent != null && styles.accent(accent))}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
