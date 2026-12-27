/**
 * The export of a document, asked for from the bar of a side and by its key:
 * the dialog of
 * the kinds of file is shown over the window for the document of the side.
 * The window mounts it once (`ProjectDialogs.svelte`).
 */

import type { Target } from '$lib/api/documents';
import type { Project } from '$lib/project/model/project.svelte';
import { testHook } from '$lib/shell/testing';

export interface ExportRequest {
  /** The project the document is of: that of the side that asked. */
  project: Project;
  /** Its id, by which the core knows the making of its documents. */
  projectId: string;
  /** The element whose branch is the document: that of the side. */
  at: string;
  /** The side that asked, whose pages a page of the document is shown in. */
  side?: string;
  /** The kind of file that is chosen as the dialog opens; Word where nothing is said. */
  kind?: Target;
}

/** The kind of file that is chosen for a side by what it shows: the PDF, which is the pages, from the pages. */
export const kindFor = (mode: string | undefined): Target | undefined =>
  mode === 'pages' ? 'pdf' : undefined;

class ExportUi {
  /** What the dialog is asked for; nothing while it is closed. */
  request = $state.raw<ExportRequest | null>(null);

  open(request: ExportRequest) {
    this.request = request;
  }

  close() {
    this.request = null;
  }
}

export const exportUi = new ExportUi();

/**
 * Where the dialog is to write the next file it is asked for without asking
 * the system: the e2e scripts say so, where the system's dialog cannot be
 * answered. Taken once.
 */
export const asked = { path: null as string | null };

testHook('__glaukopisExportTo', (path: string) => (asked.path = path));
