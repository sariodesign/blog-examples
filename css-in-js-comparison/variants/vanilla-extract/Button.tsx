import { assignInlineVars } from '@vanilla-extract/dynamic';
import type { ButtonProps } from '../../shared/App';
import * as styles from './Button.css';

export function Button({ tone = 'primary', size = 'md', accent, onClick, children }: ButtonProps) {
  return (
    <button
      className={`${styles.base} ${styles.tone[tone]} ${styles.size[size]}`}
      style={accent ? assignInlineVars({ [styles.accentVar]: accent }) : undefined}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
