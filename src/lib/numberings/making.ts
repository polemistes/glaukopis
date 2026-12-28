/**
 * Numbers that were typed in the texts made numbers of a numbering (`typed.ts`): what there is of them where it reaches,
 * which number each becomes, and all of it done in one step.
 */

import type { Numbering } from '$lib/api/numberings';
import { documents } from '$lib/document/documents.svelte';
import {
  holding,
  keyOf,
  numberingsReaching,
  type Reached,
} from '$lib/project/model/numberings-reach';
import type { Project } from '$lib/project/model/project.svelte';
import { subtree } from '$lib/project/model/tree';
import { numbersOfTexts, unitsOfText } from './counted.svelte';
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
    .map((element) => ({ element, blocks: project.blocksOf(element) }));
  return findLike(texts, like, project.passageKinds, reached.of);
}

/** The texts of a document as they are counted, with a numbering among those that reach them that may not be made yet. */
function textsWith(project: Project, at: string, reached: Reached) {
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
      reaching: under.has(element) ? [...reaching, { n, of: reached.of }] : reaching,
      units: unitsOfText(project, at, element),
    };
  });
  return { n, texts: all };
}

/** Which number each of some that were typed becomes. */
export function becomes(project: Project, at: string, typed: readonly Typed[], by: Reached | ToBe) {
  const reached = reachedBy(by);
  const { n, texts } = textsWith(project, at, reached);
  return becomingOf(texts, { n, of: reached.of }, typed, project.passageKinds);
}

/** Makes them numbers of a numbering, which is made first where it is still to be; what was typed goes out of the texts. */
export function makeNumbers(
  project: Project,
  at: string,
  typed: readonly Typed[],
  by: Reached | ToBe,
) {
  if (!typed.length) return;
  const all = becomes(project, at, typed, by);
  asOneStep(project, () => {
    const reached = 'draft' in by ? placingMade(project, by.element, by.draft) : by;
    if (!reached) return;
    const made = typed.map((one) => {
      const { element, steps, to } = one;
      const becoming = all.get(one);
      return { element, steps, at: one.at, to, said: becoming?.said ?? null, saidAt: becoming?.at };
    });
    project.placesForTyped(made, reached.of);
  });
}
