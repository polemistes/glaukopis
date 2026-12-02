/**
 * The surface of an element, laid out (`docs/plans/the-surface-anew-with-stacks-and-folders.md`,
 * part 1): what lies where, from the tree, the places and the sizes alone,
 * before anything is drawn and with nothing measured.
 *
 * Three things lie on a surface, each with a size known beforehand:
 *
 * - a **card**, an element with nothing under it, of the usual size or the
 *   one the writer gave it (`card` of the element);
 * - a **stack**, an element with elements under it, a head and one line for
 *   each thing it holds, which scrolls inside: laid out as its frame and how
 *   many lines it has, its lines are the view's;
 * - the **pile**, a stack that is the surface's own and no element, of what
 *   has no place on the surface, in the order of the tree; at its own place
 *   (kept with the others under `PILE`, a name no element has) or the top
 *   left corner, and not laid out where nothing waits.
 *
 * Where it is told that what stands under the element in view are folders
 * (Snippets' top), each folder is a **frame**, at its place and of its size,
 * never less than what it holds, and inside it the same again for what stands
 * under the folder, in the frame's own measure from its corner. Frames never
 * placed stand in a row in the order of the tree, to the right of those that
 * were.
 *
 * Nothing moves by itself: a place is the writer's until the writer moves it.
 * All that is given back is in pixels of the surface, top left corners.
 */

/** A point of the surface: a top left corner, in pixels of the surface. */
export interface Point {
  x: number;
  y: number;
}

/** The name the place of the pile is kept under, among the ids of what lies on a surface. */
export const PILE = ':pile';

/** The usual size of a card. */
export const CARD_WIDTH = 240;
export const CARD_HEIGHT = 150;
/** The row of a card's name, and the room round a picture on its card. */
export const CARD_NAME = 26;
export const PICTURE_INSET = 4;
/** The usual width of a stack, and the most it is high where it was given no height. */
export const STACK_WIDTH = 260;
export const STACK_HEIGHT = 300;
/** The head of a stack, and each line of it. */
export const STACK_HEAD = 40;
export const LINE = 28;
/** The room under the last line of a stack. */
export const STACK_FOOT = 6;
/** The usual size of a frame, and its head. */
export const FRAME_WIDTH = 720;
export const FRAME_HEIGHT = 440;
export const FRAME_HEAD = 34;
/** The room inside a frame round what it holds. */
export const FRAME_PAD = 20;
/** The room between two of what is laid in lines, and between frames in their row. */
export const APART = 32;
/** How many lie in one line, where what waits is spread out on the ground of a project. */
export const PER_LINE = 6;
/** Two whose tops are no further apart than this are read as one line. */
const SAME_LINE = 60;

/** Something on the surface: a card or a stack. */
export interface LaidThing {
  id: string;
  at: Point;
  width: number;
  height: number;
  /** Whether it is a stack: it has elements under it. */
  stack: boolean;
  /** What it holds directly, in the order of the tree. */
  holds: readonly string[];
  /** How many it holds, at every depth. */
  count: number;
  /** The folder whose frame it lies in; none on the ground of the element in view. */
  frame: string | null;
}

/** The pile of what is not placed, in a frame or on the ground. */
export interface LaidPile {
  frame: string | null;
  at: Point;
  width: number;
  height: number;
  holds: string[];
}

/** A folder of Snippets, as a frame. */
export interface LaidFrame {
  id: string;
  at: Point;
  width: number;
  height: number;
  /** Whether the writer has placed it; else it stands in the row. */
  placed: boolean;
  /** Whether the writer gave it a size. */
  sized: boolean;
}

export interface Laid {
  frames: LaidFrame[];
  things: LaidThing[];
  piles: LaidPile[];
}

/** The size the writer gave a card or a stack or a frame: none for the usual. */
export interface OwnSize {
  width?: number | null;
  height?: number | null;
}

