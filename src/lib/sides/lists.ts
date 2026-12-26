/**
 * What a view of the references shows from the start, and what one of the files does: an object for
 * each view, with all that it shows, which the view is handed and changes. And the address of what a
 * view shows, and the other way.
 */

import type { Route } from '$lib/state/router.svelte';
import type { FilesLook, FilesShown, Filters, ReferencesShown } from '$lib/api/arrangement';

/** How far a list is scrolled. Of a class, so that `$state` leaves it as it is: a list tells nobody that it is scrolled. */
class Scrolled {
  top = 0;
}

export const noFilters: Filters = { kinds: [], publisher: '', from: null, to: null };

export const referencesAtFirst = (): ReferencesShown => ({
  collection: null,
  selection: [],
  wanted: null,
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
  wanted: null,
  viewing: false,
  query: '',
  kind: 'all',
  unassignedOnly: false,
  searchAll: false,
  scroll: new Scrolled(),
});

type ReferencesRoute = Extract<Route, { view: 'library' }>;
type FilesRoute = Extract<Route, { view: 'files' }>;

/** What an address names of what is selected: one thing, where one is selected alone or is to be. */
const oneOf = (shown: { selection: string[]; wanted: string | null }) =>
  shown.wanted ?? (shown.selection.length === 1 ? shown.selection[0] : undefined);

export const referencesPlace = (shown: ReferencesShown): ReferencesRoute => ({
  view: 'library',
  collection: shown.collection ?? undefined,
  entry: oneOf(shown),
});

export const filesPlace = (shown: FilesShown): FilesRoute => ({
  view: 'files',
  folder: (!shown.type && shown.folder) || undefined,
  type: shown.type ?? undefined,
  file: oneOf(shown),
});

/** A view of the references goes to a place: what it was left with otherwise, it keeps. */
export function referencesTo(shown: ReferencesShown, place: ReferencesRoute) {
  shown.collection = place.collection ?? null;
  shown.selection = [];
  shown.wanted = place.entry ?? null;
  shown.reading = null;
}

/** And one of the files. */
export function filesTo(shown: FilesShown, place: FilesRoute) {
  shown.folder = place.folder ?? null;
  shown.type = place.type ?? null;
  shown.selection = [];
  shown.wanted = place.file ?? null;
  shown.viewing = false;
}
