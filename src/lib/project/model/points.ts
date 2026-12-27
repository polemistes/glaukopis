/**
 * The numbers of the points of numbered lists where a text is shown, as the
 * pages count them (`blocks` in `crates/pages/src/read/reading.rs`); both are
 * held to `tests/points-of-lists.json`. Each indent is counted by itself, and
 * goes on after a list within the list; from 1 again after what is no point,
 * after a point of another sort at the same indent, and where one begins by
 * itself; and on from a number that is given by hand. A draft note is nowhere,
 * and parts nothing. The first depth has figures, the second letters, and
 * those within that Roman figures, as they have on the pages where the design says
 * nothing else.
 */

import type { Block } from '$lib/api/text';
import { numberIn } from '$lib/util/number-forms';
import { baseOf, KIND_FACTS, type BasedKind } from './families';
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

const FORMS = ['1', 'a', 'i'];

/** Counts the points of one text: of that of an element, of a cell, or of one of two texts side by side. */
export class PointsCounted {
  /** How far each indent has been counted, and for which sort of point. */
  #counted: { indent: number; base: string; n: number }[] = [];
  readonly #own: readonly BasedKind[];

  /** `own` are the kinds of paragraph of the writer's own. */
  constructor(own: readonly BasedKind[] = []) {
    this.#own = own;
  }

  /** The number of the next paragraph, as it is written; nothing of one that is no point of a numbered list. */
  next({ kind, indent, isNew, given }: PointLike): string | null {
    const base = baseOf(kind, this.#own);
    if (base === 'draft') return null;
    if (KIND_FACTS[base].grouping !== 'list') {
      return this.other();
    }
    const before = this.#counted.find((one) => one.indent === indent);
    const over = this.#counted.filter((one) => one.indent < indent);
    const goesOn = before && !isNew && before.base === base ? before.n + 1 : 1;
    const byHand = given.replace(/\D/g, '');
    const n = Math.max(1, byHand ? Number(byHand) : goesOn);
    this.#counted = [...over, { indent, base, n }];
    if (base !== 'numbered') return null;
    const deep = indent - over.filter((one) => one.base !== base).length;
    return numberIn(FORMS[Math.min(deep, FORMS.length - 1)], n);
  }

  /** What is no paragraph stands between, as an image does. */
  other(): null {
    this.#counted = [];
    return null;
  }
}

/** The number of each point of a numbered list among the blocks of a text, by its place; nothing of what is none. */
export function pointNumbers(
  blocks: readonly Block[],
  own: readonly BasedKind[] = [],
): (string | null)[] {
  const counted = new PointsCounted(own);
  return blocks.map((b) => {
    if (b.kind !== 'paragraph') return counted.other();
    const given = linesOf(b.content)[0]?.mark?.number ?? '';
    return counted.next({ kind: b.name, indent: b.indent, isNew: !!b.new, given });
  });
}
