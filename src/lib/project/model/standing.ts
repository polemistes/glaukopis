/**
 * Whether an element is printed, and where: asked here alone, by all in the window that shows elements, counts them or
 * hands them over (`document.ts`), so that all say the same.
 *
 * **The one rule.** What is *Not printed* (`NodeRecord.excluded`) is nowhere, with all that is under it, and a box that
 * shows something of it shows nothing meanwhile. Else what a box shows is printed there, and is out of the main text by
 * that alone, whatever it stands in: a chapter, or something that is *Only in boxes* (`NodeRecord.onlyInBoxes`). What is
 * that, and all under it, is in no running text: each is printed where a box shows it, and nowhere else. Else an element is
 * as what it stands in. A box that goes with something that is not printed is on no page meanwhile, and nor is what it
 * shows (`InBox.gone`).
 *
 * What a box shows is a text like any other: it is counted, has its place in the contents where its name is printed, and
 * can be referred to. What is the same on each of many pages, as a header, is no part of the text of the book.
 */

import type { InBoxes } from './changing/in-boxes';
import type { Project } from './project.svelte';
import type { NodeRecord } from './types';

/**
 * Where an element stands: in the main `text`; in a text of its own that a `box` shows, or that is the same on many
 * pages, as a header is (`again`); only in boxes, and no box shows it on a page now (`boxes`); or *Not printed*, as itself
 * or by what it stands in (`out`).
 */
export type Standing = 'text' | 'box' | 'again' | 'boxes' | 'out';

type Facts = Pick<NodeRecord, 'excluded' | 'onlyInBoxes'>;

/** Whether the writer has said of an element that it is *Not printed*. */
export const isLeftOut = (node: Facts | undefined): boolean => !!node?.excluded;

/** Whether an element keeps itself and what is under it out of the main text, being *Not printed* or *Only in boxes*. */
export const isWithoutText = (node: Facts | undefined): boolean =>
  !!node && (node.excluded || node.onlyInBoxes);

/** Where an element stands that is in something which stands so, with what boxes show on those pages. */
export function standsIn(
  over: Standing,
  id: string,
  node: Facts | undefined,
  boxes: InBoxes,
): Standing {
  if (over === 'out' || isLeftOut(node)) return 'out';
  const box = boxes.get(id);
  if (box && !box.gone) return box.again ? 'again' : 'box';
  return box || node?.onlyInBoxes ? 'boxes' : over;
}

/** Whether an element under `at` is *Not printed*, as itself or by what it stands in there. */
export const isOut = (project: Project, at: string, id: string): boolean => {
  const way = project.pathTo(id);
  return way.slice(way.indexOf(at) + 1).some((one) => isLeftOut(project.node(one)));
};

/** The same of an element on the pages of `at`, which is typeset. */
export function standingOf(project: Project, at: string, id: string): Standing {
  const way = project.pathTo(id);
  const boxes = project.inBoxes(at);
  let is: Standing = 'text';
  for (const one of way.slice(way.indexOf(at) + 1))
    is = standsIn(is, one, project.node(one), boxes);
  return is;
}

/** The element at the top of the text that one is in: the nearest at or over it that a box shows on the pages of `at`; nothing in the main text. */
export function boxedOver(project: Project, at: string, id: string): string | null {
  const way = project.pathTo(id);
  const boxes = project.inBoxes(at);
  return way.slice(way.indexOf(at) + 1).findLast((one) => boxes.has(one)) ?? null;
}

/** How each element of the document of `at` stands, on the pages that it is of; nothing of one that is not in it. */
export function standings(project: Project, at: string): ReadonlyMap<string, Standing> {
  const { children } = project.tree(at);
  const boxes = project.inBoxes(project.pagesOf(at));
  const out = new Map<string, Standing>([[at, 'text']]);
  const walk = (id: string, over: Standing) => {
    for (const child of children.get(id) ?? []) {
      const is = standsIn(over, child, project.node(child), boxes);
      out.set(child, is);
      walk(child, is);
    }
  };
  walk(at, 'text');
  return out;
}

/** Whether what stands so is printed. */
export const isPrinted = (is: Standing | undefined): boolean =>
  !!is && is !== 'out' && is !== 'boxes';

/**
 * Whether an element that stands so is shown pale where one writes: it is on no page. One that is *Only in boxes* itself and
 * has no words, as the one that a document type has its elements under, has nothing that could be on one.
 */
export const isPale = (is: Standing, node: Facts & Pick<NodeRecord, 'empty'>): boolean =>
  !isPrinted(is) && !(is === 'boxes' && node.onlyInBoxes && node.empty);

/** Whether what stands so is a part of the text of the book, which is counted and listed: a header is none. */
export const isOfText = (is: Standing): boolean => is === 'text' || is === 'box';
