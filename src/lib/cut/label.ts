/**
 * Which page a window shows: a window the shell labels `cut-<n>` marks a
 * part of the screen (record 0164), whose page is `mount.ts`. Kept apart
 * from the page itself, so that knowing which loads neither.
 */

import { getCurrentWindow } from '@tauri-apps/api/window';
import { inTauri } from '$lib/api/backend';

/** What the shell labels every window that marks by, with its number after it (`CUT_WINDOW` in `src-tauri/src/cut.rs`). */
export const CUT_WINDOW = 'cut';

/** Whether a window so labelled marks a part of the screen. */
export const isCutLabel = (label: string) => /^cut-\d+$/.test(label);

/** Whether the page is that of a window that marks. */
export function isCutWindow(): boolean {
  if (!inTauri) return false;
  try {
    return isCutLabel(getCurrentWindow().label);
  } catch {
    return false;
  }
}
