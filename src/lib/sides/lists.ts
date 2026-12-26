/**
 * What a view of the references shows from the start, and what one of the files does: an object for
 * each view, with all that it shows, which the view is handed and changes.
 */

import type { FilesLook, FilesShown, Filters, ReferencesShown } from '$lib/api/arrangement';

/** How far a list is scrolled. Of a class, so that `$state` leaves it as it is: a list tells nobody that it is scrolled. */
class Scrolled {
  top = 0;
}

export const noFilters: Filters = { kinds: [], publisher: '', from: null, to: null };

export const referencesAtFirst = (): ReferencesShown => ({
  collection: null,
  selection: [],
  reading: null,
  query: '',
  filters: { ...noFilters },
  sortKey: 'authors',
  descending: false,
  scroll: new Scrolled(),
});

/** With the look that the files were left with. */
export const filesAtFirst = (look: FilesLook): FilesShown => ({
  ...look,
  folder: null,
  type: null,
  selection: [],
  viewing: false,
  query: '',
  kind: 'all',
  unassignedOnly: false,
  searchAll: false,
  scroll: new Scrolled(),
});
