/**
 * Where the bar stands that belongs to what is taken of a page: over it, or
 * under it where there is no room over it in the view; and of what is high,
 * as a margin or a page is, by the place that was clicked, and never on it.
 * In pixels of what is scrolled; tested on its own.
 */

export interface Frame {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface BarPlace {
  left: number;
  top: number;
  /** The side of the bar that its point is at, towards what is taken; none where it stands within that. */
  side: 'foot' | 'top' | null;
  /** How far along the bar its point stands. */
  point: number;
}

/** Between the bar and what is taken, and between it and the edges of the view. */
export const GAP = { of: 12, view: 8 };
/** What is higher than so much of the view has its ends too far from where it was clicked. */
const HIGH = 0.5;
/** The point of the bar is no nearer to its corners. */
const CORNER = 18;

const within = (n: number, least: number, most: number) => Math.max(least, Math.min(most, n));

/**
 * @param of What is taken.
 * @param bar How large the bar is.
 * @param view What is seen.
 * @param clicked Where it was clicked, if it was.
 */
export function barPlace(
  of: Frame,
  bar: { width: number; height: number },
  view: Frame,
  clicked: { x: number; y: number } | null = null,
): BarPlace {
  const { width, height } = bar;
  const [least, most] = [view.top + GAP.view, view.top + view.height - GAP.view - height];
  const [over, under] = [of.top - GAP.of - height, of.top + of.height + GAP.of];
  const wide = of.width > width && clicked !== null;
  const x = wide ? within(clicked.x, of.left, of.left + of.width) : of.left + of.width / 2;
  const left = within(
    x - width / 2,
    view.left + GAP.view,
    Math.max(view.left + GAP.view, view.left + view.width - GAP.view - width),
  );
  const point = within(x - left, Math.min(CORNER, width / 2), Math.max(width - CORNER, width / 2));
  const at = (top: number, side: BarPlace['side']) => ({ left, top, side, point });
  // Out of the view it goes out with what it belongs to.
  if (of.top + of.height < view.top || of.top > view.top + view.height) return at(over, 'foot');
  const seen = clicked && clicked.y >= view.top && clicked.y <= view.top + view.height;
  if (!seen || of.height <= HIGH * view.height) {
    if (over >= least) return at(over, 'foot');
    if (under <= most) return at(under, 'top');
  }
  if (!clicked || !seen) return at(least, null);
  const by = clicked.y - GAP.of - height;
  return at(by >= least ? Math.min(by, most) : within(clicked.y + GAP.of, least, most), null);
}
