/**
 * A document whose top holds one picture and nothing else, as one picture
 * taken in alone is made: what it is told by, and its picture moved into a
 * part of its own before another is added.
 */

import * as Y from 'yjs';
import type { Block, FigureBlock } from '$lib/api/text';
import { kindsOfAllTypes } from '$lib/document/kinds-of-types';
import { writeBody } from '$lib/project/model/blocks';
import type { Project } from '$lib/project/model/project.svelte';
import { bodyFacts } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';

/** Whether a block is a paragraph with nothing in it: neither words nor what is no word, as a citation or a field. */
const isBlank = (b: Block): boolean =>
  b.kind === 'paragraph' && bodyFacts([b], kindsOfAllTypes()).empty;

/** The one picture a text holds, where it holds one and nothing else. */
export function onlyPicture(blocks: readonly Block[]): FigureBlock | null {
  const held = blocks.filter((b) => !isBlank(b));
  const [one] = held;
  return held.length === 1 && one.kind === 'figure' && one.file ? one : null;
}

/** Whether a text holds nothing: no block, or paragraphs without words. */
export function holdsNothing(blocks: readonly Block[]): boolean {
  return blocks.every(isBlank);
}

/** What is said of the top that goes with its picture into a part: when it was made, where it came from and what is known of it. */
const WITH_THE_PICTURE = ['made', 'about', 'sources'];

/**
 * Where the top holds the one picture of the document, it moves into a part
 * of its own, first under the top, named as the top, with when it was made,
 * where it came from and what is known of it; the top's text is left empty. Gives whether it
 * moved. To be done before a picture is added.
 */
export function topIntoPart(p: Project): boolean {
  const tree = p.tree();
  if ((tree.children.get(PROJECT) ?? []).length) return false;
  const blocks = p.blocksOf(PROJECT);
  if (!onlyPicture(blocks)) return false;
  let moved = false;
  p.transact(() => {
    const id = p.addChild(PROJECT, { title: p.name, index: 0 });
    const part = id ? p.yNodes.get(id) : undefined;
    const top = p.yNodes.get(PROJECT);
    if (!id || !(part instanceof Y.Map) || !(top instanceof Y.Map)) return;
    for (const key of WITH_THE_PICTURE) {
      const value = top.get(key);
      if (value !== undefined) part.set(key, structuredClone(value));
    }
    writeBody(part.get('body') as Y.XmlFragment, blocks);
    emptied(top.get('body') as Y.XmlFragment);
    moved = true;
  });
  return moved;
}

/** A text made one empty paragraph. */
export function emptied(fragment: Y.XmlFragment) {
  fragment.delete(0, fragment.length);
  fragment.insert(0, [new Y.XmlElement('paragraph')]);
}
