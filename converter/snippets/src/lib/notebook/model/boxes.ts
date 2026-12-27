/**
 * The boxes of the notebook (`docs/plans/the-notebook.md`, stage 2): a
 * snippet lies in one box. The document keeps them under `boxes`, by id, each
 * a map of its `name` and an `order` that sorts among them, made as the
 * project orders its kinds (`fractional-indexing`). The first box, where
 * everything lands, has the fixed id `first`: it is always there, whether
 * or not the document holds a record of it, stands first, cannot be
 * deleted, and is named by the interface until it is given a name. A snippet
 * keeps its box under `box`, and none for the first; a stack does the same
 * (`stacks.ts`).
 *
 * One box receives what is made outside the notebook's page (a snippet
 * written in a window of its own, what the plugin for Firefox hands over,
 * what is sent from a file read in Glaukopis): the one that has `receives`,
 * and the first where none has.
 *
 * These are methods of `Notebook`, which takes them in (see there).
 */

import { generateKeyBetween } from 'fractional-indexing';
import * as Y from 'yjs';
import { str } from '$lib/project/model/origins';
import { newId } from '$lib/util/id';
import type { Notebook } from './notebook.svelte';
import type { BoxRecord } from './types';

/** The id of the first box. */
export const FIRST_BOX = 'first';

/** A box's name as it is kept: spaces within made one, trimmed. */
export function cleanBoxName(name: string): string {
  return name.replace(/\s+/g, ' ').trim();
}

/** The boxes the document holds: the first, then the rest in their order. */
export function boxesOf(yBoxes: Y.Map<Y.Map<unknown>>): BoxRecord[] {
  const first = yBoxes.get(FIRST_BOX);
  const rest: BoxRecord[] = [];
  for (const [id, b] of yBoxes) {
    if (id === FIRST_BOX || !(b instanceof Y.Map)) continue;
    rest.push({ id, name: str(b.get('name')), order: str(b.get('order')) });
  }
  rest.sort((a, b) => (a.order === b.order ? (a.id < b.id ? -1 : 1) : a.order < b.order ? -1 : 1));
  return [
    {
      id: FIRST_BOX,
      name: first instanceof Y.Map ? str(first.get('name')) : '',
      order: '',
    },
    ...rest,
  ];
}

/**
 * The box that receives what is made outside the notebook's page: the one
 * marked so, the first of them in their order where there are two (marked
 * at once in two windows), else the first box.
 */
export function receivingOf(
  yBoxes: Y.Map<Y.Map<unknown>>,
  boxes: readonly BoxRecord[] = boxesOf(yBoxes),
): string {
  return (
    boxes.find((b) => b.id !== FIRST_BOX && yBoxes.get(b.id)?.get('receives') === true)?.id ??
    FIRST_BOX
  );
}

/** An order between two, or null where they are no keys to go between (two boxes of one order, made at once in two windows). */
function orderBetween(before: string | null, after: string | null): string | null {
  try {
    return generateKeyBetween(before, after);
  } catch {
    return null;
  }
}

export const boxChanges = {
  /** Makes a box, the last of them, and gives its id. */
  addBox(this: Notebook, name: string): string {
    const id = newId();
    // Read from the document, which a change not yet ended has changed already.
    const all = boxesOf(this.yBoxes);
    const last = all.length > 1 ? all[all.length - 1].order : null;
    this.transact(() => {
      const b = new Y.Map<unknown>();
      const given = cleanBoxName(name);
      if (given) b.set('name', given);
      b.set('order', orderBetween(last, null) ?? generateKeyBetween(null, null));
      this.yBoxes.set(id, b);
    });
    return id;
  },
};