/** What the layout reads of the tree and of the surface. */
export interface SurfaceSource {
  /** The element whose surface it is. */
  at: string;
  /** What stands directly under an element, in the order of the tree. */
  under: (id: string) => readonly string[];
  /** Where something lies on the surface of an element (its own measure); `PILE` for the pile; none where it was not placed. */
  placed: (on: string, id: string) => Point | null | undefined;
  /** The size the writer gave something. */
  sizeOf?: (id: string) => OwnSize | null | undefined;
  /** Whether what stands under `at` are folders, each a frame. */
  frames?: boolean;
}

/** How many stand under an element, at every depth. */
export function countUnder(under: SurfaceSource['under'], id: string): number {
  let n = 0;
  const stack = [...under(id)];
  while (stack.length) {
    const next = stack.pop()!;
    n++;
    stack.push(...under(next));
  }
  return n;
}

const own = (n: number | null | undefined): number | null => (n && n > 0 ? n : null);

/** The height of a stack of so many lines where it was given none: as its lines, up to the usual. */
export function stackHeight(lines: number): number {
  return Math.min(STACK_HEIGHT, STACK_HEAD + Math.max(1, lines) * LINE + STACK_FOOT);
}

/** The size of a card or a stack: the writer's, or the usual. */
export function sizeOfThing(
  stack: boolean,
  lines: number,
  given: OwnSize | null | undefined,
): { width: number; height: number } {
  if (stack)
    return {
      width: own(given?.width) ?? STACK_WIDTH,
      height: own(given?.height) ?? stackHeight(lines),
    };
  return { width: own(given?.width) ?? CARD_WIDTH, height: own(given?.height) ?? CARD_HEIGHT };
}

/** How high a card that is a picture is at a width, so that the picture keeps its proportions (width over height). */
export function pictureCardHeight(width: number, ratio: number, named: boolean): number {
  return Math.round(
    (named ? CARD_NAME : 0) + 2 * PICTURE_INSET + (width - 2 * PICTURE_INSET) / ratio,
  );
}

/** Where the pile lies where it was not placed: the top left corner of its frame, or of the ground. */
export function pileCorner(frame: Point | null): Point {
  return frame ? { x: frame.x + FRAME_PAD, y: frame.y + FRAME_HEAD + FRAME_PAD } : { x: 0, y: 0 };
}

/**
 * Lays out what stands under one element (the one in view, or a folder) on
 * the ground that begins at `origin`: what is placed where it is, the pile of
 * the rest. Gives the edges of all of it, none where nothing is.
 */
function layGround(
  source: SurfaceSource,
  on: string,
  origin: Point | null,
  frame: string | null,
  out: Laid,
): { right: number; bottom: number } | null {
  const shift = origin ?? { x: 0, y: 0 };
  const waiting: string[] = [];
  let right = -Infinity;
  let bottom = -Infinity;
  for (const id of source.under(on)) {
    const p = source.placed(on, id);
    if (!p) {
      waiting.push(id);
      continue;
    }
    const holds = source.under(id);
    const stack = holds.length > 0;
    const size = sizeOfThing(stack, holds.length, source.sizeOf?.(id));
    const at = { x: p.x + shift.x, y: p.y + shift.y };
    out.things.push({
      id,
      at,
      ...size,
      stack,
      holds,
      count: stack ? countUnder(source.under, id) : 0,
      frame,
    });
    right = Math.max(right, at.x + size.width);
    bottom = Math.max(bottom, at.y + size.height);
  }
  if (waiting.length) {
    const p = source.placed(on, PILE);
    const at = p ? { x: p.x + shift.x, y: p.y + shift.y } : pileCorner(origin);
    const pile: LaidPile = {
      frame,
      at,
      width: STACK_WIDTH,
      height: stackHeight(waiting.length),
      holds: waiting,
    };
    out.piles.push(pile);
    right = Math.max(right, at.x + pile.width);
    bottom = Math.max(bottom, at.y + pile.height);
  }
  return Number.isFinite(right) ? { right, bottom } : null;
}

