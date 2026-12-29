/**
 * Numbers that were typed in the texts made numbers of a numbering (`typed.ts`): what there is of them where it reaches,
 * which number each becomes, and all of it done in one step.
 */

import type { Numbering } from '$lib/api/numberings';
import { documents } from '$lib/document/documents.svelte';
import { kindsOn } from '$lib/project/model/document-kinds';
import {
  holding,
  keyOf,
  numberingsReaching,
  type Reached,
} from '$lib/project/model/numberings-reach';
import type { Project } from '$lib/project/model/project.svelte';
import { subtree } from '$lib/project/model/tree';
import { foundInText, numbersOfTexts, onBeforeText } from './counted.svelte';
import { asOneStep, placingMade } from './putting.svelte';
import { becomingOf, findLike, type Like, type TextCounted, type Typed } from './typed';

/** A numbering that is still to be made: at which element, and what is said of it. */
export interface ToBe {
  element: string;
  draft: Omit<Numbering, 'id'>;
}

/** By what a numbering that is not made yet is known while it is tried. */
const TO_BE = 'to-be';
const triedAs = ({ element, draft }: ToBe): Reached => ({
  of: { ...draft, id: TO_BE },
  at: element,
  off: false,
});

const reachedBy = (of: Reached | ToBe): Reached => ('draft' in of ? triedAs(of) : of);

/** All that is like something typed, in the texts that a numbering reaches. */
export function typedLike(project: Project, at: string, like: Like, by: Reached | ToBe): Typed[] {
  const reached = reachedBy(by);
  const ofType = documents.shownAt(project, at)?.numberings ?? [];
  const isIts = (id: string) =>
    'draft' in by ||
    holding(numberingsReaching(project, id, ofType)).some((one) => keyOf(one) === keyOf(reached));
  const texts = subtree(project.tree(), reached.at ?? at)
    .filter(isIts)
    .map((element) => ({
      element,
      blocks: project.blocksOf(element),
      own: kindsOn(project, at, element),
      on: onBeforeText(project, at, element, reached.of),
    }));
  return findLike(texts, like, reached.of);
}

/**
 * The texts of a document as they are counted, with a numbering among those that reach them that may not be made yet; and
 * those that something was typed in which the document does not have.
 */
function textsWith(project: Project, at: string, reached: Reached, typed: readonly Typed[]) {
  const { numberings, texts } = numbersOfTexts(project, at);
  const there = numberings.findIndex((one) => keyOf(one) === keyOf(reached));
  const n = there < 0 ? numberings.length : there;
  const ids = texts.size ? [...texts.keys()] : project.tree(at).sequence;
  const under = new Set(there < 0 ? subtree(project.tree(), reached.at ?? at) : []);
  const all = ids.map((element): TextCounted => {
    const { reaching = [] } = texts.get(element) ?? {};
    return {
      element,
      blocks: project.blocksOf(element),
      own: kindsOn(project, at, element),
      reaching: under.has(element) ? [...reaching, { n, of: reached.of }] : reaching,
      found: foundInText(project, at, element),
    };
  });
  const known = new Set(ids);
  const others = new Set(typed.map(({ element }) => element).filter((id) => !known.has(id)));
  for (const element of others)
    all.push({
      element,
      blocks: project.blocksOf(element),
      own: kindsOn(project, at, element),
      reaching: [{ n, of: reached.of }],
      found: { units: [], stands: {} },
      apart: true,
    });
  return { n, texts: all };
}

/** Which number each of some that were typed becomes. One that nothing can have is not in it. */
export function becomes(project: Project, at: string, typed: readonly Typed[], by: Reached | ToBe) {
  const reached = reachedBy(by);
  const { n, texts } = textsWith(project, at, reached, typed);
  return becomingOf(texts, { n, of: reached.of }, typed);
}

/**
 * Makes them numbers of a numbering, which is made first where it is still to be; what was typed goes out of the texts, but
 * where nothing can have the number.
 */
export function makeNumbers(
  project: Project,
  at: string,
  typed: readonly Typed[],
  by: Reached | ToBe,
) {
  const all = [...becomes(project, at, typed, by)];
  if (!all.length) return;
  asOneStep(project, () => {
    const reached = 'draft' in by ? placingMade(project, by.element, by.draft) : by;
    if (!reached) return;
    const made = all.map(([{ element, steps, at, to }, { said, at: saidAt }]) => {
      return { element, steps, at, to, said, saidAt };
    });
    project.placesForTyped(made, reached.of);
  });
}
