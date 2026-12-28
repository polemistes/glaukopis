/**
 * A text that stands in no document, as that of a note which waits to be taken in: it is kept as the editor writes a text,
 * and so in the shape that the version which wrote it had. It is brought forward as the texts of a document are, by putting
 * it into a document that has nothing else in it (`earlier.ts`), with its sheets of rich text made ordinary text (`sheets.ts`).
 *
 * The numbers of lines and those in the text are of a numbering now, which stands on the element that has the text. So the
 * numberings are given beside it, for whoever puts it into one.
 */

import * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import { newTextLanguage, term } from '$lib/i18n';
import { heldBy, made, type Held, type Part } from '../made-alike';
import { LABELS_AS } from '../migrate';
import { numberingsKept } from '../numberings-kept';
import { sheetsOf, sheetsOut } from '../sheets';
import { PROJECT } from '../types';
import { bringInto, isEarlier, NotAllThere } from './earlier';

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/** What is said of something, without what says nothing. */
const saidIn = (attrs: unknown): [string, unknown][] =>
  Object.entries(isObject(attrs) ? attrs : {}).filter(([, value]) => value != null);

/** What the JSON of a text holds, the words that stand together as one. */
function heldOf(content: unknown): Held[] {
  const out: Held[] = [];
  for (const node of listOf(content)) {
    if (!isObject(node) || typeof node.type !== 'string')
      throw new NotAllThere(null, 'holds what is no text');
    if (node.type !== 'text') {
      out.push({ name: node.type, attrs: saidIn(node.attrs), parts: heldOf(node.content) });
      continue;
    }
    const marks = listOf(node.marks).filter(isObject);
    const run: [string, [string, unknown][]] = [
      String(node.text ?? ''),
      marks.map((mark) => [String(mark.type), mark.attrs ?? {}]),
    ];
    const last = out.at(-1);
    if (last && 'runs' in last) last.runs.push(run);
    else out.push({ runs: [run] });
  }
  return out;
}

const jsonOf = (held: Held): Json[] =>
  'runs' in held
    ? held.runs.map(([text, marks]) => ({
        type: 'text',
        text,
        marks: marks.map(([type, attrs]) => ({ type, attrs })),
      }))
    : [
        {
          type: held.name,
          attrs: Object.fromEntries(held.attrs),
          content: held.parts.flatMap(jsonOf),
        },
      ];

/**
 * The JSON of a text as this version has it, and the numberings that it needs: the very same where nothing in it is of an
 * earlier version. Fails where not all that is in it can be brought forward (`NotAllThere`).
 */
export function textForward(text: Json): { text: Json; numberings: readonly Numbering[] } {
  const doc = new Y.Doc();
  try {
    const element = new Y.Map<unknown>();
    const body = new Y.XmlFragment();
    doc.transact(() => {
      doc.getMap('nodes').set(PROJECT, element);
      element.set('document', { language: newTextLanguage() });
      element.set('body', body);
      body.insert(
        0,
        heldOf(text.content).map((held) => made(held)),
      );
      doc.getMap('meta').set(LABELS_AS, true);
    });
    if (!isEarlier(doc) && !sheetsOf(body).length) return { text, numberings: [] };
    bringInto(doc, () => sheetsOut(doc), term);
    const content = (body.toArray() as Part[]).flatMap((part) => jsonOf(heldBy(part)));
    return { text: { ...text, content }, numberings: numberingsKept(element) };
  } finally {
    doc.destroy();
  }
}
