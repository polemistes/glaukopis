/**
 * What is taken of a page, taken hold of by an edge and dragged: which edges
 * there are, and what a dial comes to where an edge is moved. The margins of a
 * page are dragged by their edges, a box as `moving/sizing.ts` has it, an image and a
 * table by the side that stands free, a column of a table by its end, and the
 * space between two words by its end. What is turned is not dragged. In points
 * of the page, as its map is; tested on its own.
 */

import type { MapBox, MapLine, MapThing } from '$lib/api/pages';
import { asSaid, PT_PER, rounded, type Dial, type DialId, type Taken } from './adjusting';
import { stepOf, type There } from './ways';
import { inTable } from './under';

export interface Edge {
  /** The dial that is turned by it. */
  dial: DialId;
  side: 'left' | 'right' | 'top' | 'foot';
  /** Where it is: an upright edge from the left of the page, a lying one from its top. */
  at: number;
  /** From where to where it goes. */
  from: number;
  to: number;
  /** So much the length grows for each point that the edge is moved to the right, or down. */
  by: number;
  /** A length is dragged no further than this. */
  most: number;
  /** What the length is as it stands on the page, where that may be another than what is said of it. */
  was?: number;
}

/** Of what stands between two margins, so much is left, however they are dragged. */
const LEFT_BETWEEN = 10 * PT_PER.mm;
/** Two sides as far from their edges as each other, as near as a map tells it. */
const NEAR = 1;

/** Set to the width of what they are of, and not to that of their column. */
const isCaption = ({ style }: MapThing) => /(^|-)caption(-|$)/.test(style);

/** How wide the column is that a thing stands in: that of the text in it, or else its box. */
export function columnOf(box: MapBox, thing: MapThing): { x: number; width: number } {
  const round = box.things.filter(
    (one) =>
      one.kind === 'text' &&
      !isCaption(one) &&
      !inTable(box, one) &&
      one.x <= thing.x + NEAR &&
      one.x + one.width >= thing.x + thing.width - NEAR,
  );
  const middle = thing.x + thing.width / 2;
  const columns = (box.columns ?? [])
    .map(([x, width]) => ({ x, width }))
    .filter(({ x, width }) => x <= middle && middle <= x + width && thing.width <= width + NEAR);
  return [...round, ...columns, box].reduce((least, one) =>
    one.width < least.width ? one : least,
  );
}

/** Whether a line is read from right to left, as its words tell. */
const backwards = ({ words }: MapLine): boolean => {
  const own = words.filter(([, , from, to]) => to > from);
  return own.length > 1 && own[0][2] > own[own.length - 1][2];
};

/**
 * An edge of something whose text was made smaller to have room in its box: what is said of it
 * grows by more than the edge is moved.
 */
const inItsMeasure = (edge: Edge, { thing }: There): Edge => {
  const { scale = 1 } = thing ?? {};
  return { ...edge, by: edge.by / scale, most: edge.most / scale };
};

/** The edges that what is taken can be dragged by, where its dials can be turned. */
export function edgesOf(taken: Taken, dials: readonly Dial[]): Edge[] {
  const { way, there } = taken;
  if (stepOf(way) === 'page') return marginEdges(taken, dials);
  return edgesOnPage(taken, dials).map((edge) => ({
    ...inItsMeasure(edge, there!),
    was: asSaid(there!, there!.area.width),
  }));
}

/** Whether a dial can be turned by an edge: it is there, and a length. */
const turned = (dials: readonly Dial[]) => (id: DialId) =>
  dials.some((dial) => dial.id === id && dial.of === 'length');

