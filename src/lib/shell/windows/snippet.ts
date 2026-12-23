/**
 * Which page a window shows: the window the shell labels `note` is the
 * window of a snippet, whose page is `notebook/window/mount.ts`; every other is
 * the application's. Kept apart from the page itself, so that knowing
 * which loads neither.
 */

import { getCurrentWindow } from '@tauri-apps/api/window';
import { inTauri } from '$lib/api/backend';

/** The label the shell gives the window of a snippet (`SNIPPET_WINDOW` in `src-tauri/src/lib.rs`). */
export const SNIPPET_WINDOW = 'note';

/** Whether the page is that of the window of a snippet. */
export function isSnippetWindow(): boolean {
  if (!inTauri) return false;
  try {
    return getCurrentWindow().label === SNIPPET_WINDOW;
  } catch {
    return false;
  }
}
