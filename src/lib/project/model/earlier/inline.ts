/**
 * What stood among the words in another way: the inline numbers, as of a verse or a page, and the fonts, sizes and colours that
 * were set by hand.
 *
 * - An inline number is a number at a place now, of a numbering of such: one for the whole project, raised in the text, and
 *   another for those that stood in the margin. In a note no number can stand, and there it is words.
 * - What was set by hand on words that stand on no sheet of rich text is let go of, as that of a sheet is (`sheets.ts`). The old
 *   program let nobody set it there, but an editor of now would take the whole run of words out with it.
 */

import * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import { idOf } from '$lib/util/id';
import type { Held, Run } from '../made-alike';
import type { Batch } from './batch';
import { numberingAt } from './numberings';
import type { Text } from './text';

const INLINE: Numbering = { id: idOf('earlier inline numbers'), numbers: 'places' };
const IN_MARGIN: Numbering = {
  id: idOf('earlier inline numbers in the margin'),
  numbers: 'places',
  position: 'left',
};

/** The inline numbers in a text, each with whether it stands in a note. */
function* marksIn(
  holder: Y.XmlFragment | Y.XmlElement,
  isNote = false,
): Generator<{ mark: Y.XmlElement; isNote: boolean }> {
  for (const part of holder.toArray() as unknown[]) {
    if (!(part instanceof Y.XmlElement)) continue;
    if (part.nodeName === 'refmark') yield { mark: part, isNote };
    else yield* marksIn(part, isNote || part.nodeName === 'footnote');
  }
}

/** The marks that a number says it has, as words have them. */
const asOfWords = (marks: unknown): Run[1] =>
  Object.entries((marks ?? {}) as Record<string, unknown>)
    .filter(([, held]) => held !== null && held !== undefined && held !== false)
    .map(([name, held]): [string, unknown] => [name, typeof held === 'object' ? held : {}])
    .sort(([a], [b]) => (a < b ? -1 : 1));

export function* inlineNumbersIn(text: Text): Generator<Batch> {
  const all = [...marksIn(text.text)];
  if (!all.length) return;
  const isInMargin = text.looks.lookOf(text.element, 'text', 'refmarks') === 'margin';
  const of = isInMargin ? IN_MARGIN : INLINE;
  if (all.some(({ isNote }) => !isNote)) yield* numberingAt(text, of);
  const batch = text.batch();
  for (const { mark, isNote } of all) {
    const said: unknown = mark.getAttribute('label');
    const label = typeof said === 'string' ? said.trim() : '';
    const marks = mark.getAttribute('marks') as unknown;
    const now: Held = isNote
      ? { runs: [[label, asOfWords(marks)]] }
      : {
          name: 'place',
          attrs: [
            ...(marks ? [['marks', marks] as [string, unknown]] : []),
            ['numbering', of.id],
            ['said', { number: label }],
          ],
          parts: [],
        };
    if (label) batch.put(mark.parent as Y.XmlElement, mark, [now]);
    batch.take(mark);
  }
  yield batch;
}

const BY_HAND = new Set(['font', 'size', 'colour']);

/** Where in the words of a text something set by hand begins and ends. */
function* byHandIn(holder: Y.XmlFragment | Y.XmlElement): Generator<Y.Item> {
  for (const part of holder.toArray() as unknown[]) {
    if (part instanceof Y.XmlText) {
      for (let item = part._start; item; item = item.right)
        if (!item.deleted && item.content instanceof Y.ContentFormat)
          if (BY_HAND.has(item.content.key.split('--')[0])) yield item;
    } else if (part instanceof Y.XmlElement && part.nodeName !== 'rich') yield* byHandIn(part);
  }
}

export function* byHandOut(text: Text): Generator<Batch> {
  const batch = text.batch();
  for (const item of byHandIn(text.text)) batch.take(item);
  if (!batch.empty) yield batch;
}
