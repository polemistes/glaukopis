/**
 * The geometry of a surface (`docs/plans/the-surface-anew-with-stacks-and-folders.md`,
 * part 1): what is under the pointer (a card, a stack and the place between
 * two of its lines, the pile, a frame's head or ground, or nothing); the box
 * of each card, by its middle and its size, as the drawing of associations
 * wants it; which cards the view shows; what a band touches; the card nearest
 * in a direction; where files dropped lie. A card's place is its top left
 * corner, in pixels of the surface.
 */

import type { Bounds, View } from '$lib/ui/camera';
import {
  CARD_HEIGHT,
  FRAME_HEAD,
  LINE,
  STACK_HEAD,
  type Laid,
  type LaidFrame,
  type Point,
} from './layout';

/** The room between cards laid one under another. */
const CARD_GAP = 24;
/** How far round the view cards are drawn too, in pixels of the screen. */
export const AROUND = 240;
/**
 * Where a card let go on the ground lies, from the point it was let go at:
 * its card's top left corner a little up and to the left, so that the
 * pointer is over its head.
 */
export const LET_GO = { x: 24, y: 14 };

/** What of a card is dragged to make it larger or smaller: its right edge, its lower edge, or the corner between them. */
export type CardEdge = 'right' | 'bottom' | 'corner';

/** A card as a box of the surface: its middle, its width and its height. */
export interface CardBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Direction = 'left' | 'right' | 'up' | 'down';

/** The box of a card at a place, of a size. */
export function cardBox(id: string, at: Point, width: number, height: number): CardBox {
  return { id, x: at.x + width / 2, y: at.y + height / 2, w: width, h: height };
}

/** The edges of a box. */
function edges(b: CardBox): Bounds {
  return { left: b.x - b.w / 2, top: b.y - b.h / 2, right: b.x + b.w / 2, bottom: b.y + b.h / 2 };
}

/** Whether a box and an area of the surface overlap, or touch. */
function meets(b: CardBox, area: Bounds): boolean {
  const e = edges(b);
  return (
    e.right >= area.left && e.left <= area.right && e.bottom >= area.top && e.top <= area.bottom
  );
}

/** What of the surface a view shows in a viewport of a size, and `around` pixels of the screen round it. */
export function shownArea(view: View, width: number, height: number, around = AROUND): Bounds {
  return {
    left: (-view.x - around) / view.k,
    top: (-view.y - around) / view.k,
    right: (width - view.x + around) / view.k,
    bottom: (height - view.y + around) / view.k,
  };
}

/** The ids of the cards the view shows, and those a little round it, in the order given. */
export function cardsInView(
  boxes: CardBox[],
  view: View,
  width: number,
  height: number,
  around = AROUND,
): string[] {
  const area = shownArea(view, width, height, around);
  return boxes.filter((b) => meets(b, area)).map((b) => b.id);
}

/** The ids of the cards a band touches, in the order given. */
export function touching(band: Bounds, boxes: CardBox[]): string[] {
  return boxes.filter((b) => meets(b, band)).map((b) => b.id);
}

/** The band between two points, whichever way it was drawn. */
export function bandOf(a: Point, b: Point): Bounds {
  return {
    left: Math.min(a.x, b.x),
    top: Math.min(a.y, b.y),
    right: Math.max(a.x, b.x),
    bottom: Math.max(a.y, b.y),
  };
}

/** The edges of all the cards; none where there are none. */
export function boundsOf(boxes: CardBox[]): Bounds | null {
  if (!boxes.length) return null;
  const all = boxes.map(edges);
  return {
    left: Math.min(...all.map((e) => e.left)),
    top: Math.min(...all.map((e) => e.top)),
    right: Math.max(...all.map((e) => e.right)),
    bottom: Math.max(...all.map((e) => e.bottom)),
  };
}

/** The card at a point of the surface, the last drawn where cards lie over one another; none but these. */
export function cardAt(point: Point, boxes: CardBox[], except?: string): string | null {
  for (let i = boxes.length - 1; i >= 0; i--) {
    const b = boxes[i];
    if (b.id === except) continue;
    const e = edges(b);
    if (point.x >= e.left && point.x <= e.right && point.y >= e.top && point.y <= e.bottom)
      return b.id;
  }
  return null;
}

/**
 * The card nearest a card in a direction, for the arrows: of those that
 * begin beyond it that way, the nearest, what lies straight ahead before
 * what lies to the side.
 */
