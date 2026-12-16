/**
 * What an element is in a document, in a word: the level or the other part it
 * is, as the core has told it (`Numbers.is`), called what the writer calls it
 * (`project/levels.ts`). Nothing here works it out: the core gives every
 * element the level as deep as it stands, or what the writer set it as.
 */

import { levelsAt, type Levels } from '$lib/project/levels';
import type { Project } from '$lib/project/model/project.svelte';

/** A level of a document. */
export interface Division {
  /** Its id, which is never shown and never read as a word. */
  name: string;
  /** What it is called. */
  word: string;
}

/** The levels of the document at `at`, from the outermost in. */
export function divisionsAt(project: Project, at: string): Division[] {
  return levelsAt(project, at).levels.map(({ id, called }) => ({ name: id, word: called }));
}

/** What an element is in a document, in a word: *Chapter*, *Abstract*. */
export interface Is {
  /** The id of the level or the other part. */
  id: string;
  word: string;
  /** Whether the writer set it as that: else it is so by where it stands. */
  said: boolean;
}

/**
 * What an element is in the document of `at`, as the core has told it, called
 * as its design calls it; set by hand where it is what the writer set it as.
 * Nothing of one that is neither a level nor an other part. `levels` are those
 * of the document, where it is asked of many elements.
 */
export function whatIs(
  project: Project,
  at: string,
  id: string,
  told: Readonly<Record<string, string>>,
  levels?: Levels,
): Is | null {
  const is = told[id];
  if (!is) return null;
  const word = (levels ?? levelsAt(project, at)).called(is);
  return { id: is, word, said: project.node(id)?.as === is };
}
