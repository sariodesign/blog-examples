import type { CSSProperties } from 'react';
import type { ButtonProps } from '../../shared/App';
import s from './Button.module.css';

export function Button({ tone = 'primary', size = 'md', accent, onClick, children }: ButtonProps) {
  return (
    <button
      className={`${s.button} ${s[tone]} ${s[size]}`}
      style={accent ? ({ '--accent': accent } as CSSProperties) : undefined}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
