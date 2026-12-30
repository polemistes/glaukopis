/**
 * The first letters written where there is no text yet: the element that they
 * are put in, or that is made of them, and the name that it gets when it is left.
 */

import type { MapBox, PageMap } from '$lib/api/pages';
import { newForBox } from '$lib/document/boxes';
import { writeBody } from '$lib/project/model/blocks';
import type { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import { sameOnMany } from '../boxes/same';
import { giveToBox } from '../through/dropping';

/** The element whose text the first letters in a box go in: the one that it contains, or where the text of the document runs the document itself; nothing where one is to be made. */
function textOf(project: Project, at: string, box: MapBox): string | null {
  const there = box.carries === 'text' ? at : box.carries === 'element' ? box.said : undefined;
  return there && project.fragment(there, 'body') ? there : null;
}
/** Whether an element is made for the first letters in a box, which goes where new texts do. */
export const isMadeFor = (project: Project, at: string, box: MapBox): boolean =>
  !textOf(project, at, box);

/**
 * The first letters written in a box of the document `at` that has no text, as part of a change, or
 * none, where something else is to be put there:
 * they are put in the element that it contains, or where the text of the document
 * runs in the document itself. Where it contains nothing an element is made of them, where new
 * texts go (`under`, asked only then), which it contains from then on, the same on each page where it is on many. Gives the element; nothing where
 * there is a text already.
 */
export function writtenInBox(
  project: Project,
  at: string,
  map: PageMap,
  box: MapBox,
  first: string,
  under: () => string,
): string | null {
  const blocks = [paragraph(first ? [{ kind: 'text', text: first, marks: {} }] : [])];
  const there = textOf(project, at, box);
  const body = there && project.fragment(there, 'body');
  if (there && body) {
    if (!project.node(there)?.empty) return null;
    project.transact(() => {
      body.delete(0, body.length);
      writeBody(body, blocks);
    });
    return there;
  }
  const element = newForBox(project, at, { blocks }, under());
  // A first letter has room in any box: where that is on many pages it is the same on each.
  giveToBox(
    project,
    at,
    map,
    box,
    element,
    map.own ? {} : sameOnMany(project, at, box, map.design),
  );
  return element;
}

/** So many of its first words an element is named by. */
const WORDS = 5;

/** Names an element that has no name by its first words, without the sign that they end with; it is an ordinary name from then on. */
export function nameByWords(project: Project, element: string) {
  const node = project.node(element);
  if (!node || node.title) return;
  for (const block of project.blocksOf(element)) {
    if (block.kind !== 'paragraph') continue;
    const words = block.content
      .flatMap((one) => (one.kind === 'text' ? [one.text] : one.kind === 'break' ? [' '] : []))
      .join('');
    const short = words
      .trim()
      .split(/\s+/)
      .slice(0, WORDS)
      .join(' ')
      .replace(/[.,;:!?–—-]+$/, '');
    if (!short) continue;
    project.setTitle(element, short);
    return;
  }
}
