/** Where the numberings are kept that the numbers of an earlier version are made of. */

import * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import { addNumberingsTo, keysOfNumbering, numberingsKept } from '../numberings-kept';
import { PROJECT } from '../types';
import type { Batch } from './batch';
import type { Text } from './text';

/**
 * Has the project have a numbering, where it has none of that id: once on the top, so that it is changed in one place for all of
 * its texts. A project from before there was one tree has no top yet, which every copy makes for itself; there it belongs
 * to the element that it is used in.
 */
export function* numberingAt(text: Text, of: Numbering): Generator<Batch> {
  const { nodes } = text.looks;
  const values = nodes.get(PROJECT) ?? nodes.get(text.element);
  if (!(values instanceof Y.Map) || values.has(keysOfNumbering(of.id).order)) return;
  const batch = text.batch();
  const before = numberingsKept(values).map(({ id }) => [
    id,
    values.get(keysOfNumbering(id).order),
  ]);
  batch.change(['numbering', values._item!.id, before, of], () => addNumberingsTo(values, [of]));
  yield batch;
}
