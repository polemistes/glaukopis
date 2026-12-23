/**
 * The window that shows the pages of a document by themselves: the shell makes it, and tells its page by a
 * script run before it what it is to show.
 */

import type { Shown } from '$lib/api/pages';

/** What the page of the window is told before it runs: the window it belongs to, and what it is to show. */
export interface MadeWith {
  of: string;
  shown: Shown;
}

/** What this window was made to show, where it is one of pages; nothing otherwise. */
export function madeWith(): MadeWith | null {
  const made = (window as { __glaukopisPagesWindow?: Partial<MadeWith> }).__glaukopisPagesWindow;
  const { of, shown } = made ?? {};
  return typeof of === 'string' &&
    typeof shown?.project === 'string' &&
    typeof shown.at === 'string'
    ? { of, shown }
    : null;
}

/** Whether this is a window of pages. */
export const isPagesWindow = () => madeWith() !== null;
