/**
 * What stands before the points of lists where a text is shown, as the pages have it: a sign, or a number, by how
 * deep the point stands, as the design of the document says for its kind (`ShownKind.signs`).
 *
 * The points are counted as the pages count them (`blocks` in `crates/pages/src/read/reading.rs`); both are
 * held to `tests/points-of-lists.json`. Each indent is counted by itself, and
 * goes on after a list within the list; from 1 again after what is no point,
 * after a point of another sort at the same indent, and where one begins by
 * itself; and on from a number that is given by hand. A draft note is nowhere,
 * and parts nothing.
 */

import type { ShownKind, ShownSign } from '$lib/api/design';
import type { Block } from '$lib/api/text';
import { numberIn } from '$lib/util/number-forms';
import { baseOf, KIND_FACTS, renamed, type BasedKind } from './families';
import { linesOf } from './lines';

/** As much of a paragraph as the numbers of points go by. */
export interface PointLike {
  kind: string;
  indent: number;
  /** It begins a list by itself. */
  isNew: boolean;
  /** The number that it was given by hand; empty where it was given none. */
  given: string;
}

/** A point of a list: which sort it is, how deep it stands among the lists of that sort, from nought on, and its number. */
export interface Point {
  kind: string;
  sort: 'item' | 'numbered' | 'todo';
  deep: number;
  n: number;
}

/** What stands before the points where the design is not known: as the plain design has it (`plain.json`). */
const PLAIN: Readonly<Record<Point['sort'], readonly ShownSign[]>> = {
  item: [{ before: '•' }, { before: '–' }],
  numbered: ['1', 'a', 'i'].map((form) => ({ before: '', form, after: '.' })),
  todo: [],
};

type Shown = Readonly<Record<string, ShownKind>>;

const shownAt = ({ kind, sort, deep }: Omit<Point, 'n'>, shown?: Shown): ShownSign | undefined => {
  const signs = shown?.[kind]?.signs ?? PLAIN[sort];
  return signs[Math.min(deep, signs.length - 1)];
};

/** What stands before a point, as the pages have it; nothing before one to tick, which has a box. */
export function signOf(point: Point, shown?: Shown): string {
  const sign = point.sort === 'todo' ? undefined : shownAt(point, shown);
  if (!sign) return '';
  return sign.before + (sign.form ? numberIn(sign.form, point.n) : '') + (sign.after ?? '');
}

/** How the number of a point is written, by an example of it, `1` or `a`; nothing where it has a sign. */
export const formOf = (point: Omit<Point, 'n'>, shown?: Shown) => shownAt(point, shown)?.form;

/** Counts the points of one text: of that of an element, of a cell, or of one of two texts side by side. */
export class PointsCounted {
  /** How far each indent has been counted, and for which sort of point. */
  #counted: { indent: number; sort: string; n: number }[] = [];
  readonly #own: readonly BasedKind[];

  /** `own` are the kinds of paragraph of the writer's own. */
  constructor(own: readonly BasedKind[] = []) {
    this.#own = own;
  }

  /** The next paragraph as a point; nothing of one that is none. */
  next({ kind, indent, isNew, given }: PointLike): Point | null {
    const base = baseOf(kind, this.#own);
    if (base === 'draft') return null;
    if (KIND_FACTS[base].grouping !== 'list') {
      return this.other();
    }
    const sort = base as Point['sort'];
    const before = this.#counted.find((one) => one.indent === indent);
    const over = this.#counted.filter((one) => one.indent < indent);
    const goesOn = before && !isNew && before.sort === sort ? before.n + 1 : 1;
    const byHand = given.replace(/\D/g, '');
    const n = Math.max(1, byHand ? Number(byHand) : goesOn);
    this.#counted = [...over, { indent, sort, n }];
    // One with numbers is as deep as there are lists with numbers over it: one in a list with dots is the first.
    const others = sort === 'numbered' ? over.filter((one) => one.sort !== sort).length : 0;
    return { kind: renamed(kind), sort, deep: indent - others, n };
  }

  /** What is no paragraph stands between, as an image does. */
  other(): null {
    this.#counted = [];
    return null;
  }
}

/** The points among the blocks of a text, by their places; nothing of what is none. */
export function pointsIn(
  blocks: readonly Block[],
  own: readonly BasedKind[] = [],
): (Point | null)[] {
  const counted = new PointsCounted(own);
  return blocks.map((b) => {
    if (b.kind !== 'paragraph') return counted.other();
    const given = linesOf(b.content)[0]?.mark?.number ?? '';
    return counted.next({ kind: b.name, indent: b.indent, isNew: !!b.new, given });
  });
}
