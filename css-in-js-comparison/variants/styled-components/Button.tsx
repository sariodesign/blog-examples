import styled, { css } from 'styled-components';
import type { ButtonProps } from '../../shared/App';

// Transient props ($tone) are not forwarded to the DOM.
const StyledButton = styled.button<{ $tone: 'primary' | 'ghost'; $size: 'sm' | 'md'; $accent: string }>`
  display: inline-flex;
  align-items: center;
  border: 2px solid ${(p) => p.$accent};
  border-radius: 8px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
  padding: ${(p) => (p.$size === 'sm' ? '4px 10px' : '8px 16px')};
  font-size: ${(p) => (p.$size === 'sm' ? '14px' : '16px')};

  &:focus-visible {
    outline: 3px solid ${(p) => p.$accent};
    outline-offset: 2px;
  }

  ${(p) =>
    p.$tone === 'primary'
      ? css`
          background: ${p.$accent};
          color: white;
          &:hover { background: color-mix(in srgb, ${p.$accent} 85%, black); }
        `
      : css`
          background: transparent;
          color: ${p.$accent};
          &:hover { background: color-mix(in srgb, ${p.$accent} 10%, transparent); }
        `}
`;

export function Button({ tone = 'primary', size = 'md', accent = '#4f46e5', onClick, children }: ButtonProps) {
  return (
    <StyledButton $tone={tone} $size={size} $accent={accent} onClick={onClick}>
      {children}
    </StyledButton>
  );
}
