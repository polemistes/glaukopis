/**
 * The surface of an element, laid out (`docs/plans/the-surface-without-frames.md`,
 * part 1): what lies where, from the tree, the places and the sizes alone,
 * before anything is drawn and with nothing measured.
 *
 * **Where a thing lies and where it is kept are two things.** The places of
 * a surface are one map, kept with the element whose surface it is, of
 * anything that stands under it at any depth; where a thing is kept is the
 * tree. A thing lies on the surface where it has a place, whatever it is
 * kept in: loose, or as a line of a stack, which it stays.
 *
 * Three things lie on a surface, each with a size known beforehand:
 *
 * - a **card**, an element with nothing under it, of the usual size or the
 *   one the writer gave it (`card` of the element); one that is a picture
 *   is as high as its picture is at the card's width, with its name and
 *   the line of where it is kept, so that it holds the picture and nothing
 *   more (`pictureCardSize`);
 * - a **stack**, an element with elements under it, a head and one line for
 *   each thing it holds, which scrolls inside, also for what of it lies on
 *   the surface itself;
 * - the **pile**, a stack that is the surface's own and no element, of what
 *   is loose and has no place, in the order of the tree; at its own place
 *   (kept with the others under `PILE`, a name no element has) or the top
 *   left corner, and not laid out where nothing waits.
 *
 * Where it is told that what stands under the element in view are folders
 * (Snippets' top), a folder is never laid out: what is loose is what stands
 * directly under a folder, and the pile is of all of them. Where it is told
 * that what has no place does not wait on it (Snippets', which is filled from
 * the list at the left: `docs/plans/the-surface-filled-from-the-list.md`),
 * there is no pile.
 *
 * Nothing moves by itself: a place is the writer's until the writer moves it.
 * All that is given back is in pixels of the surface, top left corners.
 */

import { cardWidth } from '$lib/notebook/model/places';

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
/** The line at the foot of a card that says where it is kept. */
export const CARD_FOOT = 20;
/** The most a picture is high on its card, where the writer gave the card no size. */
export const PICTURE_HIGH = 240;
/** The usual width of a stack, and the most it is high where it was given no height. */
export const STACK_WIDTH = 260;
export const STACK_HEIGHT = 300;
/** The head of a stack, and each line of it. */
export const STACK_HEAD = 40;
export const LINE = 28;
/** The room under the last line of a stack. */
export const STACK_FOOT = 6;
/** The room between two of what is laid in lines. */
export const APART = 32;
/** How many lie in one line, where what waits is spread out. */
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
  /** The folder it is kept in, at whatever depth; none where there are no folders. */
  folder: string | null;
  /** The stack it is a line of; none where it is loose. */
  within: string | null;
}

/** The pile of what is loose and has no place. */
export interface LaidPile {
  at: Point;
  width: number;
  height: number;
  holds: string[];
}

export interface Laid {
  things: LaidThing[];
  pile: LaidPile | null;
}

/** The size the writer gave a card or a stack: none for the usual. */
export interface OwnSize {
  width?: number | null;
  height?: number | null;
}

/** The shape of the picture a card is. */
export interface PictureShape {
  /** Its width over its height. */
  ratio: number;
  /** How wide it is of itself, in its pixels, where that is known. */
  wide?: number;
  /** Whether the card has a name over the picture. */
  named: boolean;
}

