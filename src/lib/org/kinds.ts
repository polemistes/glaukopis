/**
 * What the Org form asks of the kinds of paragraph, and the few that it
 * knows by their names.
 *
 * How a paragraph is written follows from what is said of its kind
 * (`project/model/families.ts`), and never from what the kind is called: so a
 * kind of the writer's own is written as the one that it is based on, with its
 * own name on the settings line before it. Named here is what each form that
 * Org has of its own is read as where no kind is said of it; the ordinary kind,
 * the points of a list and a break are as the facts have them.
 */

import {
  baseOf,
  groupingOf,
  isAsWritten,
  isBreak,
  isDraft,
  ordinaryKind,
  pointOf,
  POINT_KINDS,
  type BasedKind,
  type PointSort,
} from '$lib/project/model/families';

/**
 * The ordinary kind of a document: what a paragraph is where nothing else is said of it, and what a kind is based on that a
 * file has no more of than its name.
 */
export const ORDINARY = ordinaryKind();

/** What stands before a point of a list: a bullet, a number, or a box to tick; and the points that every text can have, by that. */
export type PointSign = PointSort;
export const POINTS = POINT_KINDS;
export { isBreak, pointOf };

/** The two kinds of a list of words that are explained: the word, and what is said of it. */
export const HEADWORD = 'headword';
export const GLOSS = 'gloss';

/** Whether a kind stands in a list of words that are explained, as the word or as what is said of it. */
export const isExplaining = (kind: string, own: readonly BasedKind[] = []): boolean =>
  groupingOf(kind, own) === 'glossary';

/** Whether a kind is the word that is explained. */
export const isHeadword = (kind: string, own: readonly BasedKind[] = []): boolean =>
  baseOf(kind, own) === HEADWORD;

/** The kind that a line of hyphens is read as. */
export const BREAK = 'break';

/** The blocks that Org has of its own for paragraphs, each with the kind that they are of where none is said. */
export const ORG_BLOCKS = {
  VERSE: 'line',
  QUOTE: 'quote',
  SRC: 'code',
  COMMENT: 'draft',
} as const;

export type OrgBlock = keyof typeof ORG_BLOCKS;

/** Which of them paragraphs of a kind are written in; nothing of a kind that is written as a block by its id. */
export function orgBlockOf(kind: string, own: readonly BasedKind[] = []): OrgBlock | null {
  if (isDraft(kind, own)) return 'COMMENT';
  if (isAsWritten(kind, own)) return 'SRC';
  const grouping = groupingOf(kind, own);
  return grouping === 'lines' ? 'VERSE' : grouping === 'quote' ? 'QUOTE' : null;
}
