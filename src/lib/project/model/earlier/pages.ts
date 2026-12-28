/**
 * The lines of the page numbered, which a document said by a setting of its own (`document.lineNumbers`): a numbering of the
 * lines of the page now, on the element that said it. It counts on from page to page, as v0.3.3 did. Where the document said
 * that they were not numbered and its type or an element over it said that they were, those are turned off there.
 */

import * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import { idOf } from '$lib/util/id';
import { addNumberingsTo, keysOfNumbering, numberingsKept } from '../numberings-kept';
import { Batch } from './batch';
import { LINES_OF_TYPE, type Looks } from './looks';

const LINES: Numbering = {
  id: idOf('earlier lines of the page'),
  numbers: 'page-lines',
  every: 1,
  // Every line of the text had one, also of the kinds that are not counted where nothing is said.
  kinds: { attribution: true, speaker: true, direction: true },
};

type Values = Y.Map<unknown>;

const settingsOf = (n: Values): Record<string, unknown> | null => {
  const document = n.get('document');
  return document && typeof document === 'object' && !Array.isArray(document)
    ? (document as Record<string, unknown>)
    : null;
};

/** What the elements of a project say of the lines of the page, those over others first. */
export function* linesOfPagesIn(doc: Y.Doc, looks: Looks): Generator<Batch> {
  const saying = [...looks.nodes]
    .filter((one): one is [string, Values] => one[1] instanceof Y.Map)
    .map(([id, n]) => ({ id, n, over: [...looks.over(id)].slice(1) }))
    .filter(({ n }) => 'lineNumbers' in (settingsOf(n) ?? {}))
    .sort((a, b) => a.over.length - b.over.length || (a.id < b.id ? -1 : 1));
  /** What each of them said, since it is said no more when the next is asked. */
  const said = new Map(saying.map(({ n }) => [n, settingsOf(n)!.lineNumbers === true]));
  for (const { id, n, over } of saying) {
    const above = over.map((one) => said.get(one)).find((one) => one !== undefined);
    const byType = looks.linesByType(id);
    const isNumbered = above ?? byType;
    const { lineNumbers, ...document } = settingsOf(n)!;
    const batch = new Batch(doc);
    if (lineNumbers === true && !isNumbered) {
      const all = numberingsKept(n).map((of) => [of.id, n.get(keysOfNumbering(of.id).order)]);
      batch.change(['numbering', n._item!.id, all], () => addNumberingsTo(n, [LINES]));
    } else if (lineNumbers === false && isNumbered) {
      const has = n.get('numberingsOff');
      const off = [...(byType ? [LINES_OF_TYPE] : []), ...(above ? [LINES.id] : [])];
      batch.sayOfElement(n, 'numberingsOff', [...(Array.isArray(has) ? has : []), ...off]);
    }
    if (Object.keys(document).length) batch.sayOfElement(n, 'document', document);
    else batch.change(['no document', n._item!.id], () => n.delete('document'));
    yield batch;
  }
}
