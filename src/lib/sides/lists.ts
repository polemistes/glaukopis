/**
 * What a view of the references shows from the start, and what one of the files does: an object for
 * each view, with all that it shows, which the view is handed and changes. And the address of what a
 * view shows, and the other way.
 */

import { FILE_TYPES, type Route } from '$lib/state/router.svelte';
import { filesViewOf } from '$lib/state/settings.svelte';
import type {
  FilesLook,
  FilesShown,
  Filters,
  ReferencesShown,
  SortKey,
} from '$lib/api/arrangement';

/** How far a list is scrolled. Of a class, so that `$state` leaves it as it is: a list tells nobody that it is scrolled. */
class Scrolled {
  top: number;
  constructor(top = 0) {
    this.top = top;
  }
}

const SORT_KEYS: readonly SortKey[] = ['authors', 'year', 'title', 'added', 'modified'];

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

/** Another of the same, for a view of its own: with the search, the filters and the order it has now. */
export const referencesLike = (shown: ReferencesShown): ReferencesShown => ({
  ...shown,
  selection: [...shown.selection],
  filters: { ...shown.filters, kinds: [...shown.filters.kinds] },
  scroll: new Scrolled(shown.scroll.top),
});

export const filesLike = (shown: FilesShown): FilesShown => ({
  ...shown,
  selection: [...shown.selection],
  columns: shown.columns.map((column) => ({ ...column })),
  scroll: new Scrolled(shown.scroll.top),
});

/**
 * What is kept of a view from one start to the next: all but what was searched for, how far the list
 * was scrolled, and a selection of several. It does not read the search, which is typed.
 */
export const referencesKept = ({
  collection,
  selection,
  reading,
  filters,
  sortKey,
  descending,
}: ReferencesShown) => ({
  collection,
  selection: selection.length === 1 ? [...selection] : [],
  reading,
  filters: { ...filters, kinds: [...filters.kinds] },
  sortKey,
  descending,
});

export const filesKept = (shown: FilesShown) => ({
  mode: shown.mode,
  size: shown.size,
  sort: shown.sort,
  descending: shown.descending,
  below: shown.below,
  columns: shown.columns.map((column) => ({ ...column })),
  folder: shown.folder,
  type: shown.type,
  selection: shown.selection.length === 1 ? [...shown.selection] : [],
  viewing: shown.viewing,
  kind: shown.kind,
  unassignedOnly: shown.unassignedOnly,
  searchAll: shown.searchAll,
});

const words = (kept: unknown): string[] =>
  Array.isArray(kept) ? kept.filter((one): one is string => typeof one === 'string') : [];
const word = (kept: unknown): string | null => (typeof kept === 'string' && kept ? kept : null);
const object = (kept: unknown) =>
  (kept && typeof kept === 'object' ? kept : {}) as Record<string, unknown>;

/** What was kept of a view, read with care: what is not as it should be is as from the start. */
export function readReferences(kept: unknown): ReferencesShown {
  const k = object(kept);
  const f = object(k.filters);
  const year = (n: unknown) => (typeof n === 'number' && Number.isInteger(n) ? n : null);
  return {
    ...referencesAtFirst(),
    collection: word(k.collection),
    selection: words(k.selection),
    reading: word(k.reading),
    filters: {
      kinds: words(f.kinds),
      publisher: word(f.publisher) ?? '',
      from: year(f.from),
      to: year(f.to),
    },
    sortKey: SORT_KEYS.find((key) => key === k.sortKey) ?? 'authors',
    descending: k.descending === true,
  };
}

export function readFiles(kept: unknown): FilesShown {
  const k = object(kept);
  return {
    ...filesAtFirst(filesViewOf(kept)),
    folder: word(k.folder),
    type: FILE_TYPES.find((type) => type === k.type) ?? null,
    selection: words(k.selection),
    viewing: k.viewing === true,
    kind: FILE_TYPES.find((type) => type === k.kind) ?? 'all',
    unassignedOnly: k.unassignedOnly === true,
    searchAll: k.searchAll === true,
  };
}

export type ReferencesRoute = Extract<Route, { view: 'library' }>;
export type FilesRoute = Extract<Route, { view: 'files' }>;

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
