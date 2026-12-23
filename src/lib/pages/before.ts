/**
 * The small door of the pages: what is asked before any of them are shown. It
 * loads nothing of the pages until something of them is wanted, so that a
 * window that never shows any, as that of a snippet and the phone, does not
 * wait for them as it starts. All else is in `index.ts`.
 */

import { showsLooks } from '$lib/sides/looks';

/** Mounts the page of the window that shows the pages of a document by themselves. */
export const mountPagesWindow = (target: HTMLElement) =>
  import('./window/mount').then((page) => page.mountPagesWindow(target));

// How a kind looks is shown on the pages, in the panel of everything about it.
showsLooks((project, kind) =>
  import('./going.svelte').then((going) => going.lookOfKind(project, kind)),
);
