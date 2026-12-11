/**
 * Where the edge is that is the phone's bottom when it is held upright, as
 * the screen stands now: below where the screen is higher than wide; where
 * it is wider, at the right where the phone was turned to the left (the
 * screen's landscape-primary, 90 degrees) and at the left where it was
 * turned to the right (landscape-secondary, 270 degrees). Whether it is
 * turned is told by the window's shape, so that a computer's screen, which
 * is wide however a window on it is shaped, never counts as turned.
 */
export type Edge = 'below' | 'right' | 'left';

export function edgeOf(
  wide: boolean,
  orientation: { type?: string; angle?: number } | null | undefined,
): Edge {
  if (!wide) return 'below';
  if (orientation?.type === 'landscape-secondary') return 'left';
  if (orientation?.type === 'landscape-primary') return 'right';
  return orientation?.angle === 270 || orientation?.angle === -90 ? 'left' : 'right';
}

/** The edge as the window stands now. */
export function edgeNow(): Edge {
  return edgeOf(
    window.innerWidth > window.innerHeight,
    typeof screen !== 'undefined' ? screen.orientation : null,
  );
}

/** `told` called with the edge whenever the phone is turned or the window changes its shape; undone by what it gives back. */
export function followEdge(told: (edge: Edge) => void): () => void {
  const tell = () => told(edgeNow());
  const orientation = typeof screen !== 'undefined' ? screen.orientation : null;
  window.addEventListener('resize', tell);
  orientation?.addEventListener?.('change', tell);
  tell();
  return () => {
    window.removeEventListener('resize', tell);
    orientation?.removeEventListener?.('change', tell);
  };
}
