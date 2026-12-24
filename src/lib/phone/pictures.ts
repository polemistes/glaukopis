/**
 * A document of pictures on the phone (`docs/plans/the-inbox-on-the-phone.md`,
 * part B, item 4): one in which every text holds one picture and nothing
 * else, the text of its top possibly empty. What the phone collects is made
 * so: a photograph alone is the top's own text, several are a part each. On
 * the phone such a document shows its pictures in a grid, one can be
 * deleted, and more added at the end, each a part of its own; where the one
 * picture was the top's own, it moves into a part first, so that all are
 * alike, as the owner asked. Pure but for the project it is given, for the
 * tests.
 */

import * as Y from 'yjs';
import type { Project } from '$lib/project/model/project.svelte';
import { bodyFacts } from '$lib/project/model/text';
import type { Block, FigureBlock } from '$lib/api/text';
import { writeBody } from '$lib/project/model/blocks';
import { PROJECT } from '$lib/project/model/types';

/** A picture of a document, and the element whose text it is. */
export interface DocumentPicture {
  element: string;
  figure: FigureBlock;
}

/** Whether a block is a paragraph with nothing in it: neither words nor what is no word, as a citation or a field. */
const isBlank = (b: Block): boolean => b.kind === 'paragraph' && bodyFacts([b]).empty;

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

/**
 * The pictures of a document of pictures, in the order of its tree, the
 * top's first; none where it is not one: where a text holds anything but
 * one picture, but the top's, which may be empty, or where it holds no
 * picture at all.
 */
export function picturesIn(p: Project): DocumentPicture[] | null {
  const tree = p.tree();
  const out: DocumentPicture[] = [];
  const visit = (id: string): boolean => {
    const blocks = p.blocksOf(id);
    const figure = onlyPicture(blocks);
    if (figure) out.push({ element: id, figure });
    else if (!(id === PROJECT && holdsNothing(blocks))) return false;
    return (tree.children.get(id) ?? []).every(visit);
  };
  return visit(PROJECT) && out.length ? out : null;
}

/** What is said of the top that goes with its picture into a part: when it was made and what is known of it. */
const WITH_THE_PICTURE = ['made', 'about'];

/**
 * Where the top holds the one picture of the document, it moves into a part
 * of its own, first under the top, named as the top, with when it was made
 * and what is known of it; the top's text is left empty. Gives whether it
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
function emptied(fragment: Y.XmlFragment) {
  fragment.delete(0, fragment.length);
  fragment.insert(0, [new Y.XmlElement('paragraph')]);
}

/**
 * Deletes a picture of a document: a part with all it holds, or the top's
 * own text, which is left empty. Gives how many pictures are left.
 */
export function deletePicture(p: Project, element: string): number {
  p.transact(() => {
    if (element === PROJECT) {
      const top = p.yNodes.get(PROJECT);
      if (top instanceof Y.Map) emptied(top.get('body') as Y.XmlFragment);
    } else p.remove([element]);
  });
  return picturesIn(p)?.length ?? 0;
}
