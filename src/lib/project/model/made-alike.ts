/**
 * What is written into the shared document in the same way by every copy of it. Two computers of a writer may each do the
 * same to a text before they meet, as bringing it into shape, and the words would then stand twice. So what is put in is made
 * of the content alone, and written under a number made of the content too, in place of the number of this copy of the
 * document: two that did the same have then written the very same change, and Yjs takes it once.
 */

import * as Y from 'yjs';

export type Part = Y.XmlElement | Y.XmlText;

/** What a part of a text holds, in an order of its own. */
export type Held = { name: string; attrs: [string, unknown][]; parts: Held[] } | { runs: Run[] };
/** Words that have the same marks. */
export type Run = [string, [string, unknown][]];

const sorted = (held: Record<string, unknown>) =>
  Object.entries(held).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

/** What a part of a text holds; without the marks of words and what is said of a part that are named in `without`. */
export function heldBy(part: Part, without: readonly string[] = []): Held {
  if (part instanceof Y.XmlText)
    return {
      runs: (part.toDelta() as { insert: unknown; attributes?: Record<string, unknown> }[])
        .filter((run): run is { insert: string } => typeof run.insert === 'string')
        .map((run: { insert: string; attributes?: Record<string, unknown> }): Run => [
          run.insert,
          sorted(run.attributes ?? {}).filter(([name]) => !without.includes(name)),
        ]),
    };
  return {
    name: part.nodeName,
    attrs: sorted(part.getAttributes()).filter(([name]) => !without.includes(name)),
    parts: (part.toArray() as Part[]).map((one) => heldBy(one, without)),
  };
}

/** A part that holds that, to be put into a text; with `parts`, each part of it is told there by what it holds. */
export function made(held: Held, parts?: Map<Held, Part>): Part {
  const part = partOf(held, parts);
  parts?.set(held, part);
  return part;
}

function partOf(held: Held, parts?: Map<Held, Part>): Part {
  if ('runs' in held) {
    const text = new Y.XmlText();
    let at = 0;
    for (const [words, marks] of held.runs) {
      text.insert(at, words, Object.fromEntries(marks));
      at += words.length;
    }
    return text;
  }
  const element = new Y.XmlElement(held.name);
  for (const [name, value] of held.attrs) element.setAttribute(name, value as string);
  if (held.parts.length)
    element.insert(
      0,
      held.parts.map((one) => made(one, parts)),
    );
  return element;
}

/** A number of 32 bits made of some words (FNV-1a), never nought. */
export function numberOf(words: string): number {
  let n = 0x811c9dc5;
  for (let i = 0; i < words.length; i++) n = Math.imul(n ^ words.charCodeAt(i), 0x01000193);
  return n >>> 0 || 1;
}

/** Whether something was written under a number already. */
export const isWritten = (doc: Y.Doc, number: number): boolean => Y.getState(doc.store, number) > 0;

/** Writes under a number, in place of that of this copy of the document. */
export function writeUnder(doc: Y.Doc, number: number, write: () => void) {
  const own = doc.clientID;
  doc.clientID = number;
  try {
    write();
  } finally {
    doc.clientID = own;
  }
}
