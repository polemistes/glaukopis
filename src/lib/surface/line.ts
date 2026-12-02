/**
 * What a line shows of a snippet or a stack, wherever it stands as a line:
 * in a stack on a surface (`SurfaceStack.svelte`), and in the list at the
 * left (`home/SnippetsThingRow.svelte`). A stack its name and how many it
 * holds; anything else its small picture where it has one, and its name or
 * its first words, or the name of the first file it holds.
 */

import { beginsOf, firstFileName, pictureOf } from '$lib/notebook/model/pieces';
import { piecesOf } from '$lib/notebook/model/pieces';
import type { Piece } from '$lib/notebook/model/types';
import type { Project } from '$lib/project/model/project.svelte';
import { countUnder } from './layout';

export interface LineShown {
  /** It is a stack: it has elements under it. */
  stack: boolean;
  /** How many a stack holds, at every depth. */
  count: number;
  picture: { hash: string; extension: string } | null;
  /** Its name, or its first words; empty where it has neither. */
  words: string;
}

/** What a line shows of a stack: its name and how many it holds. */
export function stackLine(name: string, count: number): LineShown {
  return { stack: true, count, picture: null, words: name };
}

/** What a line shows of a card, from its name and what it holds as pieces. */
export function cardLine(name: string, pieces: Piece[]): LineShown {
  return {
    stack: false,
    count: 0,
    picture: pictureOf(pieces),
    words: name || beginsOf(pieces) || firstFileName(pieces),
  };
}

/** What a line shows of an element of a project. */
export function lineOf(project: Project, id: string): LineShown {
  const title = project.node(id)?.title ?? '';
  const under = project.tree().children.get(id) ?? [];
  if (under.length)
    return stackLine(
      title,
      countUnder((x) => project.tree().children.get(x) ?? [], id),
    );
  return cardLine(title, piecesOf(project.fragment(id, 'body')));
}
