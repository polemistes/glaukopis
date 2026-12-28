/**
 * The settings of a numbering, asked for from anywhere in the window: from the menu of a number, from that of the text, or
 * where a new one is made. The window shows what is asked once (`NumberingHost.svelte`).
 */

import type { Step } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';

/** A numbering whose settings are shown. */
export interface NumberingAsked {
  project: Project;
  /** The document. */
  at: string;
  /** The element that it is asked for at: it belongs to this, or to one over it, or to the type of the document. */
  element: string;
  id: string;
}

/** A numbering that is to be made. */
export interface NewNumberingAsked {
  project: Project;
  /** The document. */
  at: string;
  /** The element that it is to belong to, where nothing else is chosen. */
  element: string;
  /** It is to hold for these paragraphs alone. */
  paragraphs?: { element: string; steps: Step[] }[];
  /** The kinds that it is to count, with `TABLES` among them where they stand in a table. */
  kinds?: string[];
}

class NumberingUi {
  asked = $state.raw<NumberingAsked | null>(null);
  /** What is asked of a new one. */
  made = $state.raw<NewNumberingAsked | null>(null);
}

export const numberingUi = new NumberingUi();

/** Opens the settings of a numbering. Each change of them holds at once. */
export function askNumbering(ask: NumberingAsked) {
  numberingUi.asked = ask;
}

/** Opens the settings of a new one, which is there once it is added. */
export function askNewNumbering(ask: NewNumberingAsked) {
  numberingUi.made = ask;
}
