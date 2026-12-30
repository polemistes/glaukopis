/**
 * A document of an earlier version brought forward: what it has that this version does not read, made what this version
 * has for it, within the same shared document, so that comments, history and sharing hold. `migrate.ts` and `sheets.ts` do the
 * rest, and come after it: they let go of the look of a document, which tells here what was numbered.
 *
 * | What it was | What it becomes |
 * | --- | --- |
 * | The texts of v0.1.0, with quotations, verse, scripts and lists as blocks | Paragraphs of a kind (`blocks.ts`) |
 * | Fonts, sizes and colours of words outside a sheet | Nothing (`inline.ts`) |
 * | Captions in images and tables, and the numbers of those and of equations | Paragraphs, with a count in them (`captions.ts`) |
 * | Inline numbers | Numbers at places; words in a note (`inline.ts`) |
 * | Numbered lines | A numbering, started and stopped at their paragraphs (`lines.ts`) |
 * | Lines of the page numbered by the document | A numbering of the element (`pages.ts`) |
 * | Kinds that the program had for every document | Said by the design of each document, as its texts are of them (`kinds.ts`) |
 * | The two ids of kinds that are others now | Those of now (`kinds.ts`) |
 * | The highlight that was a kind of words | The ground of the words (`kinds.ts`) |
 *
 * - It is written so that two copies which do it apart have written the very same (`batch.ts`), and so of the content alone:
 *   the elements are gone through in the order of their ids, and every id that is made is made of what it is for.
 * - Where there is nothing to do, nothing is written, also when it was done before.
 * - What comes of it is held against what was there, before anything is given out (`bringInto`).
 * - What a document says of its kinds changes no text, and comes last: it goes by what the texts have become, and by which
 *   elements of the project are documents.
 *
 * A clone (`include`) and a heading set by hand on a sheet of rich text are left as they are: what they are to be is not decided.
 */

import * as Y from 'yjs';
import { FORM, FORM_OF_CAPTIONS, formOf, holdsOldShape, raiseForm } from '../form';
import { numberOf, writeUnder } from '../made-alike';
import { LABELS_AS } from '../migrate';
import { readBasedKinds } from '../text';
import { Batch } from './batch';
import { blocksIn } from './blocks';
import { captionsIn } from './captions';
import { settleCopies } from './copies';
import { byHandOut, inlineNumbersIn } from './inline';
import { basesNamedNow, kindsNamedNow, kindsOfDocuments } from './kinds';
import { linesIn } from './lines';
import { Looks } from './looks';
import { linesOfPagesIn } from './pages';
import type { Text } from './text';
import { changedSince, notShown, wordsOf, type Words } from './words';

type Values = Y.Map<unknown>;

/** What is done with each text, in this order: each may stand in what the one before made. */
const STEPS: readonly ((text: Text) => Generator<Batch>)[] = [
  blocksIn,
  kindsNamedNow,
  byHandOut,
  captionsIn,
  inlineNumbersIn,
  linesIn,
];

const byId = <T>([a]: [string, T], [b]: [string, T]): number => (a < b ? -1 : a > b ? 1 : 0);
const valuesIn = (map: Y.Map<unknown>): [string, Values][] =>
  [...map].filter((one): one is [string, Values] => one[1] instanceof Y.Map).sort(byId);

/**
 * Whether a project is as a version wrote it that was given out, v0.3.3 or one before that: since then each says that what
 * its elements were by their kinds was made what they are set as (`migrate.ts`).
 */
const isOfThen = (doc: Y.Doc): boolean => doc.getMap('meta').get(LABELS_AS) !== true;

/**
 * Every change that brings the texts of a document forward: each is told as the document is after those before it were
 * written. A document that was just made of texts of then says the form of this version already (`textsOfThen`).
 */
function* changesOf(
  doc: Y.Doc,
  textsOfThen: boolean,
  word?: (language: string | null | undefined, id: string) => string | null,
): Generator<Batch> {
  const looks = new Looks(doc, word);
  const own = readBasedKinds(doc.getMap('passageKinds'));
  const isUntouched =
    (formOf(doc) < FORM_OF_CAPTIONS || textsOfThen) && (isOfThen(doc) || holdsOldShape(doc));
  const threads = valuesIn(doc.getMap('comments')).map(([, thread]) => thread);
  for (const [element, n] of valuesIn(doc.getMap('nodes')))
    for (const name of ['title', 'body']) {
      const text = n.get(name);
      if (!(text instanceof Y.XmlFragment) || !text.length) continue;
      const on = name === 'body' ? threads.filter((one) => one.get('element') === element) : [];
      const batch = () => new Batch(doc, on);
      for (const step of STEPS) yield* step({ element, text, looks, own, isUntouched, batch });
    }
  yield* linesOfPagesIn(doc, looks);
  yield* basesNamedNow(doc);
}

