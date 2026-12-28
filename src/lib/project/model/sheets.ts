/**
 * The sheets of rich text made ordinary text. A text could hold a stretch
 * in which the look was set by hand, a block of its own in the document with
 * the paragraphs in it; there are none any more (the typesetting made anew,
 * 2026-12-12). What stood in one stands where it stood, paragraph by
 * paragraph, each of its own kind, with the comments on its words; the
 * fonts, sizes and colours of words and how a paragraph stood by hand are
 * gone. Done before a text is shown: the binding of the editor takes out of
 * the document whatever its schema does not know.
 *
 * Two computers of a writer may each do it before they meet. So what is put
 * in is written under a number made of the sheet itself, what is in it and
 * what it stands between (`made-alike.ts`), and stands once.
 */

import * as Y from 'yjs';
import { placeAt, standOf } from './changing/texts';
import { heldBy, isWritten, made, numberOf, writeUnder, type Part } from './made-alike';
import type { Thread } from './types';

const SHEET = 'rich';

/** The marks of words that were set by hand on a sheet, and what a paragraph said of how it stood by hand. */
const BY_HAND = ['font', 'size', 'colour', 'hand'];

/** The sheets of a text; they stood at its top only. */
export function sheetsOf(text: unknown): Y.XmlElement[] {
  if (!(text instanceof Y.XmlFragment)) return [];
  const out: Y.XmlElement[] = [];
  for (let item = text._start; item; item = item.right) {
    const held = item.deleted ? null : (item.content as { type?: unknown }).type;
    if (held instanceof Y.XmlElement && held.nodeName === SHEET) out.push(held);
  }
  return out;
}

/** Makes one sheet ordinary text. */
function leave(doc: Y.Doc, text: Y.XmlFragment, sheet: Y.XmlElement, threads: Y.Map<unknown>[]) {
  const item = sheet._item!;
  const held = (sheet.toArray() as Part[]).map((part) => heldBy(part, BY_HAND));
  const number = numberOf(JSON.stringify([item.id, item.right?.id ?? null, held]));

  // Read before anything is moved: after it, the old places are gone.
  const places = threads.flatMap((thread) => {
    const passage = thread.get('passage') as Thread['passage'] | undefined;
    if (!passage) return [];
    const from = standOf(doc, sheet, passage.from);
    const to = standOf(doc, sheet, passage.to);
    return from || to ? [{ thread, passage, from, to }] : [];
  });

  // Already there, where another copy that did the same has sent it.
  if (held.length && !isWritten(doc, number))
    writeUnder(doc, number, () =>
      text.insertAfter(
        sheet,
        held.map((one) => made(one)),
      ),
    );
  const first = (text.toArray() as unknown[]).indexOf(sheet);
  for (const { thread, passage, from, to } of places) {
    // An end that stands outside the sheet stays where it is.
    const begins = from && placeAt(text, first + 1, from);
    const ends = to && placeAt(text, first + 1, to);
    thread.set('passage', {
      ...passage,
      from: begins ?? passage.from,
      to: ends ?? passage.to,
    });
  }
  text.delete(first, 1);
}

/** Makes every sheet in the texts of a project ordinary text. Returns whether there was any. */
export function sheetsOut(doc: Y.Doc): boolean {
  const comments = [...doc.getMap<Y.Map<unknown>>('comments').values()];
  let changed = false;
  for (const [id, n] of doc.getMap<Y.Map<unknown>>('nodes')) {
    const text: unknown = n.get('body');
    for (const sheet of sheetsOf(text)) {
      const own = comments.filter((c) => c instanceof Y.Map && c.get('element') === id);
      leave(doc, text as Y.XmlFragment, sheet, own);
      changed = true;
    }
  }
  return changed;
}
