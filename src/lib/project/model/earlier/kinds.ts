/**
 * The kinds of paragraph and of words that the texts of a document are of, said by the document itself. The program had a list
 * of kinds of its own once, and each of them could be used in every document. Now a document has the kinds that its design
 * says a name of (`kinds/<id>`, `document-kinds.ts`), and a paragraph of any other is set as the ordinary one. So every
 * document of an earlier version says of each kind that its texts are of what the program said of it then.
 *
 * - A text is of the document of the nearest element at or over it that says a document type, and else of that of the top.
 * - What a kind is based on is said with it, through the kinds of the writer's own too: a kind has from there that it is not
 *   printed, or that it is kept as written.
 * - Which kinds the type of the document brings cannot be known here. The document holds no type before it is opened, what the
 *   type is on one computer it may not be on another, and what is written is to be the same on both. So all are said that its
 *   texts are of.
 * - The ordinary kind comes with that type. Where a document holds a type already, whose design names no kind, nothing brings
 *   it any more, and the document says that one itself, and that it is the ordinary one.
 * - Nothing is said of a kind of the writer's own, which the project keeps, nor of a point of a list or a caption and its
 *   number, which every text can have.
 */

import * as Y from 'yjs';
import type { KindOfDesign } from '$lib/api/pages';
import { DESIGN } from '../changing/designs';
import { HELD_TYPE } from '../changing/held-types';
import type { BasedKind } from '../families';
import { isRecord, type Said } from '../page-designs';
import { readBasedKinds } from '../text';
import { PROJECT } from '../types';
import { Batch } from './batch';
import { Looks } from './looks';

type Values = Y.Map<unknown>;

/** One that stood in the menu of the kinds of paragraph, called by a word of the program. */
const ofParagraphs = (word: string, more: KindOfDesign = {}): KindOfDesign => ({
  name: `@editor-${word}`,
  menu: true,
  ...more,
});
/** One that stood in the menu of the kinds of words. */
const ofWords = (word: string): KindOfDesign => ({ name: `@editor-${word}`, wordsMenu: true });

/** What the program said of each of its kinds, as a design says it now, by their ids. */
const KINDS_THEN: Readonly<Record<string, KindOfDesign>> = {
  quote: ofParagraphs('quotation'),
  epigraph: ofParagraphs('epigraph', { basedOn: 'quote' }),
  attribution: ofParagraphs('attribution', { basedOn: 'quote' }),
  line: ofParagraphs('verse'),
  // These two could stand on words as well.
  speaker: ofParagraphs('speaker', { wordsMenu: true }),
  direction: ofParagraphs('direction', { wordsMenu: true }),
  scene: ofParagraphs('scene'),
  action: ofParagraphs('action'),
  character: ofParagraphs('character'),
  dialogue: ofParagraphs('dialogue'),
  parenthetical: ofParagraphs('parenthetical'),
  transition: ofParagraphs('transition'),
  headword: ofParagraphs('headword'),
  gloss: ofParagraphs('gloss'),
  code: ofParagraphs('code', { asWritten: true }),
  break: ofParagraphs('break'),
  draft: ofParagraphs('draft', { printed: false }),
  foreign: ofWords('foreign'),
  title: ofWords('title-of-work'),
  term: ofWords('term'),
  mention: ofWords('mention'),
  highlight: ofWords('highlight'),
};

const ORDINARY = 'text';

/** The ids that are others now. A text that has the old one is read by the new, and is left as it is. */
const CALLED_NOW: Readonly<Record<string, string>> = { verse: 'line' };

const word = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** The kind of words that some marks say, by the name that the mark has. */
const kindOfMarks = (marks: unknown): string =>
  isRecord(marks) && isRecord(marks.kind) ? word(marks.kind.name) : '';