/** The edges of the margins of a page, each that towards the text. */
function marginEdges({ page, map }: Taken, dials: readonly Dial[]): Edge[] {
  if (!page || !map?.margins) return [];
  const { width, height } = page;
  const { inner, outer, top, foot } = map.margins;
  const upright = { from: 0, to: height };
  const lying = { from: 0, to: width };
  // The inner is at the spine, and so at the right of a page that stands at the left.
  const across = (dial: 'inner' | 'outer', was: number, beside: number): Edge => {
    const most = width - beside - LEFT_BETWEEN;
    return (dial === 'inner') !== map.left
      ? { dial, side: 'right', at: was, ...upright, by: 1, most, was }
      : { dial, side: 'left', at: width - was, ...upright, by: -1, most, was };
  };
  const down = { ...lying, most: height - LEFT_BETWEEN };
  const all: Edge[] = [
    across('inner', inner, outer),
    across('outer', outer, inner),
    { dial: 'top', side: 'foot', at: top, ...down, by: 1, most: down.most - foot, was: top },
    {
      dial: 'foot',
      side: 'top',
      at: height - foot,
      ...down,
      by: -1,
      most: down.most - top,
      was: foot,
    },
  ];
  const has = turned(dials);
  return all.filter(({ dial, was }) => has(dial) && was! > 0);
}

function edgesOnPage({ way, page, map, there }: Taken, dials: readonly Dial[]): Edge[] {
  if (!page || !map || !there || there.area.turns?.length) return [];
  const { x, y, width, height } = there.area;
  const has = turned(dials);
  const upright = { from: y, to: y + height };

  switch (stepOf(way)) {
    case 'box':
      // A box is moved and made larger by its sides, its corners and its inside (`moving/`).
      return [];
    case 'cell':
      // However many rows it goes over, the column is as wide.
      return has('columnWidth')
        ? [
            {
              dial: 'columnWidth',
              side: 'right',
              at: x + width,
              ...upright,
              by: 1,
              most: there.box!.width,
            },
          ]
        : [];
    case 'table':
    case 'thing': {
      if (way.thing && way.thing.kind !== 'picture') return [];
      if (!has('hungWidth')) return [];
      // In a cell its column becomes as wide as it asks to be: it grows to the right, as the column does.
      if (way.cell)
        return [
          {
            dial: 'hungWidth',
            ...upright,
            side: 'right',
            at: x + width,
            by: 1,
            most: there.box!.width,
          },
        ];
      const column = columnOf(there.box!, there.thing!);
      const before = x - column.x;
      const after = column.x + column.width - (x + width);
      const one = { dial: 'hungWidth', ...upright, most: column.width } as const;
      // In the middle, or as wide as its column, it grows to both sides.
      const both = Math.abs(before - after) < NEAR;
      const left = { ...one, side: 'left', at: x, by: both ? -2 : -1 } as const;
      const right = { ...one, side: 'right', at: x + width, by: both ? 2 : 1 } as const;
      return both ? [left, right] : before < after ? [right] : [left];
    }
    case 'space': {
      if (!has('space') || !there.line) return [];
      const one = { dial: 'space', ...upright, most: there.line.width } as const;
      return backwards(there.line)
        ? [{ ...one, side: 'left', at: x, by: -1 }]
        : [{ ...one, side: 'right', at: x + width, by: 1 }];
    }
    default:
      return [];
  }
}

/** What a length that is dragged is rounded to: half a millimetre, or a tenth of a point. */
const roundedTo = (points: number, unit: Dial['unit']): number =>
  unit === 'mm'
    ? (Math.round((points / PT_PER.mm) * 2) / 2) * PT_PER.mm
    : Math.round(points * 10) / 10;

/** What a dial comes to where an edge is moved so many points to the right, or down, from where it was taken hold of. */
export function draggedTo(edge: Edge, { value, unit, least = 0 }: Dial, moved: number): number {
  const one = unit === 'mm' ? PT_PER.mm / 2 : 0.1;
  const to = roundedTo((value as number) + moved * edge.by, unit);
  const most = Math.floor(edge.most / one + 1e-6) * one;
  return rounded(Math.max(Math.max(least, one), Math.min(most, to)));
}

/** Where the edge is then, as the length was when it was taken hold of. */
export const edgeAt = (edge: Edge, was: number, value: number) => edge.at + (value - was) / edge.by;
