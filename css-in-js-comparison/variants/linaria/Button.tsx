import { styled } from '@linaria/react';
import type { ButtonProps } from '../../shared/App';

// Static rules are extracted to a .css file at build time.
// The one function interpolation (accent) becomes a CSS variable
// that @linaria/react sets inline at runtime.
const StyledButton = styled.button<{ accent: string }>`
  display: inline-flex;
  align-items: center;
  border: 2px solid ${(p) => p.accent};
  border-radius: 8px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 150ms, color 150ms;

  &:focus-visible {
    outline: 3px solid ${(p) => p.accent};
    outline-offset: 2px;
  }

  &[data-tone='primary'] {
    background: ${(p) => p.accent};
    color: white;
  }
  &[data-tone='primary']:hover {
    background: color-mix(in srgb, ${(p) => p.accent} 85%, black);
  }
  &[data-tone='ghost'] {
    background: transparent;
    color: ${(p) => p.accent};
  }
  &[data-tone='ghost']:hover {
    background: color-mix(in srgb, ${(p) => p.accent} 10%, transparent);
  }
  &[data-size='sm'] {
    padding: 4px 10px;
    font-size: 14px;
  }
  &[data-size='md'] {
    padding: 8px 16px;
    font-size: 16px;
  }
`;

export function Button({ tone = 'primary', size = 'md', accent = '#4f46e5', onClick, children }: ButtonProps) {
  return (
    <StyledButton accent={accent} data-tone={tone} data-size={size} onClick={onClick}>
      {children}
    </StyledButton>
  );
}
