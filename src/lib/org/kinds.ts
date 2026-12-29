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
 * What a document has of kinds is known before any text of it is written or
 * read (`kindsOfElements`), from what the file says of its documents and of the
 * writer's own kinds. The list that comes with the program is asked for
 * whether a kind is there at all, after that of the document (`isKnown`).
 *
 * Kinds are named here for the reader alone. Org has blocks of its own for
 * verse, a quotation, source code, an example, a comment and what is centred,
 * and a list of words that are described. The writer asks for none of them, but
 * all of them can stand in a file that someone wrote by hand or with another
 * program. Which kind each is read as lies with this reader, as with those of
 * files of other kinds.
 */

import { DESIGN } from '$lib/project/model/changing/designs';
import { HELD_TYPE } from '$lib/project/model/changing/held-types';
import { kindsIn } from '$lib/project/model/document-kinds';
import {
  CAPTION_KINDS,
  CAPTION_NUMBER,
  isAsWritten,
  isBreak,
  KIND_FACTS,
  ordinaryKind,
  pointOf,
  POINT_KINDS,
  type BasedKind,
} from '$lib/project/model/families';
import { PROJECT } from '$lib/project/model/types';
import type { OrgElement, OrgProject } from './types';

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

/** What every text can have, whatever kinds its document has: an ordinary paragraph, a point of a list, a caption and what that begins with. */
const OF_ANY_TEXT: ReadonlySet<string> = new Set([
  ORDINARY,
  ...Object.values(POINTS),
  ...CAPTION_KINDS,
  CAPTION_NUMBER,
]);

/** Whether there is a kind of an id where no document says one: what every text can have, and what the list that comes with the program has. */
export const isKnown = (id: string): boolean =>
  OF_ANY_TEXT.has(id) || Object.hasOwn(KIND_FACTS, id);

/** Under which each element of a file stands, both by their places in it: the nearest before it that stands higher; the first, which is the project, under none. */
export function parentsOf(elements: readonly Pick<OrgElement, 'depth'>[]): (number | null)[] {
  const over: number[] = [];
  return elements.map(({ depth }, at) => {
    while (over.length > 1 && elements[over[over.length - 1]].depth >= depth) over.pop();
    const parent = over.at(-1) ?? null;
    over.push(at);
    return parent;
  });
}

/** What an element says of its document, by the keys that a project has it under. */
const saidOf = ({ document, heldType, pages }: OrgElement): ReadonlyMap<string, unknown> =>
  new Map<string, unknown>([
    ['document', document],
    [HELD_TYPE, heldType],
    ...Object.entries(pages?.design ?? {}).map(([path, said]): [string, unknown] => [
      DESIGN + path,
      said,
    ]),
  ]);

/**
 * The kinds of the document that each element of a file is in, by its place among them. They are what the same project has
 * (`project/model/document-kinds.ts`), since the file holds all that this goes by: the type that a document holds, what it
 * says otherwise, and the writer's own kinds. The elements of one document have one list.
 */
export function kindsOfElements({
  elements,
  paragraphKinds,
}: Pick<OrgProject, 'elements' | 'paragraphKinds'>): (at: number) => readonly BasedKind[] {
  // By their places, since a file that was written by hand can call two elements the same.
  const called = (at: number) => (at ? String(at) : PROJECT);
  const parents = parentsOf(elements).map((up) => (up === null ? null : called(up)));
  const parent = new Map(parents.map((up, at) => [called(at), up]));
  const said = new Map(elements.map((element, at) => [called(at), saidOf(element)]));
  const kindsAt = kindsIn(paragraphKinds, { parent }, (id) => said.get(id));
  return (at) => kindsAt(called(at));
}