/** What the layout reads of the tree and of the surface. */
export interface SurfaceSource {
  /** The element whose surface it is. */
  at: string;
  /** What stands directly under an element, in the order of the tree. */
  under: (id: string) => readonly string[];
  /** What an element stands directly under; none at the top. */
  parentOf: (id: string) => string | null | undefined;
  /** The places of the surface, by id, `PILE` for the pile's. */
  places: Readonly<Record<string, Point>>;
  /** The size the writer gave something. */
  sizeOf?: (id: string) => OwnSize | null | undefined;
  /** The shape of the picture a card is; none where it is no picture, or its shape is not known. */
  pictureOf?: (id: string) => PictureShape | null | undefined;
  /** Whether a card says at its foot where it is kept, being a line of `within` or loose. */
  footed?: (id: string, within: string | null) => boolean;
  /** Whether what stands under `at` are folders. */
  folders?: boolean;
  /** Whether what is loose and has no place waits on the surface, in the pile: it does, unless told otherwise. */
  waits?: boolean;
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

/**
 * The size of a card or a stack: the writer's, or the usual. A card that is
 * a picture (`picture`, with whether it says at its foot where it is kept)
 * is as high as its picture makes it.
 */
export function sizeOfThing(
  stack: boolean,
  lines: number,
  given: OwnSize | null | undefined,
  picture?: (PictureShape & { footed?: boolean }) | null,
): { width: number; height: number } {
  if (stack)
    return {
      width: own(given?.width) ?? STACK_WIDTH,
      height: own(given?.height) ?? stackHeight(lines),
    };
  if (picture && picture.ratio > 0) return pictureCardSize(given, picture);
  return { width: own(given?.width) ?? CARD_WIDTH, height: own(given?.height) ?? CARD_HEIGHT };
}

/** What stands on a card beside its picture, in its height: its name, the line of where it is kept, the room round the picture. */
export function aroundPicture(named: boolean, footed: boolean): number {
  return (named ? CARD_NAME : 0) + (footed ? CARD_FOOT : 0) + 2 * PICTURE_INSET;
}

/**
 * The size of a card that is a picture, which holds the picture and nothing
 * more: as wide as the writer made it, and as high as the picture is at
 * that width. Where the writer gave it no width, it is as wide as the
 * height given makes it; and where the writer gave it no size at all, the
 * usual width, but no wider than the picture is of itself, and no wider
 * than leaves the picture `PICTURE_HIGH` high. Never narrower than a card
 * may be.
 */
export function pictureCardSize(
  given: OwnSize | null | undefined,
  picture: PictureShape & { footed?: boolean },
): { width: number; height: number } {
  const { ratio, named, footed = false } = picture;
  const sides = 2 * PICTURE_INSET;
  let width = own(given?.width);
  if (width === null) {
    const height = own(given?.height);
    width =
      height !== null
        ? (height - aroundPicture(named, footed)) * ratio + sides
        : Math.min(CARD_WIDTH, PICTURE_HIGH * ratio + sides, (picture.wide ?? Infinity) + sides);
  }
  width = cardWidth(width);
  return { width, height: pictureCardHeight(width, ratio, named, footed) };
}

/** How high a card that is a picture is at a width, so that the picture keeps its proportions (width over height); with the line of where it is kept where `footed`. */
export function pictureCardHeight(
  width: number,
  ratio: number,
  named: boolean,
  footed = false,
): number {
  return Math.round(aroundPicture(named, footed) + (width - 2 * PICTURE_INSET) / ratio);
}

/**
 * Where a thing that stands under the element in view is kept, read upwards
 * from it: the folder (where there are folders) and the stack it is a line
 * of. None where it does not stand under the element in view, or is a folder.
 */
export function keptIn(
  source: Pick<SurfaceSource, 'at' | 'parentOf' | 'folders'>,
  id: string,
): { folder: string | null; within: string | null } | null {
  if (id === source.at) return null;
  const parent = source.parentOf(id);
  if (!parent) return null;
  // The element right under the one in view that it stands in.
  let top = id;
  for (let i = 0; i < 10_000; i++) {
    const up = source.parentOf(top);
    if (!up) return null;
    if (up === source.at) break;
    top = up;
  }
  if (source.folders) {
    if (top === id) return null;
    return { folder: top, within: parent === top ? null : parent };
  }
  return { folder: null, within: parent === source.at ? null : parent };
}

export function laySurface(source: SurfaceSource): Laid {
  const things: LaidThing[] = [];
  for (const [id, p] of Object.entries(source.places)) {
    if (id === PILE) continue;
    const kept = keptIn(source, id);
    if (!kept) continue;
    const holds = source.under(id);
    const stack = holds.length > 0;
    const picture = stack ? null : source.pictureOf?.(id);
    things.push({
      id,
      at: { x: p.x, y: p.y },
      ...sizeOfThing(
        stack,
        holds.length,
        source.sizeOf?.(id),
        picture && { ...picture, footed: source.footed?.(id, kept.within) ?? false },
      ),
      stack,
      holds,
      count: stack ? countUnder(source.under, id) : 0,
      ...kept,
    });
  }
  if (source.waits === false) return { things, pile: null };
  const grounds = source.folders ? source.under(source.at) : [source.at];
  const waiting = grounds.flatMap((g) => source.under(g).filter((id) => !source.places[id]));
  const pile: LaidPile | null = waiting.length
    ? {
        at: source.places[PILE] ?? { x: 0, y: 0 },
        width: STACK_WIDTH,
        height: stackHeight(waiting.length),
        holds: waiting,
      }
    : null;
  return { things, pile };
}

/**
 * Places in lines from a point: each of the sizes given in its turn, left to
 * right, a new line after `perLine`, the lines `APART` apart.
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
 * Where *Spread out* places what it is given, or else all that the pile
 * shows: in lines of `PER_LINE` under everything that is placed (or under the
 * pile, where nothing is; or from the origin, where there is no pile either).
 */
export function spreadPlaces(
  laid: Laid,
  sizeOf: (id: string) => { width: number; height: number },
  given?: readonly string[],
): Record<string, Point> {
  const pile = laid.pile;
  const holds = given ?? pile?.holds ?? [];
  if (!holds.length) return {};
  const placed = laid.things;
  // Where nothing is placed, under the pile as high as it may be: so that the pile, when something waits again, lies over nothing.
  const left = placed.length ? Math.min(...placed.map((t) => t.at.x)) : (pile?.at.x ?? 0);
  const top = placed.length
    ? Math.max(...placed.map((t) => t.at.y + t.height)) + APART
    : pile
      ? pile.at.y + STACK_HEIGHT + APART
      : 0;
  const points = inLines({ x: left, y: top }, holds.map(sizeOf), PER_LINE);
  return Object.fromEntries(holds.map((id, i) => [id, points[i]]));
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
 * What stands on the surface in the order it is read: what lies on the
 * ground from the top down and from the left, then the pile in its order;
 * each followed by what it holds that does not lie on the ground itself, in
 * the order of the tree, at every depth. Each thing once.
 */
export function readOrder(laid: Laid, under: SurfaceSource['under']): string[] {
  const lying = new Set(laid.things.map((t) => t.id));
  const out: string[] = [];
  const add = (id: string) => {
    out.push(id);
    for (const child of under(id)) if (!lying.has(child)) add(child);
  };
  for (const t of inReadingOrder(laid.things)) add(t.id);
  for (const id of laid.pile?.holds ?? []) add(id);
  return out;
}
