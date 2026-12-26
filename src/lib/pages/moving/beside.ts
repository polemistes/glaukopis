/**
 * The text beside an image, a table or an equation in the element that it was written in: the
 * paragraph before it and the one after it, on whose pages it can stand, and which of the two a page
 * has. Plain functions, tested on their own.
 */

import * as Y from 'yjs';
import type { PageMap, Spot } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import type { Project } from '$lib/project/model/project.svelte';
import { sameWay, shared, texts } from '$lib/project/model/spots';

/** Where a figure stands in the element it was written in, by its id. */
export function stepsOf(project: Project, element: string, id: string): Spot['steps'] | null {
  const body = project.fragment(element, 'body');
  for (const { node, steps, text } of body ? texts(shared, body) : [])
    if (!text && node instanceof Y.XmlElement && node.getAttribute('id') === id) return steps;
  return null;
}

const isText = (block: Block) => block.kind === 'paragraph' && block.content.length > 0;

/**
 * The nearest paragraph of the same text before something in it, and the nearest after it: not its captions, which go
 * along with it, nor those of the row or the table that it stands in.
 */
export function textBeside(
  project: Project,
  element: string,
  steps: Spot['steps'],
): { before: number | null; after: number | null } {
  const [step] = steps;
  const at = typeof step === 'object' && 'block' in step ? step.block : null;
  if (at === null) return { before: null, after: null };
  const captions = project.captionsAt(element, steps.slice(0, 1));
  const blocks = project.blocksOf(element);
  const is = (_: unknown, i: number) =>
    isText(blocks[i]) && !captions.some((caption) => sameWay(caption, [{ block: i }]));
  const all = blocks.flatMap((block, i) => (is(block, i) ? [i] : []));
  return { before: all.findLast((i) => i < at) ?? null, after: all.find((i) => i > at) ?? null };
}

/**
 * Of which of the two a page is, for something in a text that is carried there: of the text after it
 * where the first letter of that is on the page, or of the text before it; the one it goes with
 * already where the page is of both. Nothing where it is of neither.
 */
export function sideOn(
  project: Project,
  map: PageMap,
  element: string,
  steps: Spot['steps'],
  now: 'before' | 'after',
): 'before' | 'after' | null {
  const beside = textBeside(project, element, steps);
  const isOn = (block: number | null, first: boolean) =>
    block !== null &&
    map.boxes.some((box) =>
      box.things.some(
        ({ place, lines }) =>
          place.element === element &&
          sameWay(place.steps, [{ block }]) &&
          (!first || !!lines?.some((line) => line.words.some(([, , from]) => from === 0))),
      ),
    );
  const sides = { before: isOn(beside.before, false), after: isOn(beside.after, true) };
  if (sides[now]) return now;
  return sides.after ? 'after' : sides.before ? 'before' : null;
}
