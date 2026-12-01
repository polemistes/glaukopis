/**
 * How the page of the notebook is looked at, kept on this computer as one
 * setting (`notebookView`): the box in view or all snippets, the stack opened
 * alone where one is, the tags that are on, each box as a list or as its surface with where its surface was
 * looked at, what the list is sorted by and which way, and how wide the list and the snippet beside the
 * surface are, each within the limits of a column. The folders and the stacks themselves stand in the list
 * at the left (record 0159), which chooses among them through this.
 */
import { within, type Limits } from '$lib/library/columns.svelte';
import { settings, type NotebookViewSettings } from '$lib/state/settings.svelte';
import type { Camera } from '$lib/ui/camera';

export const LIST: Limits = { width: 320, min: 220, max: 640 };
export const SNIPPET: Limits = { width: 460, min: 320, max: 900 };

/** How a box is shown. */
export type BoxMode = 'surface' | 'list';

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
  /** How a box is shown: as its surface, unless it was last shown as a list. */
  modeOf(box: string): BoxMode {
    return current().boxes[box]?.list ? 'list' : 'surface';
  },
  /** What the list is sorted by: when each was collected, or its name. */
  get sortBy(): 'made' | 'name' {
    return current().sortBy;
  },
  /** Whether the list is sorted the other way: the newest first, or by name from Z to A. */
  get descending(): boolean {
    return current().descending;
  },
  /** Where the surface of a box was looked at; none where it never was. */
  cameraOf(box: string): Camera | null {
    return current().boxes[box]?.camera ?? null;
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
  setMode(box: string, mode: BoxMode) {
    if (mode === this.modeOf(box)) return;
    const boxes = $state.snapshot(current().boxes);
    boxes[box] = { list: mode === 'list', camera: boxes[box]?.camera ?? null };
    change({ boxes });
  },
  setCamera(box: string, camera: Camera) {
    const was = current().boxes[box]?.camera;
    if (was && was.cx === camera.cx && was.cy === camera.cy && was.k === camera.k) return;
    const boxes = $state.snapshot(current().boxes);
    boxes[box] = { list: boxes[box]?.list ?? false, camera: { ...camera } };
    change({ boxes });
  },
  /** A box deleted: what was kept of it goes. */
  forget(box: string) {
    if (!(box in current().boxes)) return;
    const boxes = $state.snapshot(current().boxes);
    delete boxes[box];
    change({ boxes });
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
