/**
 * What the kinds of paragraph and of words are, as far as the shape of a
 * text needs to know, without the words of the interface: how the document
 * groups paragraphs of a kind that stand together, whether a numbering
 * counts their lines, whether a kind may also stand on words, what makes a
 * passage and what is on no page. Whoever asks something of a kind asks it
 * here and not by its name, so that a kind is what is said of it. Read by
 * the readers of texts, the search in its thread of its own and the editor
 * alike; the editor's catalogue (`editor/base/kinds.ts`) adds the words.
 *
 * A kind is a label and nothing more: no kind follows another, joins what
 * is before it, or belongs anywhere by rule. The grouping is the
 * document's business, which the writer never sees or steers.
 */

/**
 * How the document sets paragraphs of a kind that stand together: lines of
 * verse as a line block, quoted paragraphs as a block quote, items as a
 * list, lines of code as a code block, headwords and glosses as a
 * description list; each a paragraph of its own where nothing groups them.
 */
export type Grouping = 'lines' | 'quote' | 'list' | 'code' | 'glossary' | 'none';

export interface KindFacts {
  /** `words` for a kind of words only; otherwise how the document groups paragraphs of it. */
  grouping: Grouping | 'words';
  /** Whether a numbering counts its lines by default. */
  counted: boolean;
  /** Whether the kind may also stand on a run of words, as a speaker and a direction may. */
  words?: boolean;
  /** Whether paragraphs of it stand among those of another kind, and do not part those under the name of that in the margin. */
  among?: boolean;
  /** Whether paragraphs of it that stand together have no name of their kind in the margin (`isPlain`). */
  plain?: boolean;
  /** Whether it is no part of the text that is printed. */
  unprinted?: boolean;
}

const f = (grouping: Grouping | 'words', counted: boolean, words = false): KindFacts =>
  words ? { grouping, counted, words } : { grouping, counted };

/** The kinds of the catalogue, by id, in the order the tools list them. The ids are stored in projects and must not change. */
export const KIND_FACTS: Record<string, KindFacts> = {
  text: { ...f('none', true), plain: true },
  quote: f('quote', true),
  epigraph: f('none', true),
  attribution: f('none', false),
  line: f('lines', true),
  speaker: { ...f('none', false, true), among: true },
  direction: { ...f('none', false, true), among: true },
  scene: f('none', true),
  action: f('none', true),
  character: f('none', true),
  dialogue: f('none', true),
  parenthetical: f('none', true),
  transition: f('none', true),
  headword: f('glossary', true),
  gloss: f('glossary', true),
  item: f('list', true),
  numbered: f('list', true),
  todo: f('list', true),
  caption: f('none', false),
  'table-caption': f('none', false),
  code: f('code', true),
  break: f('none', false),
  draft: { ...f('none', false), unprinted: true },
  foreign: f('words', false),
  title: f('words', false),
  term: f('words', false),
  mention: f('words', false),
  'caption-number': f('words', false),
  highlight: f('words', false),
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

/** As much of a kind of the writer's own as the facts need: what it is based on. */
export interface BasedKind {
  id: string;
  basedOn?: string | null;
}

/** The kind of the catalogue a kind is, or is based on through the writer's own; text for one based on nothing known. */
export function baseOf(id: string, own: readonly BasedKind[] = []): string {
  const seen = new Set<string>();
  let at = renamed(id);
  for (let depth = 0; depth < 8 && !seen.has(at); depth++) {
    seen.add(at);
    if (KIND_FACTS[at]) return at;
    const kind = own.find((k) => k.id === at);
    if (!kind?.basedOn) break;
    at = renamed(kind.basedOn);
  }
  return 'text';
}

/** Whether a paragraph of a kind is a draft note, which is for the writer alone: printed nowhere, and counted in nothing. */
export const isDraft = (kind: string, own: readonly BasedKind[] = []): boolean =>
  !!factsOf(kind, own).unprinted;

/**
 * Whether paragraphs of a kind that stand together are no passage of themselves. This a kind of the writer's own does not have
 * from the one it is based on: what is given a kind of its own is told by that from the text around it.
 */
export const isPlain = (kind: string): boolean => !!KIND_FACTS[renamed(kind)]?.plain;

/** The kinds of what is said of something beside it: after an image or an equation, and before a table. */
export const CAPTION = 'caption';
export const TABLE_CAPTION = 'table-caption';
/** The two. What these begin with the document says for images, tables and equations (`document/captions.ts`), and of no kind. */
export const CAPTION_KINDS: readonly string[] = [CAPTION, TABLE_CAPTION];
/** The kind of words that a caption begins with from the start: *Figure 1.* */
export const CAPTION_NUMBER = 'caption-number';

/** Which side of a thing a caption of a kind stands at; nothing of a kind that is none. */
export function captionSide(
  kind: string,
  own: readonly BasedKind[] = [],
): 'after' | 'before' | null {
  const base = baseOf(kind, own);
  return base === CAPTION ? 'after' : base === TABLE_CAPTION ? 'before' : null;
}

/**
 * The facts of a kind, but whether it is plain, which none has from another:
 * of the catalogue, or of the writer's own through what it is based on. A kind of the writer's own based on text, or on
 * nothing known, has text's facts; one that is not known at all is taken
 * for text.
 */
export function factsOf(id: string, own: readonly BasedKind[] = []): Omit<KindFacts, 'plain'> {
  const seen = new Set<string>();
  let at = renamed(id);
  for (let depth = 0; depth < 8 && !seen.has(at); depth++) {
    seen.add(at);
    const known = KIND_FACTS[at];
    if (known) return known;
    const kind = own.find((k) => k.id === at);
    if (!kind) break;
    at = kind.basedOn ? renamed(kind.basedOn) : 'text';
  }
  return KIND_FACTS.text;
}

/** How the document groups paragraphs of a kind; `words` for a kind of words only. */
export function groupingOf(id: string, own: readonly BasedKind[] = []): Grouping | 'words' {
  return factsOf(id, own).grouping;
}

/** Whether a numbering counts the lines of a paragraph of a kind, before what a line itself says. */
export function countedKind(id: string, own: readonly BasedKind[] = []): boolean {
  return factsOf(id, own).counted;
}
