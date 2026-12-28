/**
 * A number dragged to another line, paragraph or passage: the count goes on from there. Moved down, what it passes has no
 * number. Moved up, the numbers that it passes are skipped. So no number comes twice. What was said of the number by hand goes
 * with it. One of *Places* is moved to another place in the text, and changes no other.
 */

import type { NumberSaid } from '$lib/api/numberings';
import type { Project } from '$lib/project/model/project.svelte';
import {
  alongWith,
  isFixed,
  isSameNumber,
  laneOf,
  numberingOf,
  spotOf,
  type NumberIn,
} from './numbers';

/** Whether a number can be dropped at another line: one of the same numbering, in the same of two texts side by side. */
export const mayDrop = (from: NumberIn, to: NumberIn): boolean =>
  from.number.n === to.number.n &&
  from.number.label !== null &&
  laneOf(from.number) === laneOf(to.number) &&
  !isFixed(from.number) &&
  !isFixed(to.number) &&
  !isSameNumber(from, to);

/** All that can be said of a number, of which the rest is said no more. */
const only = (said: Partial<NumberSaid>): Partial<NumberSaid> => ({
  number: undefined,
  counted: undefined,
  shown: undefined,
  position: undefined,
  again: undefined,
  joined: undefined,
  ...said,
});

/** What says that a line is to be counted, or not; nothing where it is so already when nothing is said. */
const counted = (one: NumberIn, is: boolean): boolean | undefined =>
  (one.number.usually?.counted ?? true) === is ? undefined : is;

/**
 * What a drag does: `from` is the number, and `to` the line it is dropped at, or the place, of *Places*. `among` are all
 * lines of the numbering in their order, where only the pages know them, as those of the lines on the page.
 */
export function dropNumber(
  project: Project,
  at: string,
  from: NumberIn,
  to: NumberIn,
  among?: readonly NumberIn[],
) {
  const of = numberingOf(project, at, from.number)?.of;
  if (!of) return;
  if (of.numbers === 'places') {
    project.checkpoint();
    project.movePlace(spotOf(from), spotOf(to), of.id);
    project.checkpoint();
    return;
  }
  const { label } = from.number;
  const all = among ?? alongWith(project, at, from.number);
  const [first, last] = [from, to].map((one) => all.findIndex((other) => isSameNumber(other, one)));
  if (!mayDrop(from, to) || label === null || first < 0 || last < 0) return;
  const { number, shown, position, again } = project.numberSaid(spotOf(from), of) ?? {};
  const say = (one: NumberIn, said: Partial<NumberSaid>) =>
    project.sayNumber(spotOf(one), of, said);
  const isUp = last < first;
  // Only the pages can tell what a line of theirs comes to be: there it is said.
  const typed = isUp || among ? label : number;
  project.checkpoint();
  // From the end, since what is put in moves what comes after it.
  project.transact(() => {
    const here = { number: typed, shown, position, counted: counted(to, true) };
    if (isUp) {
      // The count began here, and begins now where the number has come.
      const goesOn = from.number.usually?.begins ? false : undefined;
      say(from, { ...only({ again: goesOn }), counted: counted(from, true) });
      say(to, only(here));
      return;
    }
    say(to, only({ ...here, again }));
    for (const one of all.slice(first, last).reverse())
      if (one.number.label !== null) say(one, only({ counted: counted(one, false) }));
  });
  // Where the count comes to something else there, as past a place where it begins again, the number is said.
  if (!among) {
    const now = alongWith(project, at, from.number);
    const there = now[now.length - (all.length - last)];
    if (there && there.number.label !== label) say(there, { number: label });
  }
  project.checkpoint();
}
