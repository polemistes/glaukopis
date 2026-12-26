/**
 * A document printed as a booklet, asked for beside Print: the dialog that
 * asks how (`BookletDialog.svelte`) is shown over the window for the document
 * of a side. The window mounts it once (`ProjectDialogs.svelte`).
 */

import type { Project } from '$lib/project/model/project.svelte';
import { testHook } from '$lib/shell/testing';
import { settings } from '$lib/state/settings.svelte';
import type { Printing } from './booklet';

export interface BookletRequest {
  /** The project the document is of: that of the side that asked. */
  project: Project;
  /** Its id, by which the pages printed are made. */
  projectId: string;
  /** The element whose branch is the document: that of the side. */
  at: string;
  /** The side that asked, whose pages a page of the document is shown in. */
  side?: string;
}

class BookletUi {
  /** What the dialog is asked for; nothing while it is closed. */
  request = $state.raw<BookletRequest | null>(null);
  /**
   * Whether the printer prints on both sides of a sheet or on one, as it was
   * said last on this computer: it is the printer's, not the document's.
   */
  get printer(): Exclude<Printing, 'backs'> {
    return settings.value.printerSides;
  }

  set printer(sides: Exclude<Printing, 'backs'>) {
    settings.set('printerSides', sides);
  }

  open(request: BookletRequest) {
    this.request = request;
  }

  close() {
    this.request = null;
  }
}

export const bookletUi = new BookletUi();

/**
 * Where the next sides printed go, to a PDF with no dialog: the e2e scripts
 * say so, where the system's dialog cannot be answered. Taken once.
 */
export const bookletTo = { path: null as string | null };

testHook('__glaukopisBookletTo', (path: string) => (bookletTo.path = path));
