/**
 * Where the numbers of a text stand beside it and in it, the same where one writes and where the text is drawn without an editor. In a
 * margin each numbering has a room of its own for its numbers, one outside the other in the order of the numberings, so that
 * those of two never stand over each other, and each stand in a column. What a number is drawn as is one empty element, whose words the
 * style sheet writes (`data-n`), so that they are no part of the text.
 */

import type { Numbering } from '$lib/api/numberings';
import type { Side } from '$lib/api/text';
import { isOfPages, type NumberAt, type Reaching } from '$lib/project/model/numberings';
import { isOfName } from './numbers';

/** Where a number is drawn: in a margin, before the words of what it is of, or over them. */
export type Stands = Side | 'text' | 'above';

/**
 * Where a number is drawn beside the text; nothing for one that is not drawn so: those that only the pages know, those of names, and
 * those at a place among the words, which are seen where they are put (`places.ts`) but stand in a margin, or over their line, by
 * this. One that is not printed has its place in the margin, where it is seen when it is pointed at.
 */
export function standsAt(number: NumberAt, of: Numbering): Stands | null {
  if (isOfPages(of) || isOfName(number)) return null;
  const { position } = number;
  const inText = position === 'text' || position === 'above';
  if (inText && of.numbers === 'places')
    return position === 'above' && number.printed !== null ? 'above' : null;
  if (inText && number.printed !== null) return position;
  return position === 'right' || position === 'outer' ? 'right' : 'left';
}

/** What is written where a number stands. */
export const wordsOf = (number: Pick<NumberAt, 'printed' | 'label'>): string =>
  number.printed ?? number.label ?? '';

/** The room of a numbering at one side: how many signs its longest number there has. */
interface Lane {
  n: number;
  of: Numbering;
  signs: number;
}

const FROM_THE_TEXT = 'var(--numbers-gap, 0.25cm)';
/** How far all numbers at a side reach, by which the names of the kinds and the words beside a line stand outside them. */
const REACH: Record<Side, string> = { left: '--numbers-left', right: '--numbers-right' };

/** How far out each of them stands, as custom properties by which the numbers find their place, and how far all reach. */
function measures(side: Side, lanes: readonly Lane[]): string[] {
  const out: string[] = [];
  let before: Lane | null = null;
  const past = ({ n, signs }: Lane, more = 0) =>
    `calc(var(--n${n}-${side}) + ${signs + more} * var(--number-sign))`;
  for (const lane of lanes) {
    const { distance } = lane.of;
    const own = distance === undefined ? FROM_THE_TEXT : `${distance}pt`;
    out.push(`--n${lane.n}-${side}: ${before ? `max(${own}, ${past(before, 1)})` : own}`);
    before = lane;
  }
  if (before) out.push(`${REACH[side]}: ${past(before)}`);
  return out;
}

/** What is said of the numbers on what a text stands in. */
export interface BesideText {
  /** Custom properties: how far out the numbers of each numbering stand. */
  style: string;
  /** The margins in which numbers stand, as `data-number-sides`; nothing where none do. */
  sides: string | undefined;
  /** The numbering whose numbers reach the farthest out at the left, as `data-outmost`. */
  outmost: number | undefined;
  /** The margin in which the annotations stand, as `data-annotations`: across from the numbers, where the design does not say. */
  annotations: Side;
}

/** Where the numbers of a text stand beside it, and with them the annotations. */
export function besideText(
  numbered: { reaching: readonly Reaching[]; numbers: readonly NumberAt[] } | undefined,
  annotations: Side | null = null,
): BesideText {
  const rooms: Record<Side, Map<number, number>> = { left: new Map(), right: new Map() };
  const byNumber = new Map(numbered?.reaching.map((one) => [one.n, one.of]));
  let any = false;
  for (const number of numbered?.numbers ?? []) {
    const of = byNumber.get(number.n);
    const stands = of && standsAt(number, of);
    if (!stands) continue;
    any = true;
    if (stands === 'text' || stands === 'above') continue;
    const room = rooms[stands];
    room.set(number.n, Math.max(room.get(number.n) ?? 2, wordsOf(number).length));
  }
  const lanes = (side: Side): Lane[] =>
    (numbered?.reaching ?? []).flatMap(({ n, of }) => {
      const signs = rooms[side].get(n);
      return signs === undefined ? [] : [{ n, of, signs }];
    });
  const [left, right] = [lanes('left'), lanes('right')];
  const sides = [...(left.length ? ['left'] : []), ...(right.length ? ['right'] : [])];
  return {
    style: [...measures('left', left), ...measures('right', right)].join('; '),
    sides: any ? sides.join(' ') : undefined,
    outmost: left.at(-1)?.n,
    annotations: annotations ?? (right.length && !left.length ? 'left' : 'right'),
  };
}

/** A number as it is drawn, the same wherever that is. */
export function numberElement(number: NumberAt, of: Numbering, stands: Stands): HTMLElement {
  const el = document.createElement('span');
  el.className = 'line-number';
  el.dataset.side = stands;
  el.dataset.n = wordsOf(number);
  el.setAttribute('role', 'button');
  if (wordsOf(number)) el.setAttribute('aria-label', wordsOf(number));
  if (number.printed === null) el.dataset.unshown = '';
  if (number.set) el.dataset.set = '';
  el.dataset.number = String(number.n);
  if (of.numbers === 'places') el.dataset.place = '';
  if (stands === 'left' || stands === 'right') {
    el.style.setProperty('--out', `var(--n${number.n}-${stands})`);
    if (of.fromParagraph) el.dataset.fromParagraph = '';
  }
  return el;
}

/** What a number that is drawn is told from another by: two that are alike in it look the same. */
export const lookOf = (number: NumberAt, stands: Stands): string =>
  [
    number.n,
    stands,
    wordsOf(number),
    number.printed === null ? 'unshown' : '',
    number.set ? 'set' : '',
  ].join(':');
