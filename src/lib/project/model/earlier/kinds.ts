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
 *
 * What the texts called some kinds is said anew before that (`kindsNamedNow`): a line of verse and a point of a list had other
 * ids once, and the highlight was a kind of words, before it was a mark with a colour.
 */

import * as Y from 'yjs';
import type { KindOfDesign } from '$lib/api/pages';
import { DESIGN } from '../changing/designs';
import { HELD_TYPE } from '../changing/held-types';
import { CAPTION_KINDS, POINT_KINDS, type BasedKind } from '../families';
import { isRecord, type Said } from '../page-designs';
import { MARKER } from '../schema';
import { readBasedKinds } from '../text';
import { PROJECT } from '../types';
import { Batch } from './batch';
import { Looks } from './looks';
import type { Text } from './text';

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
};

const ORDINARY = 'text';

/** The ids that are others now. */
const CALLED_NOW: Readonly<Record<string, string>> = { verse: 'line', list: 'item' };
export const calledNow = (kind: string): string => CALLED_NOW[kind] ?? kind;

/** The highlight that was a kind of words, of one colour. */
const HIGHLIGHT = 'highlight';

const word = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** The kind of words that some marks say, by the name that the mark has. */
const kindOfMarks = (marks: unknown): string =>
  isRecord(marks) && isRecord(marks.kind) ? word(marks.kind.name) : '';

/** The paragraphs in a text, and what stands among their words, however deep. */
function* elementsIn(holder: Y.XmlFragment | Y.XmlElement): Generator<Y.XmlElement> {
  for (const part of holder.toArray() as unknown[]) {
    if (!(part instanceof Y.XmlElement)) continue;
    yield part;
    yield* elementsIn(part);
  }
}

/** Whether some words are of the old highlight, by the marks that they have. */
const isHighlighted = (marks: unknown) => kindOfMarks(marks) === HIGHLIGHT;

/** The words in what holds them that were of the old highlight: where each stretch begins, how long it is, and the ground that it has already. */
function highlightedIn(words: Y.XmlText): { at: number; length: number; ground: unknown }[] {
  let is = false;
  for (let item = words._start; item && !is; item = item.right)
    is =
      !item.deleted &&
      item.content instanceof Y.ContentFormat &&
      item.content.key === 'kind' &&
      isHighlighted({ kind: item.content.value as unknown });
  if (!is) return [];
  let at = 0;
  return (words.toDelta() as { insert: unknown; attributes?: Said }[]).flatMap((run) => {
    const length = typeof run.insert === 'string' ? run.insert.length : 1;
    const from = at;
    at += length;
    const { attributes } = run;
    return isHighlighted(attributes) ? [{ at: from, length, ground: attributes?.ground }] : [];
  });
}

/**
 * Has a text call its kinds what they are called now, and the highlight that was a kind of words be the highlight that there
 * is: the ground of the words, in the yellow of a marker pen, where they have none of another colour.
 */
export function* kindsNamedNow({ text, batch: begun }: Text): Generator<Batch> {
  const batch = begun();
  const highlights = (words: Y.XmlText) => {
    const all = highlightedIn(words);
    if (!all.length) return;
    const { client, clock } = words._item!.id;
    batch.change([HIGHLIGHT, client, clock, all], () => {
      for (const { at, length, ground } of all)
        words.format(at, length, { kind: null, ground: ground ?? { value: MARKER } });
    });
  };
  for (const part of text.toArray() as unknown[]) if (part instanceof Y.XmlText) highlights(part);
  for (const element of elementsIn(text)) {
    const now =
      element.nodeName === 'paragraph' ? CALLED_NOW[word(element.getAttribute('kind'))] : undefined;
    if (now) batch.say(element, 'kind', now);
    const marks: unknown = element.getAttribute('marks');
    if (isRecord(marks) && isHighlighted(marks)) {
      const { kind: _, ...others } = marks;
      batch.say(element, 'marks', { ground: { value: MARKER }, ...others });
    }
    for (const part of element.toArray() as unknown[])
      if (part instanceof Y.XmlText) highlights(part);
  }
  if (!batch.empty) yield batch;
}

/** The same of what a project says of kinds beside its texts: what one of the writer's own is based on, and what a text begins in by its label. */
export function* basesNamedNow(doc: Y.Doc): Generator<Batch> {
  const batch = new Batch(doc);
  for (const [map, key] of [
    ['passageKinds', 'basedOn'],
    ['kinds', 'begins'],
  ])
    for (const [, one] of [...doc.getMap(map)].sort(([a], [b]) => (a < b ? -1 : 1))) {
      const now = one instanceof Y.Map ? CALLED_NOW[word(one.get(key))] : undefined;
      if (now) batch.sayOfElement(one as Values, key, now);
    }
  if (!batch.empty) yield batch;
}

/**
 * Which of the kinds that the program had then a kind was: that one, or the nearest that it was based on, and the ordinary one
 * where it was based on none of them.
 */
export function kindThen(kind: string, own: readonly BasedKind[]): string {
  const seen = new Set<string>();
  for (let at = kind; at && !seen.has(at);) {
    at = calledNow(at);
    if (at in KINDS_THEN || OF_ANY_TEXT_THEN.includes(at)) return at;
    seen.add(at);
    at = word(own.find(({ id }) => id === at)?.basedOn);
  }
  return ORDINARY;
}
const OF_ANY_TEXT_THEN = [...Object.values(POINT_KINDS), ...CAPTION_KINDS];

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
    at = calledNow(at);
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
