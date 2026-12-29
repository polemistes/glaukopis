/**
 * What the kinds of paragraph and of words are, as far as the shape of a
 * text needs to know, without the words of the interface: how the document
 * groups paragraphs of a kind that stand together, whether a kind may also
 * stand on words, and what is on no page. Whether a kind is counted no kind
 * says: a numbering says that of each (`numberings.ts`). A list of kinds says
 * some of this of its kinds itself (`BasedKind`): that is asked first, and the
 * catalogue here for what nobody there says (`factsOf`). Whoever asks
 * something of a kind asks it here and not by its name, so that a kind is what
 * is said of it. Read by the readers of texts, the search in its thread of its
 * own and the editor alike; the editor's catalogue (`editor/base/kinds.ts`)
 * adds the words.
 *
 * A kind is a label and nothing more: no kind follows another, joins what
 * is before it, or belongs anywhere by rule. The grouping is the
 * document's business, which the writer never sees or steers.
 *
 * The points of lists and the captions are no kinds of a document, but belong to what a text is, and are asked for by
 * what they are (`pointOf`, `captionSide`). Which kind a paragraph is where nothing is said is asked too (`ordinaryKind`).
 */

/**
 * How the document sets paragraphs of a kind that stand together: lines of
 * verse as a line block, quoted paragraphs as a block quote, items as a
 * list, lines of code as a code block, headwords and glosses as a
 * description list; each a paragraph of its own where nothing groups them.
 */
export type Grouping = 'lines' | 'quote' | 'list' | 'code' | 'glossary' | 'none';
const GROUPINGS: readonly string[] = ['lines', 'quote', 'list', 'code', 'glossary', 'none'];
const isGrouping = (word: string | undefined): word is Grouping =>
  word !== undefined && GROUPINGS.includes(word);

export interface KindFacts {
  /** `words` for a kind of words only; otherwise how the document groups paragraphs of it. */
  grouping: Grouping | 'words';
  /** Whether the kind may also stand on a run of words, as a speaker and a direction may. */
  words?: boolean;
  /** Whether it is no part of the text that is printed. */
  unprinted?: boolean;
  /**
   * Whether it is kept as written: every space and sign of it stays as it is typed, and nothing that is typed or pasted in
   * it is made into anything else.
   */
  asWritten?: boolean;
}

const f = (grouping: Grouping | 'words', words = false): KindFacts =>
  words ? { grouping, words } : { grouping };

/** The kinds of the catalogue, by id, in the order the tools list them. The ids are stored in projects and must not change. */
export const KIND_FACTS: Record<string, KindFacts> = {
  text: f('none'),
  quote: f('quote'),
  epigraph: f('none'),
  attribution: f('none'),
  line: f('lines'),
  speaker: f('none', true),
  direction: f('none', true),
  scene: f('none'),
  action: f('none'),
  character: f('none'),
  dialogue: f('none'),
  parenthetical: f('none'),
  transition: f('none'),
  headword: f('glossary'),
  gloss: f('glossary'),
  item: f('list'),
  numbered: f('list'),
  todo: f('list'),
  caption: f('none'),
  'table-caption': f('none'),
  code: { ...f('code'), asWritten: true },
  break: f('none'),
  draft: { ...f('none'), unprinted: true },
  foreign: f('words'),
  title: f('words'),
  term: f('words'),
  mention: f('words'),
  'caption-number': f('words'),
  highlight: f('words'),
};

/** The ids of the kinds of paragraph of the catalogue, in its order. */
export const PARAGRAPH_KINDS: readonly string[] = Object.keys(KIND_FACTS).filter(
  (id) => KIND_FACTS[id].grouping !== 'words',
);

/** The ids of the kinds that may stand on words, in the catalogue's order: the kinds of words, then speaker and direction. */
export const WORD_KINDS: readonly string[] = [
  ...Object.keys(KIND_FACTS).filter((id) => KIND_FACTS[id].grouping === 'words'),
  ...Object.keys(KIND_FACTS).filter((id) => KIND_FACTS[id].words),
];

/** The ids kinds had before, and what they are now. */
export const RENAMED: Record<string, string> = { verse: 'line', list: 'item' };

/** A kind's id as it is now, for one read from an old project. */
export const renamed = (id: string): string => RENAMED[id] ?? id;

/**
 * What a paragraph is where nothing else is said: the first of a new text, the one that Enter makes of an empty paragraph
 * of another kind, and one of a kind that is not known. Whoever needs one asks which it is, and nothing else is special about it.
 */
export const ordinaryKind = (): string => 'text';

/** As much of a kind in a list, as one of the writer's own, as the facts need: what it is based on, and what is said of it itself. */
export interface BasedKind {
  id: string;
  /** The id of the kind it is based on; nothing where it is based on none, and has nothing from any other. */
  basedOn?: string | null;
  /** Whether it is part of the text that is printed. */
  printed?: boolean;
  /** Whether it is kept as written (`KindFacts`). */
  asWritten?: boolean;
  /** How the document groups paragraphs of it, by one of the words of `Grouping`: any other word is as if nothing was said. */
  group?: string;
}

