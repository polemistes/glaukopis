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

import type { Edit, FileView } from '$lib/api/files';
import { t } from '$lib/i18n';
import { router, type Route } from '$lib/state/router.svelte';
import { toasts } from '$lib/ui/toast.svelte';
import { fileEnding } from '$lib/util/file-name';
import { showFile } from '$lib/viewer/show';
import { editAll, imagesOfStackOf } from './edit-all.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { isUnlisted } from '$lib/project/elsewhere';
import { groupOf, nameOf, ofPixels } from './elements';
import { intoLibraryOf } from './library';
import { replaceByHalves } from './splitting';

/** Whether the picture of this element can be edited: it is a picture of pixels, not a drawing. */
export function canEditImage(project: Project, id: string): boolean {
  return ofPixels(project.pictureOf(id));
}

/** What is being edited, and where it came from. */
interface Under {
  /** The tree it is in. */
  project: Project;
  /** The element whose picture is edited. */
  snippet: string;
  /** The file the snippet showed, which the side is to show. */
  file: string;
  /** Where the window was when editing was asked for. */
  back: Route;
  /** Whether a side has begun to edit it. */
  begun: boolean;
  /** How many images of pixels lie in the stack it lies in, at every depth; none where it lies in no stack. */
  stackImages: number;
}

class SnippetImageEdit {
  now = $state<Under | null>(null);

  /** Opens the image of a snippet in a side, to be edited there. */
  begin(project: Project, id: string) {
    const image = project.pictureOf(id);
    if (this.now || !image || !canEditImage(project, id)) return;
    this.now = {
      project,
      snippet: id,
      file: image.hash,
      back: $state.snapshot(router.route),
      begun: false,
      stackImages: imagesOfStackOf(project, id).length,
    };
    showFile(image.hash);
  }

  /** What the button that keeps for all says: in Snippets, in the stack; in a project, under the element the picture stands under, by its name. */
  get keepAllLabel(): string {
    const now = this.now;
    if (!now || isUnlisted(now.project)) return t('viewer-edit-keep-all');
    const group = groupOf(now.project, now.snippet);
    return t('pictures-keep-all-under', { name: group ? nameOf(now.project, group) : '' });
  }

  /** Whether the edit can be kept for all in the stack: the snippet lies in a stack with more than one image of pixels. */
  get keepsForAll(): boolean {
    return (this.now?.stackImages ?? 0) > 1;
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
    const project = now.project;
    await intoLibraryOf(project, [made.hash]);
    if (project.closed || !project.pictureOf(now.snippet)) return;
    project.checkpoint();
    project.setPicture(
      now.snippet,
      { hash: made.hash, extension: fileEnding(made.name), name: made.name },
      { words: false },
    );
    project.checkpoint();
    this.#back(now);
    toasts.show({
      kind: 'ok',
      message: t('notebook-image-edited'),
      action: { label: t('common-undo'), run: () => project.undo() },
    });
  }

  /**
   * The edit was kept as two images, in the order they are to be read (the
   * plan of the pages of a scan, stage 4): the snippet becomes two in its
   * place, one step of undo, and the window comes back to the first of them,
   * which says so with Undo. The words read in the image are not carried.
   */
  async keptSplit(halves: readonly [FileView, FileView]) {
    const now = this.now;
    this.now = null;
    if (!now) return;
    const project = now.project;
    await intoLibraryOf(
      project,
      halves.map((h) => h.hash),
    );
    if (project.closed) return;
    const made = replaceByHalves(project, now.snippet, halves);
    if (!made) return;
    this.#back(now, made[0]);
    toasts.show({
      kind: 'ok',
      message: t('notebook-image-split'),
      action: { label: t('common-undo'), run: () => project.undo() },
    });
  }

  /**
   * The edit is kept for every image of the stack: the core edits them one
   * after another, and the picture of each snippet is replaced, one step of
   * undo; the window comes back to the snippet, and says how many, with
   * Undo. Whether it was kept: where it was stopped or failed nothing is
   * changed, and the editing goes on.
   */
  async keptForAll(snippet: string, edit: Edit): Promise<boolean> {
    const now = this.now;
    if (!now || now.snippet !== snippet) return false;
    const project = now.project;
    const done = await editAll.run(project, snippet, edit);
    if (!done) return false;
    this.now = null;
    this.#back(now);
    toasts.show({
      kind: 'ok',
      message: t('notebook-edit-all-done', { count: done.edited }),
      detail: done.left ? t('notebook-edit-all-left', { count: done.left }) : undefined,
      action: { label: t('common-undo'), run: () => project.undo() },
    });
    return true;
  }

  #back(now: Under, snippet = now.snippet) {
    router.go(now.back.view === 'notebook' ? { view: 'notebook', note: snippet } : now.back);
  }
}

export const snippetImageEdit = new SnippetImageEdit();
