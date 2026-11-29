/**
 * The surface of an element (stage 4 of `docs/plans/a-general-writing-program.md`,
 * record 0143), laid out: each element directly under the one in view is a
 * card where it has nothing under it, and a column where it has, its head
 * with its name and how many it holds, then what is under it in the order
 * of the tree, cards and columns set in. What lies where on the surface is
 * the surface's own, kept with the element in view by the ids of what lies
 * on it, apart from where each stands in the diagram; what has not been
 * placed stands in a row, in the order of the tree, under what has.
 *
 * Laid out here from the tree, the places and the heights of the cards as
 * measured, so that the page draws each part where it is told and measures
 * the cards together after drawing them (`project/diagram/measuring.ts`). A
 * column of more than `LONG` at every depth, or one folded, is its head
 * alone: nothing in it is laid out, however many it holds.
 */

/** A point of the surface: a top left corner, in pixels of the surface. */
export interface Point {
  x: number;
  y: number;
}

/** The width of a card. */
export const CARD = 220;
/** The height a card is reckoned at before it is measured. */
export const USUAL_HEIGHT = 96;
/** The height of a column's head. */
export const HEAD = 38;
/** The room round what a column holds, inside its frame. */
export const PAD = 8;
/** The room between two of what a column holds. */
export const GAP = 10;
/** How far a column within a column is set in. */
export const STEP = 16;
/** The room between two of what stands on the surface itself. */
export const APART = 32;
/** A column holding more than this many, at every depth, is drawn as its head alone. */
export const LONG = 24;

/** A place between two of what a column holds, where something dropped goes. */
export interface Gap {
  /** Where the line is drawn. */
  y: number;
  /** How many of what the column holds stand before it. */
  index: number;
}

/** A column as laid out: its frame, with its head at the top. */
export interface LaidColumn {
  id: string;
  at: Point;
  width: number;
  height: number;
  /** How deep it lies: 0 for one on the surface itself. */
  depth: number;
  /** Whether it is its head alone. */
  folded: boolean;
  /** How many it holds, at every depth. */
  count: number;
  /** What it holds directly, in the order of the tree. */
  holds: string[];
  gaps: Gap[];
}

/** A card as laid out. */
export interface LaidCard {
  id: string;
  at: Point;
  width: number;
  /** The column it stands in; none for a card on the surface itself. */
  in: string | null;
}

export interface Laid {
  columns: LaidColumn[];
  cards: LaidCard[];
  /** Of what stands on the surface itself: where each lies, and whether it was placed or stands in the row. */
  tops: { id: string; at: Point; width: number; height: number; placed: boolean }[];
}

/** What the layout reads of the tree and of the surface. */
export interface SurfaceSource {
  /** What stands directly under the element in view, in the order of the tree. */
  top: readonly string[];
  /** What stands directly under an element, in the order of the tree. */
  under: (id: string) => readonly string[];
  /** Where something on the surface itself was placed; none where it was not. */
  placed: (id: string) => Point | null | undefined;
  /** How high a card was measured; none before it is. */
  heightOf: (id: string) => number | undefined;
  /** Whether a column is folded by the writer. */
  folded?: (id: string) => boolean;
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

export function laySurface(source: SurfaceSource): Laid {
  const columns: LaidColumn[] = [];
  const cards: LaidCard[] = [];
  const height = (id: string) => {
    const h = source.heightOf(id);
    return h && h > 0 ? h : USUAL_HEIGHT;
  };

  /** Lays out one of what stands, at a place and a width; gives its height. */
  const lay = (
    id: string,
    at: Point,
    width: number,
    depth: number,
    inside: string | null,
  ): number => {
    const holds = source.under(id);
    if (!holds.length) {
      cards.push({ id, at, width, in: inside });
      return height(id);
    }
    const count = countUnder(source.under, id);
    const folded = count > LONG || !!source.folded?.(id);
    const column: LaidColumn = {
      id,
      at,
      width,
      height: HEAD,
      depth,
      folded,
      count,
      holds: [...holds],
      gaps: [],
    };
    columns.push(column);
    if (folded) return HEAD;
    const inner = width - 2 * PAD;
    let y = at.y + HEAD;
    holds.forEach((child, index) => {
      column.gaps.push({ y: y - GAP / 2, index });
      const set = source.under(child).length ? STEP : 0;
      y += lay(child, { x: at.x + PAD + set, y }, inner - set, depth + 1, id) + GAP;
    });
    column.gaps.push({ y: y - GAP / 2, index: holds.length });
    column.height = y - GAP + PAD - at.y;
    return column.height;
  };

  const widthOf = (id: string) => (source.under(id).length ? CARD + 2 * PAD : CARD);
  const tops: Laid['tops'] = [];
  let bottom = -Infinity;
  let left = Infinity;
  const unplaced: string[] = [];
  for (const id of source.top) {
    const at = source.placed(id);
    if (!at) {
      unplaced.push(id);
      continue;
    }
    const width = widthOf(id);
    const h = lay(id, at, width, 0, null);
    tops.push({ id, at, width, height: h, placed: true });
    bottom = Math.max(bottom, at.y + h);
    left = Math.min(left, at.x);
  }
  // What has not been placed, in a row in the order of the tree, under what has.
  let x = Number.isFinite(left) ? left : 0;
  const y = Number.isFinite(bottom) ? bottom + APART * 2 : 0;
  for (const id of unplaced) {
    const width = widthOf(id);
    const at = { x, y };
    const h = lay(id, at, width, 0, null);
    tops.push({ id, at, width, height: h, placed: false });
    x += width + APART;
  }
  return { columns, cards, tops };
}

/** The column a point is over: the one deepest in, of those not left out; none where it is over none. */
export function columnAt(
  columns: readonly LaidColumn[],
  point: Point,
  leftOut: (id: string) => boolean = () => false,
): LaidColumn | null {
  let found: LaidColumn | null = null;
  for (const c of columns) {
    if (leftOut(c.id)) continue;
    if (point.x < c.at.x || point.x > c.at.x + c.width) continue;
    if (point.y < c.at.y || point.y > c.at.y + c.height) continue;
    if (!found || c.depth >= found.depth) found = c;
  }
  return found;
}

/** The place in a column nearest a point; its end where it is folded. */
export function gapAt(column: LaidColumn, y: number): Gap {
  let best: Gap = { y: column.at.y + column.height, index: column.holds.length };
  let distance = Infinity;
  for (const gap of column.gaps) {
    const d = Math.abs(gap.y - y);
    if (d < distance) {
      distance = d;
      best = gap;
    }
  }
  return best;
}

/** The place in the row of what has not been placed nearest a point: how many of the row stand before it. */
export function rowIndexAt(tops: Laid['tops'], x: number): number {
  const row = tops.filter((t) => !t.placed);
  const i = row.findIndex((t) => x < t.at.x + t.width / 2);
  return i < 0 ? row.length : i;
}