/**
 * Whether something in a document is as an earlier version wrote it, and is brought forward here. `textsOfThen` says that its
 * texts are of a version that was given out, where the document itself does not tell it: one that was just made of them.
 */
export const isEarlier = (doc: Y.Doc, textsOfThen = isOfThen(doc)): boolean =>
  !changesOf(doc, textsOfThen).next().done || !kindsOfDocuments(doc, textsOfThen).next().done;

/** Has a document say the form of this version, in the same change in every copy of it. */
function sayForm(doc: Y.Doc) {
  if (formOf(doc) < FORM) writeUnder(doc, numberOf(`form ${FORM}`), () => raiseForm(doc, FORM));
}

/** Brings the texts of a document forward, and tells whether anything was written. */
function textsForward(
  doc: Y.Doc,
  textsOfThen: boolean,
  word?: (language: string | null | undefined, id: string) => string | null,
): boolean {
  if (changesOf(doc, textsOfThen).next().done) return false;
  // Gone through before the form is said, which tells how old it is.
  const changes = changesOf(doc, textsOfThen, word);
  let next = changes.next();
  sayForm(doc);
  doc.transact(() => {
    for (; !next.done; next = changes.next()) next.value.write();
  });
  return true;
}

/** Has each document of a project say the kinds that its texts are of, and tells whether anything was written. */
function kindsForward(doc: Y.Doc, textsOfThen: boolean): boolean {
  let isSaid = false;
  doc.transact(() => {
    for (const batch of kindsOfDocuments(doc, textsOfThen)) {
      batch.write();
      isSaid = true;
    }
  });
  return isSaid;
}

/**
 * Brings a document forward, and tells whether anything was written. `word` gives a word of documents in a language, as
 * `migrate` has it. Not within a change that has begun: the document says its form first, in a change of its own (`raiseForm`).
 */
export function bringForward(
  doc: Y.Doc,
  word?: (language: string | null | undefined, id: string) => string | null,
): boolean {
  const textsOfThen = isOfThen(doc);
  const isBrought = textsForward(doc, textsOfThen, word);
  return kindsForward(doc, textsOfThen) || isBrought;
}

/** That a document could not be brought forward with all that is in it, and in which element something was otherwise, where that is known. */
export class NotAllThere extends Error {
  readonly element: string | null;

  constructor(element: string | null, what: string) {
    super(`${element ? `the element ${element}` : 'the document'} ${what}`);
    this.name = 'NotAllThere';
    this.element = element;
  }
}

/**
 * Has a document that was brought forward be held against what it was (`wordsOf`), and fails where not all of it is there, or
 * where something is left that no editor of this version shows. To be asked last of all, after `migrate`.
 */
export function stillHolds(doc: Y.Doc, before: Words) {
  const changed = changedSince(doc, before);
  if (changed) throw new NotAllThere(changed, 'would not hold the same words');
  const hidden = notShown(doc);
  if (hidden) throw new NotAllThere(hidden, 'would hold what cannot be shown');
  if (holdsOldShape(doc)) throw new NotAllThere(null, 'would hold a shape that is no longer read');
}

/**
 * All of it, for whoever writes what comes of it to a disk: a document brought forward, and then into the shape of this
 * version by `shape` (`migrate`). Fails where not all that was there is there still, and then nothing of it is to be written.
 * `textsOfThen` is as `isEarlier` has it.
 */
export function bringInto(
  doc: Y.Doc,
  shape: () => void,
  word?: (language: string | null | undefined, id: string) => string | null,
  textsOfThen = isOfThen(doc),
) {
  const before = wordsOf(doc);
  const isBrought = textsForward(doc, textsOfThen, word);
  sayForm(doc);
  doc.transact(shape);
  // Which documents a project of maps has is known only when it is one tree.
  kindsForward(doc, textsOfThen);
  if (isBrought) {
    const nodes = doc.getMap<unknown>('nodes');
    const batch = new Batch(doc);
    settleCopies(
      nodes,
      valuesIn(nodes).map(([, n]) => n),
      batch,
    );
    if (!batch.empty) doc.transact(() => batch.write());
  }
  stillHolds(doc, before);
}
