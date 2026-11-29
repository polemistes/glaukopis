/**
 * The surface of an element (stage 4 of `docs/plans/a-general-writing-program.md`,
 * record 0143; one surface for every tree from stage 8), laid out: each
 * element directly under the one in view is a card where it has nothing
 * under it, and a column where it has, its head with its name and how many
 * it holds, then what is under it in the order of the tree, cards and
 * columns set in. What lies where on the surface is the surface's own, kept
 * with the element in view by the ids of what lies on it, apart from where
 * each stands in the diagram; what has not been placed stands in a row, in
 * the order of the tree, under what has, in lines of no more than `LINE`.
 *
 * A card or a column on the surface itself is as wide as the writer made it,
 * else the usual; what stands in a column is as wide as the column. Laid out
 * here from the tree, the places, the widths and the heights of the cards as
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

/** The width of a card where it has none of its own. */
export const CARD = 280;
/** The height a card is reckoned at before it is measured. */
export const USUAL_HEIGHT = 120;
/** The height of a column's head. */
export const HEAD = 40;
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
/** The most that stand in one line of the row of what has not been placed. */
export const LINE = 8;
/** Two cards whose tops are no further apart than this are read as one line. */
const SAME_LINE = 60;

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
  /** Whether it is so long that it is its head alone whatever the writer says. */
  long: boolean;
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

/** What stands on the surface itself: where it lies, how large it is, and whether it was placed or stands in the row. */
export interface LaidTop {
  id: string;
  at: Point;
  width: number;
  height: number;
  placed: boolean;
}

export interface Laid {
  columns: LaidColumn[];
  cards: LaidCard[];
  tops: LaidTop[];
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
  /** How wide the writer made a card or a column; none for the usual. */
  widthOf?: (id: string) => number | null | undefined;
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
    const long = count > LONG;
    const folded = long || !!source.folded?.(id);
    const column: LaidColumn = {
      id,
      at,
      width,
      height: HEAD,
      depth,
      folded,
      long,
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

  const widthOf = (id: string) => {
    const own = source.widthOf?.(id);
    if (own && own > 0) return own;
    return source.under(id).length ? CARD + 2 * PAD : CARD;
  };
  const tops: LaidTop[] = [];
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
  // What has not been placed, in the order of the tree, under what has, in lines.
  const x0 = Number.isFinite(left) ? left : 0;
  let y = Number.isFinite(bottom) ? bottom + APART * 2 : 0;
  for (let start = 0; start < unplaced.length; start += LINE) {
    let x = x0;
    let tallest = 0;
    for (const id of unplaced.slice(start, start + LINE)) {
      const width = widthOf(id);
      const at = { x, y };
      const h = lay(id, at, width, 0, null);
      tops.push({ id, at, width, height: h, placed: false });
      x += width + APART;
      tallest = Math.max(tallest, h);
    }
    y += tallest + APART;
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

/** The area of the row of what has not been placed: its top and its bottom; none where it is empty. */
export function rowArea(tops: readonly LaidTop[]): { top: number; bottom: number } | null {
  const row = tops.filter((t) => !t.placed);
  if (!row.length) return null;
  return {
    top: Math.min(...row.map((t) => t.at.y)),
    bottom: Math.max(...row.map((t) => t.at.y + t.height)),
  };
}

/**
 * The place in the row of what has not been placed nearest a point: how many
 * of the row stand before it, and where the line that shows it is drawn. The
 * line of the row is the one the point is in, or the nearest; within it,
 * before the first whose middle is right of the point.
 */
export function rowPlaceAt(
  tops: readonly LaidTop[],
  point: Point,
): { index: number; x: number; y: number; height: number } {
  const row = tops.filter((t) => !t.placed);
  if (!row.length) return { index: 0, x: point.x, y: point.y, height: USUAL_HEIGHT };
  const lines = [...new Set(row.map((t) => t.at.y))].sort((a, b) => a - b);
  let lineY = lines[0];
  for (const y of lines) if (point.y >= y - APART / 2) lineY = y;
  const inLine = row.filter((t) => t.at.y === lineY);
  const height = Math.max(...inLine.map((t) => t.height));
  const before = inLine.find((t) => point.x < t.at.x + t.width / 2);
  const last = inLine[inLine.length - 1];
  const index = row.indexOf(before ?? last) + (before ? 0 : 1);
  const x = before ? before.at.x - APART / 2 : last.at.x + last.width + APART / 2;
  return { index, x, y: lineY, height };
}

/**
 * What stands on the surface in the order it is read: what was placed from
 * the top down and from the left (those whose tops are near one another
 * read as one line), then the row in its order; each followed by what it
 * holds in the order of the tree, at every depth. With `drawnOnly`, what
 * lies in a column drawn as its head alone is left out.
 */
export function readOrder(laid: Laid, under: SurfaceSource['under'], drawnOnly = false): string[] {
  const folded = new Set(laid.columns.filter((c) => c.folded).map((c) => c.id));
  const placed = laid.tops
    .filter((t) => t.placed)
    .sort((a, b) => a.at.y - b.at.y || a.at.x - b.at.x);
  const lines: LaidTop[][] = [];
  for (const t of placed) {
    const line = lines[lines.length - 1];
    if (line && t.at.y - line[0].at.y <= SAME_LINE) line.push(t);
    else lines.push([t]);
  }
  const tops = [
    ...lines.flatMap((line) => line.sort((a, b) => a.at.x - b.at.x || a.at.y - b.at.y)),
    ...laid.tops.filter((t) => !t.placed),
  ];
  const out: string[] = [];
  const add = (id: string) => {
    out.push(id);
    if (drawnOnly && folded.has(id)) return;
    for (const child of under(id)) add(child);
  };
  for (const t of tops) add(t.id);
  return out;
}
