/** Placing a floating element (menu, popover, tooltip) beside an anchor. */

export type Side = 'top' | 'bottom' | 'left' | 'right';
export type Align = 'start' | 'center' | 'end';

export interface PlaceOptions {
  side?: Side;
  align?: Align;
  gap?: number;
  /** Distance kept from the edge of the window. */
  margin?: number;
}

export interface RectLike {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  /** What stands about it, which nothing that is placed beside it is to lie over as far as the window has room for that. */
  clear?: readonly RectLike[];
}

export function pointRect(x: number, y: number): RectLike {
  return { left: x, top: y, right: x, bottom: y, width: 0, height: 0 };
}

const OPPOSITE: Record<Side, Side> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

/**
 * Positions `el` (which must be `position: fixed`) beside `anchor`, flipping
 * to the opposite side when there is no room, and keeping it in the window.
 * Where the anchor has more about it to keep clear of, it goes past that, on
 * whichever side has room; where none has, it stands as if there were nothing.
 */
export function place(el: HTMLElement, anchor: RectLike, options: PlaceOptions = {}): Side {
  const { side = 'bottom', align = 'center', gap = 6, margin = 8 } = options;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = el.offsetWidth;
  const h = el.offsetHeight;

  const room: Record<Side, number> = {
    top: anchor.top - gap - margin,
    bottom: vh - anchor.bottom - gap - margin,
    left: anchor.left - gap - margin,
    right: vw - anchor.right - gap - margin,
  };
  const isUpright = (of: Side) => of === 'top' || of === 'bottom';
  const needed = isUpright(side) ? h : w;
  let chosen = side;
  if (room[side] < needed && room[OPPOSITE[side]] > room[side]) chosen = OPPOSITE[side];

  const along = (start: number, end: number, size: number) =>
    align === 'start' ? start : align === 'end' ? end - size : (start + end) / 2 - size / 2;
  const across = (x: number) => Math.max(margin, Math.min(x, vw - w - margin));
  const down = (y: number) => Math.max(margin, Math.min(y, vh - h - margin));

  /** Its corner on a side of the anchor, `far` from where it would be right beside it. */
  const at = (on: Side, far = 0): [x: number, y: number] => {
    if (on === 'top')
      return [across(along(anchor.left, anchor.right, w)), anchor.top - gap - h - far];
    if (on === 'bottom')
      return [across(along(anchor.left, anchor.right, w)), anchor.bottom + gap + far];
    const y = down(along(anchor.top, anchor.bottom, h));
    return [on === 'right' ? anchor.right + gap + far : anchor.left - gap - w - far, y];
  };
  /** How far it must go on a side to lie over nothing of what is to be clear; nothing where that is out of the window. */
  const past = (on: Side): { on: Side; far: number }[] => {
    let far = 0;
    for (;;) {
      const [x, y] = at(on, far);
      if (isUpright(on) ? y !== down(y) : x !== across(x)) return [];
      const under = anchor.clear?.find(
        (one) => x < one.right && x + w > one.left && y < one.bottom && y + h > one.top,
      );
      if (!under) return [{ on, far }];
      const goes = {
        top: y + h - under.top,
        bottom: under.bottom - y,
        left: x + w - under.left,
        right: under.right - x,
      };
      far += goes[on] + gap;
    }
  };

  let far = 0;
  if (anchor.clear?.length) {
    const sides: Side[] = isUpright(side) ? ['right', 'left'] : ['bottom', 'top'];
    const free = [side, OPPOSITE[side], ...sides].flatMap(past);
    // The first that is near, no further off than the element is high; else the nearest.
    const best = free.find((one) => one.far <= h) ?? free.sort((a, b) => a.far - b.far)[0];
    if (best) ({ on: chosen, far } = best);
  }

  const corner = at(chosen, far);
  const [x, y] = [across(corner[0]), down(corner[1])];
  el.style.left = `${Math.round(x)}px`;
  el.style.top = `${Math.round(y)}px`;
  el.dataset.side = chosen;
  return chosen;
}
