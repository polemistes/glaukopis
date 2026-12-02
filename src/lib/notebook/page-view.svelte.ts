/**
 * How the page of the notebook is looked at, kept on this computer as one
 * setting (`notebookView`): the folder in view or all snippets, the stack opened
 * alone where one is, the tags that are on, whether Snippets is shown as a list or as its one surface
 * (`docs/plans/the-surface-anew-with-stacks-and-folders.md`, part 3) with where the surface was looked
 * at, what the list is sorted by and which way, and how wide the list and the snippet beside the
 * surface are, each within the limits of a column. The folders and the stacks themselves stand in the list
 * at the left (record 0159), which chooses among them through this; while the program runs, it asks the
 * page through this to bring a folder's frame into view, and gives it the menu of a folder.
 */
import { within, type Limits } from '$lib/library/columns.svelte';
import { settings, type NotebookViewSettings } from '$lib/state/settings.svelte';
import type { Camera } from '$lib/ui/camera';
import type { MenuItem } from '$lib/ui/menu.svelte';

export const LIST: Limits = { width: 320, min: 220, max: 640 };
export const SNIPPET: Limits = { width: 460, min: 320, max: 900 };

/** How Snippets is shown. */
export type BoxMode = 'surface' | 'list';

/** A folder asked to be brought into view on the surface (none: all of them), told apart by its turn. */
let asked = $state<{ box: string | null; turn: number }>({ box: null, turn: 0 });
/** The menu of a folder, as the list at the left has it. */
let folderMenu: ((id: string) => MenuItem[]) | null = null;

function current(): NotebookViewSettings {
  return settings.value.notebookView;
}

function change(c: Partial<NotebookViewSettings>) {
  settings.set('notebookView', { ...$state.snapshot(current()), ...c });
}

export const pageView = {
  /** The box in view as it was kept; null for all snippets. */
  get box(): string | null {
    return current().box;
  },
  /** The stack opened alone, as it was kept; null where none is. */
  get stack(): string | null {
    return current().stack;
  },
  /** The tags that are on, as they were kept. */
  get tags(): string[] {
    return current().tags;
  },
  /** How Snippets is shown: as its surface, unless it was last shown as a list. */
  get mode(): BoxMode {
    return current().asList ? 'list' : 'surface';
  },
  /** What the list is sorted by: when each was collected, or its name. */
  get sortBy(): 'made' | 'name' {
    return current().sortBy;
  },
  /** Whether the list is sorted the other way: the newest first, or by name from Z to A. */
  get descending(): boolean {
    return current().descending;
  },
  /** How a stack opened alone is looked at: as a stack, as text or as a diagram. */
  get stackAs(): 'stack' | 'text' | 'diagram' {
    return current().stackAs;
  },
  setStackAs(as: 'stack' | 'text' | 'diagram') {
    if (as !== current().stackAs) change({ stackAs: as });
  },
  /** Where the surface was looked at; none where it never was. */
  get camera(): Camera | null {
    return current().camera;
  },
  /** The folder last asked to be brought into view, and its turn. */
  get asked(): { box: string | null; turn: number } {
    return asked;
  },
  /** Asks the page to bring a folder's frame into view, or all of them. */
  bring(box: string | null) {
    asked = { box, turn: asked.turn + 1 };
  },
  /** The menu of a folder, as the list at the left gives it. */
  folderMenu(id: string): MenuItem[] {
    return folderMenu?.(id) ?? [];
  },
  /** Given by the list at the left, while it is shown. */
  giveFolderMenu(menu: ((id: string) => MenuItem[]) | null) {
    folderMenu = menu;
  },

  setBox(box: string | null) {
    if (box !== current().box) change({ box });
  },
  /** Opens a stack alone, in its box; with none, the stack opened alone is left. */
  setStack(stack: string | null, box?: string | null) {
    const now = current();
    if (stack === now.stack && (box === undefined || box === now.box)) return;
    change(box === undefined ? { stack } : { stack, box });
  },
  /** Sorts by when each was collected, or by name: the newest first, or from A to Z, unless the way is given. */
  setSort(sortBy: 'made' | 'name', descending = sortBy === 'made') {
    const now = current();
    if (sortBy !== now.sortBy || descending !== now.descending) change({ sortBy, descending });
  },
  setTags(tags: string[]) {
    change({ tags: [...tags] });
  },
  setMode(mode: BoxMode) {
    if (mode !== this.mode) change({ asList: mode === 'list' });
  },
  setCamera(camera: Camera) {
    const was = current().camera;
    if (was && was.cx === camera.cx && was.cy === camera.cy && was.k === camera.k) return;
    change({ camera: { ...camera } });
  },

  get list(): number {
    return within(current().list, 0, LIST);
  },
  get snippet(): number {
    return within(current().note, 0, SNIPPET);
  },
  /** The list after a drag: rightwards widens it. */
  moveList(dx: number) {
    change({ list: within(this.list, dx, LIST) });
  },
  /** The snippet beside the surface after a drag: leftwards widens it. */
  moveSnippet(dx: number) {
    change({ note: within(this.snippet, -dx, SNIPPET) });
  },
  resetList() {
    change({ list: LIST.width });
  },
  resetSnippet() {
    change({ note: SNIPPET.width });
  },
};
