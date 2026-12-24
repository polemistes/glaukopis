/**
 * The words of the lines that a box prints itself where its text goes on on another page or comes from
 * one, *Continued on page 5*, as they are written in on the pages. They are in no element, but in the
 * design of the box: what is written is said by the same dial as in the panel (*Words*), of the box that
 * is taken and at the place that *Applies to* shows. As a text they are one line of letters and fields
 * (`fields/fields-text.ts`), in which each place is so far into it as the engine counts.
 */

import type { Adjusting } from '../adjusting.svelte';
import { fieldsOf } from '../everything/rows';
import type { FieldOf } from '../fields/fields-text';

export interface Printed {
  /** What one of the lines says, `Continued on page {next}`; nothing where the box that is taken prints none. */
  words(line: number): string | undefined;
  /** Says it. What is said `by` the same without a pause is one step of undo, as what is written in a text. */
  say(line: number, words: string, by: string): void;
  /** What can be put into it. */
  fields(line: number): FieldOf[];
}

/** The dials, by which of the two lines it is. */
const SAYS = ['continuedOnSays', 'continuedFromSays'] as const;

export const printedBy = (adjusting: Adjusting): Printed => ({
  words: (line) => adjusting.dialOf(SAYS[line])?.value as string | undefined,
  say(line, words, by) {
    const dial = adjusting.dialOf(SAYS[line]);
    if (dial) adjusting.joining(by, () => adjusting.fix(words, dial));
  },
  fields: (line) => (adjusting.now ? fieldsOf(SAYS[line], adjusting.now, adjusting.about) : []),
});
