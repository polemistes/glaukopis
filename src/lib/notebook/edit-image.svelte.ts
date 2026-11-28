/**
 * The image of an image snippet edited (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stage 3):
 * *Edit* on the snippet opens its image in a side of the window in the image
 * editor that files have (`viewer/FileSide.svelte`, record 0071), editing
 * begun at once. There *Keep* makes the edited image a new file of the store,
 * made from the first, and the snippet shows that in the place of the first,
 * in one step of undo of Snippets; the words read in the first are not
 * carried to it, since they were of the image as it was. The first image
 * stays in the store. Where the editing was begun from is where it comes back
 * to, to the snippet, whether it was kept or not.
 *
 * What the side knows of it is here: which snippet is being edited, and the
 * file it showed. The side begins to edit when it shows that file
 * (`wanted`), and tells here when it has kept (`kept`) or left (`leave`) or
 * been shown something else (`drop`).
 */

import type { FileView } from '$lib/api/files';
import { t } from '$lib/i18n';
import { router, type Route } from '$lib/state/router.svelte';
import { toasts } from '$lib/ui/toast.svelte';
import { fileEnding } from '$lib/util/file-name';
import { showFile } from '$lib/viewer/show';
import type { Notebook } from './model/notebook.svelte';
import { theNotebook } from './open.svelte';

/** Whether the image of this snippet can be edited: an image of pixels, not a drawing. */
export function canEditImage(notebook: Notebook, id: string): boolean {
  const snippet = notebook.snippets.get(id);
  return (
    snippet?.kind === 'image' && !!snippet.image && snippet.image.extension.toLowerCase() !== 'svg'
  );
}

/** What is being edited, and where it came from. */
interface Under {
  /** The snippet whose image is edited. */
  snippet: string;
  /** The file the snippet showed, which the side is to show. */
  file: string;
  /** Where the window was when editing was asked for. */
  back: Route;
  /** Whether a side has begun to edit it. */
  begun: boolean;
}

class SnippetImageEdit {
  now = $state<Under | null>(null);

  /** Opens the image of a snippet in a side, to be edited there. */
  begin(notebook: Notebook, id: string) {
    const image = notebook.snippets.get(id)?.image;
    if (this.now || !image || !canEditImage(notebook, id)) return;
    this.now = { snippet: id, file: image.hash, back: $state.snapshot(router.route), begun: false };
    showFile(image.hash);
  }

  /** The snippet to be edited if a side that shows this file begins to edit now; none if none is, or one has begun. */
  wanted(file: string): string | null {
    const now = this.now;
    return now && !now.begun && now.file === file ? now.snippet : null;
  }

  /** A side has begun to edit it. */
  started() {
    if (this.now) this.now.begun = true;
  }

  /** The editing is left, or never began: back to where it was asked for, to the snippet. */
  leave() {
    const now = this.now;
    this.now = null;
    if (now) this.#back(now);
  }

  /** The side was given something else to show, or went: nothing is edited, and the window is left where it is. */
  drop() {
    this.now = null;
  }

  /**
   * The edit was kept as `made`: it takes the place of the snippet's image,
   * one step of undo, and the window comes back to the snippet, which says
   * so with Undo.
   */
  async kept(made: FileView) {
    const now = this.now;
    this.now = null;
    if (!now) return;
    const notebook = await theNotebook.open();
    if (!notebook.snippets.has(now.snippet)) return;
    notebook.checkpoint();
    notebook.setImage(
      now.snippet,
      { hash: made.hash, extension: fileEnding(made.name), name: made.name },
      { words: false },
    );
    notebook.checkpoint();
    this.#back(now);
    toasts.show({
      kind: 'ok',
      message: t('notebook-image-edited'),
      action: { label: t('common-undo'), run: () => notebook.undo() },
    });
  }

  #back(now: Under) {
    router.go(now.back.view === 'notebook' ? { view: 'notebook', note: now.snippet } : now.back);
  }
}

export const snippetImageEdit = new SnippetImageEdit();
