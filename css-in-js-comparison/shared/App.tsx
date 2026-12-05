import type { ComponentType, ReactNode } from 'react';

// The props every Button implementation accepts.
export type ButtonProps = {
  tone?: 'primary' | 'ghost';
  size?: 'sm' | 'md';
  /** Any CSS color, known only at runtime. */
  accent?: string;
  onClick?: () => void;
  children: ReactNode;
};

export function App({ Button, name }: { Button: ComponentType<ButtonProps>; name: string }) {
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: 32, display: 'grid', gap: 16 }}>
      <h1 style={{ fontSize: 20 }}>{name}</h1>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Button>Primary</Button>
        <Button tone="ghost">Ghost</Button>
        <Button size="sm">Small</Button>
        <Button accent="#0f766e">Custom accent</Button>
      </div>
    </main>
  );
}
