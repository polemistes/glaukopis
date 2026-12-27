/**
 * Whether an element is printed, and where: asked here alone, by all in the window that shows elements, counts them or
 * hands them over (`document.ts`), so that all say the same.
 *
 * **The one rule.** What is nearest to the element holds. *Not printed* (`NodeRecord.excluded`) is what the writer has
 * said of it, and of what is under it. Else what a box shows is printed there, and is out of the main text by that alone,
 * whatever it stands in: a chapter, *Boxes*, or something that is not printed. Else it is as what it stands in. What stands
 * in *Boxes*, which is no text itself, is printed where a box shows it, and only there. A box that goes with something that is
 * not printed is on no page meanwhile, and nor is what it shows (`InBox.gone`).
 *
 * What a box shows is a text like any other: it is counted, has its place in the contents where its name is printed, and
 * can be referred to. What is the same on each of many pages, as a header, is no part of the text of the book.
 */

import type { InBoxes } from './changing/in-boxes';
import type { Project } from './project.svelte';
import type { NodeRecord } from './types';

/**
 * Where an element stands: in the main `text`; in a text of its own that a `box` shows, or that is the same on many
 * pages, as a header is (`again`); it is *Boxes* itself (`boxes`); or it is printed nowhere (`out`).
 */
export type Standing = 'text' | 'box' | 'again' | 'boxes' | 'out';

type Facts = Pick<NodeRecord, 'excluded' | 'boxes'>;

/** Whether the writer has said of an element that it is not printed. That is said of *Boxes* for others that read the project, and not by the writer. */
export const isLeftOut = (node: Facts | undefined): boolean =>
  !!node && node.excluded && !node.boxes;

/** Whether an element keeps what is under it out of the main text, being *Not printed* or *Boxes*. */
export const isWithoutText = (node: Facts | undefined): boolean =>
  !!node && (node.excluded || node.boxes);

/** Where an element stands that is in something which stands so, with what boxes show on those pages. */
export function standsIn(
  over: Standing,
  id: string,
  node: Facts | undefined,
  boxes: InBoxes,
): Standing {
  if (isLeftOut(node)) return 'out';
  if (node?.boxes) return 'boxes';
  const box = boxes.get(id);
  if (box) return box.gone ? 'out' : box.again ? 'again' : 'box';
  return over === 'boxes' ? 'out' : over;
}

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

/** Whether what stands so is a part of the text of the book, which is counted and listed: a header is none. */
export const isOfText = (is: Standing): boolean => is === 'text' || is === 'box';
