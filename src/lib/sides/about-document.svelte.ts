/**
 * The window Document properties, called Properties where it is asked for an
 * element within the document: what an element's document says of itself, its
 * details, its type (what you are writing, its template), the numberings of
 * its text, its reference style, its language and the checklist of what is required of it, as it is
 * asked for from anywhere in the window: from its button in the row over the
 * text, from the menu of an element and that of a document in the list, and
 * by its keys. The window mounts it once (`ProjectDialogs.svelte`).
 */

import { t } from '$lib/i18n';
import { PROJECT } from '$lib/project/model/types';
import type { Project } from '$lib/project/model/project.svelte';

/** The parts of the window, as they stand down its left. */
export type AboutSection = 'details' | 'type' | 'numbering' | 'style' | 'language' | 'checklist';

export const ABOUT_SECTIONS: readonly AboutSection[] = [
  'details',
  'type',
  'numbering',
  'style',
  'language',
  'checklist',
];

/** What the window is called: *Document properties* where it is of the document, *Properties* where it is of an element in it. */
export const aboutTitle = (at: string) =>
  t(at === PROJECT ? 'about-window' : 'about-window-element');

export interface AboutDocumentRequest {
  /** The project the element is of: that of the pane that asked. */
  project: Project;
  /** The element whose document it is. */
  at: string;
  /** The part of the window to open at; the details where nothing is said. */
  section?: AboutSection;
}

class AboutDocumentUi {
  /** What the window is asked for; nothing while it is closed. */
  request = $state.raw<AboutDocumentRequest | null>(null);
  /** The project, by its id, whose document whole it is asked for once the project is open: the view of the projects opens it then. */
  wanted = $state<string | null>(null);

  open(request: AboutDocumentRequest) {
    this.request = request;
  }

  close() {
    this.request = null;
  }
}

export const aboutDocumentUi = new AboutDocumentUi();
