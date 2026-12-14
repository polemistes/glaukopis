/**
 * What is taken of a page, taken hold of by an edge and dragged (the plan of
 * the new typesetting, step 10): which edges there are, and what a dial comes
 * to where an edge is moved. A margin is dragged by its edge, a box by its
 * four, an image and a table by the side that stands free, a column of a table
 * by its end, and the space between two words by its end. What is turned is not dragged. In points of the page, as its map
 * is; tested on its own.
 */

import type { MapBox, MapLine, MapThing } from '$lib/api/pages';
import { PT_PER, rounded, type Dial, type DialId, type Taken } from './adjusting';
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
}

/** Of what stands between two margins, so much is left, however they are dragged. */
const LEFT_BETWEEN = 10 * PT_PER.mm;
/** Two sides as far from their edges as each other, as near as a map tells it. */
const NEAR = 1;

/** How wide the column is that a thing stands in: that of the text in it, or else its box. */
function columnOf(box: MapBox, thing: MapThing): { x: number; width: number } {
  const round = box.things.filter(
    (one) =>
      one.kind === 'text' &&
      !inTable(box, one) &&
      one.x <= thing.x + NEAR &&
      one.x + one.width >= thing.x + thing.width - NEAR,
  );
  return [...round, box].reduce((least, one) => (one.width < least.width ? one : least));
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
  return edgesOnPage(taken, dials).map((edge) => inItsMeasure(edge, taken.there!));
}

function edgesOnPage({ way, page, map, there }: Taken, dials: readonly Dial[]): Edge[] {
  if (!page || !map || !there || there.area.turns?.length) return [];
  const { x, y, width, height } = there.area;
  const has = (id: DialId) => dials.some((dial) => dial.id === id && dial.of === 'length');
  const upright = { from: y, to: y + height };
  const lying = { from: x, to: x + width };

  switch (stepOf(way)) {
    case 'margin': {
      if (!has('width')) return [];
      const margin = way.margin!;
      const { inner = 0, outer = 0, top = 0, foot = 0 } = map.margins ?? {};
      const beside = margin === 'inner' ? outer : margin === 'outer' ? inner : 0;
      const over = margin === 'top' ? foot : top;
      if (margin === 'top' || margin === 'foot') {
        const most = page.height - over - LEFT_BETWEEN;
        return margin === 'top'
          ? [{ dial: 'width', side: 'foot', at: y + height, ...lying, by: 1, most }]
          : [{ dial: 'width', side: 'top', at: y, ...lying, by: -1, most }];
      }
      const most = page.width - beside - LEFT_BETWEEN;
      // The inner is at the spine, and so at the right of a page that stands at the left.
      return (margin === 'inner') !== map.left
        ? [{ dial: 'width', side: 'right', at: x + width, ...upright, by: 1, most }]
        : [{ dial: 'width', side: 'left', at: x, ...upright, by: -1, most }];
    }
    case 'box': {
      const wide = { dial: 'width', ...upright, most: page.width } as const;
      const high = { dial: 'height', ...lying, most: page.height } as const;
      return [
        { ...wide, side: 'left', at: x, by: -1 } as const,
        { ...wide, side: 'right', at: x + width, by: 1 } as const,
        { ...high, side: 'top', at: y, by: -1 } as const,
        { ...high, side: 'foot', at: y + height, by: 1 } as const,
      ].filter((edge) => has(edge.dial));
    }
    case 'cell':
      // However many rows it goes over, the column is as wide.
      return has('width')
        ? [
            {
              dial: 'width',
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
      if (!has('width')) return [];
      const column = columnOf(there.box!, there.thing!);
      const before = x - column.x;
      const after = column.x + column.width - (x + width);
      const one = { dial: 'width', ...upright, most: column.width } as const;
      // In the middle, or as wide as its column, it grows to both sides.
      const both = Math.abs(before - after) < NEAR;
      const left = { ...one, side: 'left', at: x, by: both ? -2 : -1 } as const;
      const right = { ...one, side: 'right', at: x + width, by: both ? 2 : 1 } as const;
      return both ? [left, right] : before < after ? [right] : [left];
    }
    case 'space': {
      if (!has('width') || !there.line) return [];
      const one = { dial: 'width', ...upright, most: there.line.width } as const;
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