export function laySurface(source: SurfaceSource): Laid {
  const out: Laid = { frames: [], things: [], piles: [] };
  if (!source.frames) {
    layGround(source, source.at, null, null, out);
    return out;
  }
  const folders = source.under(source.at);
  // Placed frames first, where they are; then the row of the others, to the right of them.
  const unplaced: string[] = [];
  let rowX = -Infinity;
  let rowY = Infinity;
  const layFrame = (id: string, at: Point, placed: boolean) => {
    const given = source.sizeOf?.(id);
    const edges = layGround(source, id, at, id, out);
    const width = Math.max(
      own(given?.width) ?? FRAME_WIDTH,
      edges ? edges.right - at.x + FRAME_PAD : 0,
    );
    const height = Math.max(
      own(given?.height) ?? FRAME_HEIGHT,
      edges ? edges.bottom - at.y + FRAME_PAD : 0,
    );
    const frame: LaidFrame = {
      id,
      at,
      width,
      height,
      placed,
      sized: !!(own(given?.width) || own(given?.height)),
    };
    out.frames.push(frame);
    return frame;
  };
  for (const id of folders) {
    const p = source.placed(source.at, id);
    if (!p) {
      unplaced.push(id);
      continue;
    }
    const frame = layFrame(id, p, true);
    rowX = Math.max(rowX, frame.at.x + frame.width + APART);
    rowY = Math.min(rowY, frame.at.y);
  }
  let x = Number.isFinite(rowX) ? rowX : 0;
  const y = Number.isFinite(rowY) ? rowY : 0;
  for (const id of unplaced) {
    const frame = layFrame(id, { x, y }, false);
    x += frame.width + APART;
  }
  return out;
}

/** The frame of a folder, as laid out. */
export function frameOf(laid: Laid, id: string | null): LaidFrame | null {
  return id === null ? null : (laid.frames.find((f) => f.id === id) ?? null);
}

/** The pile of a frame, or of the ground. */
export function pileOf(laid: Laid, frame: string | null): LaidPile | null {
  return laid.piles.find((p) => p.frame === frame) ?? null;
}

/** A point of the surface in the measure of a frame (from its corner), or as it is on the ground. */
export function inMeasureOf(laid: Laid, frame: string | null, point: Point): Point {
  const f = frameOf(laid, frame);
  return f ? { x: point.x - f.at.x, y: point.y - f.at.y } : point;
}

/** The least a place in a frame may be, so that what lies there is not over its head or beyond its left edge. */
export function keptInFrame(point: Point): Point {
  return {
    x: Math.max(FRAME_PAD / 2, Math.round(point.x)),
    y: Math.max(FRAME_HEAD + FRAME_PAD / 2, Math.round(point.y)),
  };
}

/**
 * Places in lines from a point: each of the sizes given in its turn, left to
 * right, a new line after `perLine`, the lines `APART` apart. In the measure
 * of the point.
 */
export function inLines(
  from: Point,
  sizes: readonly { width: number; height: number }[],
  perLine: number,
): Point[] {
  const out: Point[] = [];
  let x = from.x;
  let y = from.y;
  let tallest = 0;
  sizes.forEach((s, i) => {
    if (i > 0 && i % Math.max(1, perLine) === 0) {
      x = from.x;
      y += tallest + APART;
      tallest = 0;
    }
    out.push({ x: Math.round(x), y: Math.round(y) });
    x += s.width + APART;
    tallest = Math.max(tallest, s.height);
  });
  return out;
}

/**
 * Where all that waits in the pile of a frame or of the ground is placed by
 * *Spread out*: in lines under what is placed (or under the pile, where
 * nothing is), as many in a line as the frame is wide for, else
 * `PER_LINE`. In the measure of what it lies on.
 */
