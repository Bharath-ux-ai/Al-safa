import { createContext, useContext, useState, type ReactNode } from 'react';

/**
 * Where modals and toasts attach. A phone frame provides its own layer so its dialogs stay
 * inside the device; everything else uses the page.
 */
const OverlayContext = createContext<{ node: HTMLElement | null; contained: boolean }>({ node: null, contained: false });

export function OverlayLayer({ children, className }: { children: ReactNode; className?: string }) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  return (
    <OverlayContext value={{ node, contained: true }}>
      <div className={className}>{children}<div ref={setNode} /></div>
    </OverlayContext>
  );
}

export function useOverlay() {
  const { node, contained } = useContext(OverlayContext);
  return { root: node ?? document.body, position: contained ? 'absolute' : 'fixed', contained } as const;
}
