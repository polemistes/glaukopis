/**
 * The starting texts of new snippets (`docs/plans/the-notebook.md`, stage 4):
 * the notebook's own, kept in its document under `starts`, by id, each a
 * map of its `name`, its `text` (lines, each a paragraph), the kind of
 * paragraph its lines are (`begins`: an id of the editor's catalogue, none
 * for text) and an `order` that sorts among them, made as the boxes are
 * ordered.
 */

import * as Y from 'yjs';
import { str } from '$lib/project/model/origins';
import type { StartRecord } from './types';

/** The starting texts the document holds, in their order. */
export function startsOf(yStarts: Y.Map<Y.Map<unknown>>): StartRecord[] {
  const out: StartRecord[] = [];
  for (const [id, s] of yStarts) {
    if (!(s instanceof Y.Map)) continue;
    out.push({
      id,
      name: str(s.get('name')),
      text: str(s.get('text')),
      begins: str(s.get('begins')),
      order: str(s.get('order')),
    });
  }
  return out.sort((a, b) =>
    a.order === b.order ? (a.id < b.id ? -1 : 1) : a.order < b.order ? -1 : 1,
  );
}
