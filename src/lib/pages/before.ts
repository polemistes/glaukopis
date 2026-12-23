/**
 * The small door of the pages: what is asked before any of them are shown. It
 * loads nothing of the pages until something of them is wanted, so that a
 * window that never shows any, as that of a snippet and the phone, does not
 * wait for them as it starts. All else is in `index.ts`.
 */

import type { KindOf } from './ways';

/** Whether this window is the one that shows the pages of a document by themselves. */
export { isPagesWindow } from './window/between';
/** What such a window shows: a document, and where its pages are to stand. */
export type { Shown } from './window/between';
/** A place on a page, and how large the pages are shown: what a project keeps of where its pages were left. */
export type { Place, Zoom } from './laid';

/** Mounts the page of that window. */
export const mountPagesWindow = (target: HTMLElement) =>
  import('./window/mount').then((page) => page.mountPagesWindow(target));

/** Shows how a kind of paragraph or of words looks on the pages of a project, in the panel of everything about it. */
export const lookOfKind = (project: string, kind: KindOf): Promise<void> =>
  import('./going.svelte').then((going) => going.lookOfKind(project, kind));