export function nearest(boxes: CardBox[], from: CardBox, direction: Direction): string | null {
  let best: string | null = null;
  let bestScore = Infinity;
  const f = edges(from);
  for (const b of boxes) {
    if (b.id === from.id) continue;
    const e = edges(b);
    let along: number;
    let across: number;
    switch (direction) {
      case 'right':
        along = b.x - from.x;
        across = Math.abs(b.y - from.y);
        if (e.left < f.left + 1) continue;
        break;
      case 'left':
        along = from.x - b.x;
        across = Math.abs(b.y - from.y);
        if (e.right > f.right - 1) continue;
        break;
      case 'down':
        along = b.y - from.y;
        across = Math.abs(b.x - from.x);
        if (e.top < f.top + 1) continue;
        break;
      default:
        along = from.y - b.y;
        across = Math.abs(b.x - from.x);
        if (e.bottom > f.bottom - 1) continue;
    }
    if (along <= 0) continue;
    const score = along + across * 2.5;
    if (score < bestScore) {
      bestScore = score;
      best = b.id;
    }
  }
  return best;
}

/** The card nearest a point, for the arrows where nothing is selected. */
export function nearestTo(point: Point, boxes: CardBox[]): string | null {
  let best: string | null = null;
  let bestDistance = Infinity;
  for (const b of boxes) {
    const d = Math.hypot(b.x - point.x, b.y - point.y);
    if (d < bestDistance) {
      bestDistance = d;
      best = b.id;
    }
  }
  return best;
}

/**
 * Where elements made of files dropped at a point lie: the first with its top
 * left corner there, each of the others under the one before, as high as a
 * card is of the usual size.
 */
export function stacked(at: Point, count: number, height = CARD_HEIGHT): Point[] {
  return Array.from({ length: count }, (_, i) => ({
    x: Math.round(at.x),
    y: Math.round(at.y + i * (height + CARD_GAP)),
  }));
}

/** Where a card let go at a point of the surface lies: its top left corner. */
export function letGoAt(point: Point): Point {
  return { x: Math.round(point.x - LET_GO.x), y: Math.round(point.y - LET_GO.y) };
}

/** What is under a point of the surface. */
export type Hit =
  /** A card or a stack. */
  | { kind: 'thing'; id: string; frame: string | null; stack: boolean }
  /** The pile of what is not placed. */
  | { kind: 'pile'; frame: string | null }
  /** The head of a frame, by which it is moved. */
  | { kind: 'head'; frame: string }
  /** The ground: of a frame, or of the element in view where there are no frames. */
  | { kind: 'ground'; frame: string | null }
  /** Nothing: between the frames of Snippets. */
  | { kind: 'none' };

const inside = (p: Point, at: Point, w: number, h: number) =>
  p.x >= at.x && p.x <= at.x + w && p.y >= at.y && p.y <= at.y + h;

/**
 * What is under a point: the pile over what is placed, what is placed the
 * last drawn first, then a frame's head or ground, then the ground where
 * there are no frames. What is left out (what is being dragged) is passed over.
 */
export function hitAt(
  laid: Laid,
  point: Point,
  leftOut: (id: string) => boolean = () => false,
): Hit {
  for (let i = laid.piles.length - 1; i >= 0; i--) {
    const p = laid.piles[i];
    if (inside(point, p.at, p.width, p.height)) return { kind: 'pile', frame: p.frame };
  }
  for (let i = laid.things.length - 1; i >= 0; i--) {
    const t = laid.things[i];
    if (leftOut(t.id)) continue;
    if (inside(point, t.at, t.width, t.height))
      return { kind: 'thing', id: t.id, frame: t.frame, stack: t.stack };
  }
  const frame = frameAt(laid.frames, point);
  if (frame)
    return point.y <= frame.at.y + FRAME_HEAD
      ? { kind: 'head', frame: frame.id }
      : { kind: 'ground', frame: frame.id };
  return laid.frames.length ? { kind: 'none' } : { kind: 'ground', frame: null };
}

/** The frame a point is in, the last drawn first. */
export function frameAt(frames: readonly LaidFrame[], point: Point): LaidFrame | null {
  for (let i = frames.length - 1; i >= 0; i--) {
    const f = frames[i];
    if (inside(point, f.at, f.width, f.height)) return f;
  }
  return null;
}

/** A stack or the pile as the place between its lines wants it: where it lies, how high, how many lines. */
export interface Lined {
  at: Point;
  height: number;
  holds: readonly string[];
}

/** The place between two lines of a stack nearest a height of the surface: how many lines stand above it. */
export function lineAt(stack: Lined, y: number, scrollTop: number): number {
  const index = Math.round((y - stack.at.y - STACK_HEAD + scrollTop) / LINE);
  return Math.max(0, Math.min(stack.holds.length, index));
}

/** Where the line before the line at a place of a stack is drawn, kept within what of the stack is shown. */
export function lineY(stack: Lined, index: number, scrollTop: number): number {
  const y = stack.at.y + STACK_HEAD + index * LINE - scrollTop;
  return Math.max(stack.at.y + STACK_HEAD, Math.min(stack.at.y + stack.height - 2, y));
}
