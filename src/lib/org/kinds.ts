/**
 * What the Org form asks of the kinds of paragraph, and which kinds the forms
 * that Org has of its own are read as.
 *
 * A kind is its name and what is said of it, and a paragraph of any kind is
 * written in the same way, as a block by the name of the kind. What is asked of
 * a kind (`project/model/families.ts`) is whether it is what a text is, the
 * ordinary paragraph, a point of a list or a break, and whether it is kept as
 * written; never what it is called.
 *
 * Kinds are named here for the reader alone. Org has blocks of its own for
 * verse, a quotation, source code, an example, a comment and what is centred,
 * and a list of words that are described. The writer asks for none of them, but
 * all of them can stand in a file that someone wrote by hand or with another
 * program. Which kind each is read as lies with this reader, as with those of
 * files of other kinds.
 */

import {
  isAsWritten,
  isBreak,
  ordinaryKind,
  pointOf,
  POINT_KINDS,
} from '$lib/project/model/families';

/**
 * The ordinary kind of a document: what a paragraph is where nothing else is said of it, and what a kind is based on that a
 * file has no more of than its name.
 */
export const ORDINARY = ordinaryKind();

/** The points of a list that every text can have, by what stands before each: a bullet, a number, or a box to tick. */
export const POINTS = POINT_KINDS;
export { isAsWritten, isBreak, pointOf };

/** The kind that a line of hyphens is read as. */
export const BREAK = 'break';

/** What Org's list of words that are described is read as: the word, and what is said of it. */
export const HEADWORD = 'headword';
export const GLOSS = 'gloss';

/** What is read as code: Org's blocks of source code and of examples, and its lines of fixed width. */
export const CODE = 'code';
/** What is read as a draft note: Org's comments, and what Org has that has no place in a document. */
export const DRAFT = 'draft';

/** The blocks that Org has of its own for paragraphs, by their names in small letters, each with the kind that it is read as. */
export const ORG_BLOCKS: ReadonlyMap<string, string> = new Map([
  ['verse', 'line'],
  ['quote', 'quote'],
  ['src', CODE],
  ['example', CODE],
  ['comment', DRAFT],
  ['center', ORDINARY],
]);
