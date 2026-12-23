/**
 * The pane of the window beside the sides: the document pane,
 * which shows the document of the active side. Its
 * state is the window's, kept with its arrangement, not a project's.
 */

import { paneParts, type PaneParts } from './sides.svelte';
import { type Arrangement, type DocumentTab } from '$lib/api/arrangement';

export class Panes {
  /** Whether the document pane is open. */
  document = $state(false);
  /** What the document pane shows, and shows when it is opened again. */
  tab = $state<DocumentTab>('references');
  /** Whether the marks of whitespace are shown in the texts. */
  marks = $state(true);
  /** The width of the document pane, in pixels; nought for what is given. */
  documentWidth = $state(0);

  toggleDocument() {
    this.document = !this.document;
  }

  /** Opens the document pane at a tab; with `toggle`, closes it where it shows that tab already. */
  showTab(tab: DocumentTab, toggle = false) {
    if (toggle && this.document && this.tab === tab) {
      this.document = false;
      return;
    }
    this.tab = tab;
    this.document = true;
  }

  /** The parts of the arrangement the panes hold. */
  parts(): PaneParts {
    return {
      document: this.document,
      tab: this.tab,
      marks: this.marks,
      documentWidth: this.documentWidth,
    };
  }

  /** Takes the panes as they were kept. */
  take(kept: Partial<Arrangement> | null | undefined) {
    const p = paneParts(kept);
    this.document = p.document;
    this.tab = p.tab;
    this.marks = p.marks;
    this.documentWidth = p.documentWidth;
  }
}

export const panes = new Panes();
