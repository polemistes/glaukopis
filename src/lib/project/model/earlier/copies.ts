/**
 * The copies that remember their original, after both were brought forward. A copy keeps what its original was in few signs,
 * which are of the text as it is read, so that every original that was changed here would be said to have changed since. A copy
 * that is still the same as its original is told what that is now. Of one that was written in since, it can no longer be told
 * whether its original was: it is said to be behind.
 */

import * as Y from 'yjs';
import { fingerprintOf } from '../fingerprint';
import { readBody, readTitle, titleHtml } from '../text';
import type { Batch } from './batch';

type Values = Y.Map<unknown>;

const printOf = (n: Values): string => {
  const [title, body] = [n.get('title'), n.get('body')].map((one) =>
    one instanceof Y.XmlFragment ? one : undefined,
  );
  return fingerprintOf(titleHtml(readTitle(title)), readBody(body));
};

/** Has the copies among some elements know their originals as they are now. */
export function settleCopies(nodes: Y.Map<unknown>, elements: readonly Values[], batch: Batch) {
  for (const n of elements) {
    const origin = n.get('origin') as { node?: unknown; print?: unknown } | undefined;
    const original = typeof origin?.node === 'string' ? nodes.get(origin.node) : null;
    if (!origin?.print || !(original instanceof Y.Map)) continue;
    const print = printOf(original as Values);
    if (print !== origin.print && print === printOf(n))
      batch.sayOfElement(n, 'origin', { ...origin, print });
  }
}