/**
 * The kinds from a kind through what each is based on: those of the list, the nearest first, and the first that the
 * catalogue knows, or the ordinary one where it knows none of them. One that neither knows is as the ordinary kind.
 */
function restsOn(id: string, own: readonly BasedKind[]): { kinds: BasedKind[]; base: string } {
  const seen = new Set<string>();
  const kinds: BasedKind[] = [];
  let base: string | null = null;
  let at = renamed(id);
  while (seen.size < 8 && !seen.has(at)) {
    seen.add(at);
    const known = !!KIND_FACTS[at];
    if (known) base ??= at;
    const kind = own.find((k) => k.id === at);
    if (kind) {
      kinds.push(kind);
      const based = kind.basedOn?.trim();
      if (!based) break;
      at = renamed(based);
    } else {
      // The catalogue has all that there is to say of one that only it knows.
      if (known) break;
      at = ordinaryKind();
    }
  }
  return { kinds, base: base ?? ordinaryKind() };
}

/** The kind of the catalogue a kind is, or is based on through those of the list; the ordinary one for one based on nothing known. */
export const baseOf = (id: string, own: readonly BasedKind[] = []): string => restsOn(id, own).base;

/** Whether a kind is kept as written: no space or sign of it is changed, and nothing typed or pasted in it is made into anything else. */
export const isAsWritten = (kind: string, own: readonly BasedKind[] = []): boolean =>
  !!factsOf(kind, own).asWritten;

/** Whether a paragraph of a kind is a draft note, which is for the writer alone: printed nowhere, and counted in nothing. */
export const isDraft = (kind: string, own: readonly BasedKind[] = []): boolean =>
  !!factsOf(kind, own).unprinted;

/** Whether a paragraph of a kind is a break, which has no words and prints its sign. */
export const isBreak = (kind: string, own: readonly BasedKind[] = []): boolean =>
  baseOf(kind, own) === 'break';

/** The kinds of what is said of something beside it: after an image or an equation, and before a table. */
export const CAPTION = 'caption';
export const TABLE_CAPTION = 'table-caption';
/** The two. What these begin with the document says for images, tables and equations (`document/captions.ts`), and of no kind. */
export const CAPTION_KINDS: readonly string[] = [CAPTION, TABLE_CAPTION];
/** The kind of words that a caption begins with from the start: *Figure 1.* */
export const CAPTION_NUMBER = 'caption-number';

/** What stands before a point of a list: a sign, as a bullet, its number, or a box to tick. */
export type PointSort = 'sign' | 'number' | 'tick';

/** The kinds of the points of lists, by what stands before them: no kinds of a document, but what every text can have, as a caption is. */
export const POINT_KINDS: Readonly<Record<PointSort, string>> = {
  sign: 'item',
  number: 'numbered',
  tick: 'todo',
};
const POINT_SORTS = Object.keys(POINT_KINDS) as PointSort[];

/** Which point of a list a paragraph of a kind is, by what the kind is or is based on; nothing of one that is none. */
export function pointOf(kind: string, own: readonly BasedKind[] = []): PointSort | null {
  const base = baseOf(kind, own);
  return POINT_SORTS.find((sort) => POINT_KINDS[sort] === base) ?? null;
}

/** Which side of a thing a caption of a kind stands at; nothing of a kind that is none. */
export function captionSide(
  kind: string,
  own: readonly BasedKind[] = [],
): 'after' | 'before' | null {
  const base = baseOf(kind, own);
  return base === CAPTION ? 'after' : base === TABLE_CAPTION ? 'before' : null;
}

/**
 * The facts of a kind, by a list of kinds and then the catalogue, as `facts` has it in `crates/document/src/kinds.rs`. From
 * the kind through what each is based on in the list, the first that says a thing gives it. What none of them says is as
 * the catalogue has it of the first on that way that it knows, or of the ordinary kind where it knows none. What neither the
 * list nor the catalogue knows is as the ordinary kind.
 */
export function factsOf(id: string, own: readonly BasedKind[] = []): KindFacts {
  const { kinds, base } = restsOn(id, own);
  const facts = KIND_FACTS[base];
  const said = <K extends 'printed' | 'asWritten'>(what: K): BasedKind[K] =>
    kinds.find((kind) => kind[what] !== undefined)?.[what];
  const printed = said('printed');
  const asWritten = said('asWritten');
  const grouping = kinds.map(({ group }) => group).find(isGrouping);
  if (printed === undefined && asWritten === undefined && grouping === undefined) return facts;
  return {
    ...facts,
    grouping: grouping ?? facts.grouping,
    unprinted: printed === undefined ? facts.unprinted : !printed,
    asWritten: asWritten ?? facts.asWritten,
  };
}

/** How the document groups paragraphs of a kind; `words` for a kind of words only. */
export function groupingOf(id: string, own: readonly BasedKind[] = []): Grouping | 'words' {
  return factsOf(id, own).grouping;
}
