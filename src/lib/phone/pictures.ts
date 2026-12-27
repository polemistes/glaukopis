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
import type { FigureBlock } from '$lib/api/text';
import { PROJECT } from '$lib/project/model/types';
import { emptied, holdsNothing, onlyPicture } from '$lib/notebook/one-picture';

/** A picture of a document, and the element whose text it is. */
export interface DocumentPicture {
  element: string;
  figure: FigureBlock;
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
