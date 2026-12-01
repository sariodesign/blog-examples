import type { CSSProperties } from 'react';
import { cva } from '../../styled-system/css';
import type { ButtonProps } from '../../shared/App';

const button = cva({
  base: {
    '--accent': '#4f46e5',
    display: 'inline-flex',
    alignItems: 'center',
    borderWidth: '2px',
    borderStyle: 'solid',
    borderColor: 'var(--accent)',
    borderRadius: '8px',
    font: 'inherit',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 150ms, color 150ms',
    _focusVisible: { outline: '3px solid var(--accent)', outlineOffset: '2px' },
  },
  variants: {
    tone: {
      primary: {
        bg: 'var(--accent)',
        color: 'white',
        _hover: { bg: 'color-mix(in srgb, var(--accent) 85%, black)' },
      },
      ghost: {
        bg: 'transparent',
        color: 'var(--accent)',
        _hover: { bg: 'color-mix(in srgb, var(--accent) 10%, transparent)' },
      },
    },
    size: {
      sm: { px: '10px', py: '4px', fontSize: '14px' },
      md: { px: '16px', py: '8px', fontSize: '16px' },
    },
  },
  defaultVariants: { tone: 'primary', size: 'md' },
});

export function Button({ tone, size, accent, onClick, children }: ButtonProps) {
  return (
    <button
      className={button({ tone, size })}
      style={accent ? ({ '--accent': accent } as CSSProperties) : undefined}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