/** The kinds that the paragraphs of a text are of, and the words in them, and what stands among those. */
function* kindsOf(part: unknown): Generator<string> {
  if (part instanceof Y.XmlText) {
    for (const { attributes } of part.toDelta() as { attributes?: unknown }[])
      yield kindOfMarks(attributes);
    return;
  }
  if (!(part instanceof Y.XmlFragment)) return;
  if (part instanceof Y.XmlElement) {
    if (part.nodeName === 'paragraph') yield word(part.getAttribute('kind'));
    yield kindOfMarks(part.getAttribute('marks'));
  }
  for (const inner of part.toArray()) yield* kindsOf(inner);
}

/** A kind, what it is based on, and so on, each by the id that it has now. */
function withBases(kind: string, own: readonly BasedKind[]): Set<string> {
  const out = new Set<string>();
  for (let at = kind; at;) {
    at = CALLED_NOW[at] ?? at;
    if (out.has(at)) break;
    out.add(at);
    at = word(KINDS_THEN[at]?.basedOn ?? own.find(({ id }) => id === at)?.basedOn);
  }
  return out;
}

/** The type that a document holds, with its design; nothing where it holds none. */
function heldBy(document: Values): Said | null {
  const held = document.get(HELD_TYPE);
  return isRecord(held) ? held : null;
}

/** Whether the design of a type that is held says a name of any kind. */
function namesAKind({ design }: Said): boolean {
  const kinds = isRecord(design) ? design.kinds : null;
  return (
    isRecord(kinds) && Object.values(kinds).some((said) => isRecord(said) && !!word(said.name))
  );
}

/**
 * What each document has to say of the kinds that its texts are of, those said already left out. `isOfThen` tells that the
 * texts are of a version that was given out before a document said its kinds. In any other project it is so of a document
 * that holds a type whose design names none, as the packages between that version and this one left it.
 */
export function* kindsOfDocuments(doc: Y.Doc, isOfThen: boolean): Generator<Batch> {
  const looks = new Looks(doc);
  const top: unknown = looks.nodes.get(PROJECT);
  // Before a project is one tree it is not known which documents it has.
  if (!(top instanceof Y.Map) || doc.getMap('maps').size) return;
  const own = readBasedKinds(doc.getMap('passageKinds'));
  const elements = [...(looks.nodes as Y.Map<unknown>)]
    .filter((one): one is [string, Values] => one[1] instanceof Y.Map)
    .sort(([a], [b]) => (a < b ? -1 : 1));

  const kinds = new Map<Values, Set<string>>();
  for (const [id, n] of elements) {
    let document: Values = top;
    for (const over of looks.over(id)) {
      const settings = over.get('document');
      if (!isRecord(settings) || !settings.template) continue;
      document = over;
      break;
    }
    const held = heldBy(document);
    if (held ? namesAKind(held) : !isOfThen) continue;
    let its = kinds.get(document);
    if (!its) kinds.set(document, (its = new Set()));
    for (const name of ['title', 'body'])
      for (const kind of new Set(kindsOf(n.get(name))))
        for (const one of withBases(kind, own)) its.add(one);
  }

  for (const [, document] of elements) {
    const its = kinds.get(document);
    if (!its) continue;
    const batch = new Batch(doc);
    const say = (path: string, value: unknown) => {
      const key = `${DESIGN}${path}`;
      if (!document.has(key)) batch.sayOfElement(document, key, value);
    };
    const sayKind = (id: string, said: KindOfDesign) => {
      // One that has a name, or had one that was let go, has been said.
      if (document.has(`${DESIGN}kinds/${id}/name`)) return;
      for (const [what, value] of Object.entries(said)) say(`kinds/${id}/${what}`, value);
    };
    // A type that is held without a design is given that as it is opened.
    if (heldBy(document)?.design) {
      sayKind(ORDINARY, ofParagraphs('text'));
      say('ordinary', ORDINARY);
    }
    for (const [id, said] of Object.entries(KINDS_THEN)) if (its.has(id)) sayKind(id, said);
    if (!batch.empty) yield batch;
  }
}
