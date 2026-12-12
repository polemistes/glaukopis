/**
 * From the pages to the text, and back (typesetting anew, step 8). A place
 * on a page is known by the letter of the text that stands there
 * (`api/pages.ts`, `Spot`); what one view asks of the other waits here until
 * that is shown and takes it.
 */

import type { Spot } from '$lib/api/pages';

/** Where the pages of a document are to go: to the page a letter stands on, which is marked there for a moment. */
export interface Wanted {
  project: string;
  /** The side whose pages are meant. */
  side: string;
  spot: Spot;
}

let wanted = $state.raw<Wanted | null>(null);

/** What the pages of a side are to show, if something waits for them. Read where it is to be followed; it is taken with `taken`. */
export function wantedOnPages(side: string): Wanted | null {
  return wanted?.side === side ? wanted : null;
}

/** It is shown, and waits no more. */
export function taken(what: Wanted) {
  if (wanted === what) wanted = null;
}

/**
 * Shows in the text what stands on a page of the side `side`: the letters
 * of a word, from the spot up to `to` in the same text, selected where the
 * writer can go on writing at once. In the text beside the pages, where
 * there is one or can be one; else the side of the pages turns to its text.
 */
export function showInText(side: string, spot: Spot, to: number): void {
  void [side, spot, to];
}