export function spreadPlaces(
  laid: Laid,
  frame: string | null,
  sizeOf: (id: string) => { width: number; height: number },
): Record<string, Point> {
  const pile = pileOf(laid, frame);
  if (!pile) return {};
  const f = frameOf(laid, frame);
  const placed = laid.things.filter((t) => t.frame === frame);
  // Where nothing is placed, under the pile as high as it may be: so that the pile, when something waits again, lies over nothing.
  const left = placed.length ? Math.min(...placed.map((t) => t.at.x)) : pile.at.x;
  const top = placed.length
    ? Math.max(...placed.map((t) => t.at.y + t.height)) + APART
    : pile.at.y + STACK_HEIGHT + APART;
  const sizes = pile.holds.map(sizeOf);
  const widest = Math.max(...sizes.map((s) => s.width)) + APART;
  const perLine = f
    ? Math.max(1, Math.floor((f.at.x + f.width - FRAME_PAD - left + APART) / widest))
    : PER_LINE;
  const points = inLines({ x: left, y: top }, sizes, perLine);
  return Object.fromEntries(pile.holds.map((id, i) => [id, inMeasureOf(laid, frame, points[i])]));
}

/** The places and sizes of every frame, as laid out: written all at once the first time one is moved or sized. */
export function framesAsLaid(laid: Laid): {
  places: Record<string, Point>;
  sizes: Record<string, { width: number; height: number }>;
} {
  const places: Record<string, Point> = {};
  const sizes: Record<string, { width: number; height: number }> = {};
  for (const f of laid.frames) {
    places[f.id] = { x: Math.round(f.at.x), y: Math.round(f.at.y) };
    sizes[f.id] = { width: Math.round(f.width), height: Math.round(f.height) };
  }
  return { places, sizes };
}

/** Where a folder made now goes: to the right of the last frame, at the height of the first; none where no frame is placed. */
export function nextFramePlace(laid: Laid): Point | null {
  const placed = laid.frames.filter((f) => f.placed);
  if (!placed.length) return null;
  return {
    x: Math.round(Math.max(...laid.frames.map((f) => f.at.x + f.width)) + APART),
    y: Math.round(Math.min(...placed.map((f) => f.at.y))),
  };
}

/** Something placed, by its top left corner and its size. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Where something of a size goes beside something placed: to its right, in
 * the same line, past whatever lies there already, so that it lies over
 * nothing that is placed.
 */
export function placeBeside(
  of: Box,
  size: { width: number; height: number },
  taken: readonly Box[],
): Point {
  let x = of.x + of.width + APART;
  for (let i = 0; i <= taken.length; i++) {
    const hit = taken.find(
      (t) =>
        t.x < x + size.width &&
        t.x + t.width > x &&
        t.y < of.y + size.height &&
        t.y + t.height > of.y,
    );
    if (!hit) break;
    x = hit.x + hit.width + APART;
  }
  return { x: Math.round(x), y: Math.round(of.y) };
}

/** Sorts what has a place into the order it is read: from the top down, those near in height as one line, from the left. */
function inReadingOrder<T extends { at: Point }>(all: readonly T[]): T[] {
  const sorted = [...all].sort((a, b) => a.at.y - b.at.y || a.at.x - b.at.x);
  const lines: T[][] = [];
  for (const t of sorted) {
    const line = lines[lines.length - 1];
    if (line && t.at.y - line[0].at.y <= SAME_LINE) line.push(t);
    else lines.push([t]);
  }
  return lines.flatMap((line) => line.sort((a, b) => a.at.x - b.at.x || a.at.y - b.at.y));
}

/**
 * What stands on the surface in the order it is read: in each frame (the
 * frames themselves read so), what is placed from the top down and from the
 * left, then the pile in its order; each followed by what it holds, in the
 * order of the tree, at every depth.
 */
export function readOrder(laid: Laid, under: SurfaceSource['under']): string[] {
  const out: string[] = [];
  const add = (id: string) => {
    out.push(id);
    for (const child of under(id)) add(child);
  };
  const ground = (frame: string | null) => {
    for (const t of inReadingOrder(laid.things.filter((t) => t.frame === frame))) add(t.id);
    for (const id of pileOf(laid, frame)?.holds ?? []) add(id);
  };
  if (!laid.frames.length) ground(null);
  for (const f of inReadingOrder(laid.frames)) ground(f.id);
  return out;
}
