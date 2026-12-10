/**
 * The rows of the surfaces in the list at the left (the plan
 * `docs/plans/the-inbox-and-surfaces.md`, stage 2): the row *Surfaces*,
 * first in the list, and under it, where it is unfolded, the surfaces by
 * name. Pure, so that it can be tested without the interface.
 */

import type { ListRow } from './list-keys';

/** The key of the row *Surfaces* among the rows of the list: a heading, as that of the favourites. */
export const SURFACES_KEY = 'h:surfaces';
/** The key of a surface among the rows of the list. */
export const surfaceKey = (id: string) => `su:${id}`;

/** What a key of the list names of the surfaces: their row, or one of them; none where it names neither. */
export function surfacesThing(
  key: string,
): { kind: 'surfaces' } | { kind: 'surface'; id: string } | null {
  if (key === SURFACES_KEY) return { kind: 'surfaces' };
  if (key.startsWith('su:')) return { kind: 'surface', id: key.slice(3) };
  return null;
}

/**
 * These rows as the keys of the list go about them, top to bottom: the row
 * *Surfaces*, which folds where there is a surface to fold away and is not
 * changed, and under it, where it is unfolded, each surface, which is
 * renamed and deleted from its row as a project is.
 */
export function surfacesKeyRows(ids: readonly string[], unfolded: boolean): ListRow[] {
  const head: ListRow = {
    key: SURFACES_KEY,
    kind: 'folder',
    parent: null,
    holds: ids.length > 0,
    unfolded,
    changeable: false,
    own: false,
  };
  if (!unfolded) return [head];
  return [
    head,
    ...ids.map((id): ListRow => ({
      key: surfaceKey(id),
      kind: 'project',
      parent: SURFACES_KEY,
      holds: false,
      unfolded: false,
      changeable: true,
      own: false,
    })),
  ];
}
