/**
 * The pane at the left: it has three lists, the documents, the collections of the references and the
 * folders of the files, and shows one of them.
 *
 * What the list of projects there keeps while the application runs:
 * which folders are open, and a row it is to put the
 * focus on. And the list itself: whether it is shown and how wide, which
 * is the window's own, since it is a matter of the room the window has:
 * a new window begins as the one it came from has it,
 * and the settings keep it as the last window to close had it, for the
 * next start.
 */

import type { Folder } from '$lib/api/projects';
import { windowNew, type ListPane } from '$lib/api/system';
import { projects } from '$lib/projects/projects.svelte';
import { settings } from '$lib/state/settings.svelte';
import type { Route } from '$lib/state/router.svelte';
import { madeAfterTheFirst } from '$lib/state/window-place';

/**
 * The folders that are closed, by id, and `FAVOURITES` where the
 * favourites are: those folded by hand, and those not unfolded by hand that
 * are not to be open at the start. The favourites are as a folder is:
 * folded at the start unless the writer said otherwise (`favourites`).
 */
export function closedOf(
  folders: readonly Folder[],
  byHand: ReadonlyMap<string, boolean>,
  favourites = false,
) {
  const closed = new Set<string>();
  for (const f of folders) if (!(byHand.get(f.id) ?? f.open === true)) closed.add(f.id);
  if (!(byHand.get(FAVOURITES) ?? favourites)) closed.add(FAVOURITES);
  return closed;
}

class ListUi {
  /**
   * The folders unfolded (true) or folded (false) by hand while the
   * application runs, by id; every other folder is as it says it is to be
   * at the start, folded unless the writer said otherwise.
   */
  byHand = $state(new Map<string, boolean>());

  /** The folders that are closed, by id, and `FAVOURITES` where the favourites are. */
  readonly collapsed = $derived(
    closedOf(projects.folders, this.byHand, settings.value.favouritesUnfolded),
  );

  toggle(id: string) {
    this.byHand = new Map(this.byHand).set(id, this.collapsed.has(id));
  }

  /** Whether the surfaces are shown under their row: as it was put by hand, else as it is to be at the start. */
  readonly surfacesUnfolded = $derived(
    this.byHand.get(SURFACES) ?? settings.value.surfacesUnfolded,
  );

  /** Folds the row of the surfaces, or unfolds it, by hand. */
  foldSurfaces(unfolded: boolean) {
    if (unfolded !== this.surfacesUnfolded)
      this.byHand = new Map(this.byHand).set(SURFACES, unfolded);
  }

  /** Folds everything, or unfolds everything. */
  setAll(open: boolean) {
    this.byHand = new Map(
      [FAVOURITES, ...projects.folders.map((f) => f.id)].map((id) => [id, open]),
    );
  }

  /**
   * A row the list is to select and put the focus on once it is drawn, by
   * its key there (`p:<project>`): asked for by `toList`.
   */
  focusRow = $state<string | null>(null);

  /**
   * What the field at the top of the list does: it searches
   * what is written in the projects, or it finds a project by its name.
   * The words are those of the search through everything in both.
   */
  field = $state<'texts' | 'names'>('texts');

  /** Whether the field is to take the cursor once the list is drawn: asked for by `toSearch`. */
  fieldAsked = $state(false);

  /** Whether the row that is marked is to take the focus, else the first: asked for by `toMarked`. */
  markedAsked = $state(false);

  /** Opens the folders given, so that what is in them is seen. */
  reveal(ids: (string | null)[]) {
    if (!ids.some((id) => id && this.collapsed.has(id))) return;
    const next = new Map(this.byHand);
    for (const id of ids) if (id) next.set(id, true);
    this.byHand = next;
  }
}

export const listUi = new ListUi();

/** How wide the pane of projects is when nothing else is said, and how narrow and wide it may be dragged. */
export const PANE_WIDTH = 240;
export const PANE_MIN = 180;
export const PANE_MAX = 480;

/** The width of the pane after a drag of `dx` pixels, within its limits; a width not known is the given one. */
export function paneWidth(width: number, dx: number): number {
  const from = Number.isFinite(width) && width > 0 ? width : PANE_WIDTH;
  return Math.round(Math.min(PANE_MAX, Math.max(PANE_MIN, from + dx)));
}

/** The lists of the pane. */
export type ListName = 'documents' | 'references' | 'files';

/** The pane at the left of this window: whether it is shown, how wide, and which list it shows. */
class Pane {
  shown = $state(true);
  /** Not kept: a window opens with the list of what it shows. */
  which = $state<ListName>('documents');
  width = $state(PANE_WIDTH);

  /**
   * As it begins: as the window this one came from has it, else as the
   * settings say, which is how the last window to close had it.
   */
  begin() {
    const from = madeAfterTheFirst()?.list;
    this.shown = from?.shown ?? settings.value.projectsList;
    this.width = paneWidth(from?.width ?? settings.value.projectsPaneWidth, 0);
  }

  /** As it is now, for a new window, or for the settings as the window closes. */
  get now(): ListPane {
    return { shown: this.shown, width: this.width };
  }

  /** Kept in the settings, for the next start: done as the window closes. */
  keep() {
    if (settings.value.projectsList !== this.shown) settings.set('projectsList', this.shown);
    if (settings.value.projectsPaneWidth !== this.width)
      settings.set('projectsPaneWidth', this.width);
  }
}

export const listPane = new Pane();

/** A new window beside this one, showing `open` or the start screen, with the list as this window has it. */
export function newWindow(open: string | null = null): Promise<void> {
  return windowNew(open, listPane.now);
}

/** Opens the pane of projects, or closes it, in this window. */
export function toggleProjectsPane() {
  listPane.shown = !listPane.shown;
}

/** Shows one of the lists, and the pane where it was hidden. Nothing else of the window is changed. */
export function showList(which: ListName) {
  listPane.shown = true;
  listPane.which = which;
}

/** To one of the lists, by its key: the row that is marked takes the focus, else the first. */
export function toMarked(which: ListName) {
  showList(which);
  listUi.markedAsked = true;
}

/** The list of what a place shows. */
export function listOf(route: Route): ListName {
  return route.view === 'library' ? 'references' : route.view === 'files' ? 'files' : 'documents';
}

/**
 * To the search through the projects: the list is shown, its
 * field searches what is written, and it takes the cursor.
 */
export function toSearch() {
  showList('documents');
  listUi.field = 'texts';
  listUi.fieldAsked = true;
}

/**
 * Up from the top of a project, into the list: the list is shown
 * where it was hidden, and the project's row takes the focus, so that the
 * keys of the tree go on from there.
 */
export function toList(project: string) {
  showList('documents');
  listUi.focusRow = `p:${project}`;
}

/** What folds the heading of the favourites, kept among the folders that are closed. */
export const FAVOURITES = 'favourites';

/** What folds the row of the surfaces, among what was folded and unfolded by hand. */
export const SURFACES = 'surfaces';
