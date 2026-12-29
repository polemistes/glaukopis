/**
 * What is asked of a kind of paragraph or of words. A kind is its name and what the document says of it: there is no list of
 * kinds in the program, and whoever asks something of a kind asks it here, with the kinds of the document that the text is of
 * (`document-kinds.ts`), and never by its name.
 *
 * What a text is belongs to no document, and every text can have it: a point of a list (`pointOf`), and a caption with what
 * that begins with (`captionSide`, `CAPTION_NUMBER`). A kind can be based on one of these, and is then such a one with a name
 * and a look of its own. One kind of a document is the ordinary one (`ordinaryKind`): what a paragraph is where nothing else is
 * said, and what one is taken as whose kind the document does not have (`kindHere`). It keeps what it was called.
 *
 * A document says of a kind whether it is printed and whether it is kept as written. A kind that is based on another has what
 * that one says until it says otherwise, and one that is based on nothing has nothing from any other. Whether a kind is counted
 * no kind says: a numbering says that of each (`numberings.ts`). How its paragraphs stand together no kind says either.
 *
 * Read by the readers of texts, the search in its thread of its own and the editor alike. The core has the same rules in
 * `crates/document/src/kinds.rs`.
 */

import type { KindFamily } from '$lib/api/documents';

/**
 * What a paragraph is where nothing else is said: the first of a new text, the one that Enter makes of an empty paragraph
 * of another kind, and one of a kind that the document does not have. Whoever needs one asks which it is, and nothing else is
 * special about it.
 */
export const ordinaryKind = (): string => 'text';

/** As much of a kind in the list of a document as is asked for here: what it is based on, and what is said of it itself. */
export interface BasedKind {
  id: string;
  /** The id of the kind it is based on; nothing where it is based on none, and has nothing from any other. */
  basedOn?: string | null;
  /** Whether it is of words alone, and no paragraph is of it. */
  family?: KindFamily;
  /** Whether it is part of the text that is printed. It is where nobody says it. */
  printed?: boolean;
  /**
   * Whether it is kept as written: every space and sign of it stays as it is typed, and nothing that is typed or pasted in
   * it is made into anything else. It is not so where nobody says it.
   */
  asWritten?: boolean;
  /** Whether a paragraph of it that has no words prints a sign, as a break does: its look says so (`document-kinds.ts`). */
  hasSign?: boolean;
}

// ---- what every text can have ----

/** The kinds of what is said of something beside it: after an image or an equation, and before a table. */
export const CAPTION = 'caption';
export const TABLE_CAPTION = 'table-caption';
/** The two. What these begin with the document says for images, tables and equations (`document/captions.ts`), and of no kind. */
export const CAPTION_KINDS: readonly string[] = [CAPTION, TABLE_CAPTION];
/** The kind of words that a caption begins with from the start: *Figure 1.* */
export const CAPTION_NUMBER = 'caption-number';

/** What stands before a point of a list: a sign, as a bullet, its number, or a box to tick. */
export type PointSort = 'sign' | 'number' | 'tick';

/** The kinds of the points of lists, by what stands before them. */
export const POINT_KINDS: Readonly<Record<PointSort, string>> = {
  sign: 'item',
  number: 'numbered',
  tick: 'todo',
};
const POINT_SORTS = Object.keys(POINT_KINDS) as PointSort[];

/** What every text can have whatever kinds its document has, beside an ordinary paragraph: the points, then the captions and what these begin with. */
export const OF_ANY_TEXT: readonly string[] = [
  ...Object.values(POINT_KINDS),
  ...CAPTION_KINDS,
  CAPTION_NUMBER,
];

// ---- what is asked of a kind ----

const kindIn = (id: string, own: readonly BasedKind[]) => own.find((kind) => kind.id === id);

/** Whether a document has a kind, `own` being its list: one of that, or what every text can have. */
export const isThere = (id: string, own: readonly BasedKind[] = []): boolean =>
  id === ordinaryKind() || OF_ANY_TEXT.includes(id) || !!kindIn(id, own);

/** As which kind a paragraph of a kind is taken: that one, or the ordinary one where the document does not have it. */
export const kindHere = (id: string, own: readonly BasedKind[] = []): string =>
  isThere(id, own) ? id : ordinaryKind();

/** The ids from a kind through what each is based on, the nearest first. One that comes back to itself ends there. */
export function wayOf(id: string, own: readonly BasedKind[] = []): string[] {
  const way: string[] = [];
  for (let at: string | undefined = kindHere(id, own); at && !way.includes(at);) {
    way.push(at);
    const based: string | undefined = kindIn(at, own)?.basedOn?.trim();
    at = based ? kindHere(based, own) : undefined;
  }
  return way;
}

/** What the nearest on the way of a kind says that says something of it; nothing where none does. */
function said<K extends 'printed' | 'asWritten'>(
  what: K,
  id: string,
  own: readonly BasedKind[],
): BasedKind[K] {
  for (const at of wayOf(id, own)) {
    const is = kindIn(at, own)?.[what];
    if (is !== undefined) return is;
  }
  return undefined;
}

/** Whether a kind is kept as written: no space or sign of it is changed, and nothing typed or pasted in it is made into anything else. */
export const isAsWritten = (id: string, own: readonly BasedKind[] = []): boolean =>
  said('asWritten', id, own) ?? false;

/** Whether a paragraph of a kind is a note to oneself, which is for the writer alone: printed nowhere, and counted in nothing. */
export const isDraft = (id: string, own: readonly BasedKind[] = []): boolean =>
  said('printed', id, own) === false;

/** Whether a paragraph of a kind prints something where it has no words, and so is not empty. */
export const hasSign = (id: string, own: readonly BasedKind[] = []): boolean =>
  !!kindIn(kindHere(id, own), own)?.hasSign;

/** Whether a kind is of words alone, and no paragraph is of it. */
export const isOfWords = (id: string, own: readonly BasedKind[] = []): boolean =>
  id === CAPTION_NUMBER || kindIn(id, own)?.family === 'words';

/** Which point of a list a paragraph of a kind is, by what the kind is or is based on; nothing of one that is none. */
export function pointOf(id: string, own: readonly BasedKind[] = []): PointSort | null {
  const way = wayOf(id, own);
  return POINT_SORTS.find((sort) => way.includes(POINT_KINDS[sort])) ?? null;
}

/** Which side of a thing a caption of a kind stands at; nothing of a kind that is none. */
export function captionSide(
  id: string,
  own: readonly BasedKind[] = [],
): 'after' | 'before' | null {
  const way = wayOf(id, own);
  return way.includes(TABLE_CAPTION) ? 'before' : way.includes(CAPTION) ? 'after' : null;
}
