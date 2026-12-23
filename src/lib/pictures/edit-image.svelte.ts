/**
 * The picture of an element edited (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stage 3):
 * *Edit* on a picture opens it in a side of the window, in the image editor
 * that files have (`viewer/FileSide.svelte`, record 0071), editing begun at
 * once. There *Keep* makes the edited image a new file of the store, made
 * from the first, and the element shows that in the place of the first, in
 * one step of undo; the words read in the first are not carried to it,
 * since they were of the image as it was. The first image stays in the
 * store. Where the editing was begun from is where the window comes back
 * to, whether it was kept or not.
 *
 * What the side knows of it is here: which element's picture is being
 * edited (`snippet`, as the code has called it since the tools were
 * Snippets' alone), and the file it showed. The side begins to edit when it shows that file
 * (`wanted`), and tells here when it has kept (`kept`) or left (`leave`) or
 * been shown something else (`drop`).
 */

import type { Edit, FileView } from '$lib/api/files';
import { t } from '$lib/i18n';
import { router, type Route } from '$lib/state/router.svelte';
import { toasts } from '$lib/ui/toast.svelte';
import { fileEnding } from '$lib/util/file-name';
import { showFile } from '$lib/sides/show';
import { editAll, imagesOfStackOf } from './edit-all.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { groupOf, nameOf, ofPixels } from './elements';
import { intoLibraryOf } from '$lib/notebook/into-library';
import { replaceByHalves } from './splitting';

/** Whether the picture of this element can be edited: it is a picture of pixels, not a drawing. */
export function canEditImage(project: Project, id: string): boolean {
  return ofPixels(project.pictureOf(id));
}

/** What the button that keeps for all says: under the element the picture stands under, by its name. */
export function keepAllLabelOf(project: Project, id: string): string {
  const group = groupOf(project, id);
  return t('pictures-keep-all-under', { name: group ? nameOf(project, group) : '' });
}

/**
 * An edit kept as `made`: it takes the place of the picture, one step of
 * undo, and a message says so with Undo. The words read in the first are
 * not carried to it. Gives whether it was put in place.
 */
export async function putKept(project: Project, id: string, made: FileView): Promise<boolean> {
  await intoLibraryOf(project, [made.hash]);
  if (project.closed || !project.pictureOf(id)) return false;
  project.checkpoint();
  project.setPicture(
    id,
    { hash: made.hash, extension: fileEnding(made.name), name: made.name },
    { words: false },
  );
  project.checkpoint();
  toasts.show({
    kind: 'ok',
    message: t('notebook-image-edited'),
    action: { label: t('common-undo'), run: () => project.undo() },
  });
  return true;
}

/** An edit kept as two images: the picture becomes two in its place, one step of undo, said with Undo. Gives the two. */
export async function putSplit(
  project: Project,
  id: string,
  halves: readonly [FileView, FileView],
): Promise<[string, string] | null> {
  await intoLibraryOf(
    project,
    halves.map((h) => h.hash),
  );
  if (project.closed) return null;
  const made = replaceByHalves(project, id, halves);
  if (!made) return null;
  toasts.show({
    kind: 'ok',
    message: t('notebook-image-split'),
    action: { label: t('common-undo'), run: () => project.undo() },
  });
  return made;
}

/** An edit kept for every picture of the stack: one step of undo, said with how many and Undo. Gives whether it was done. */
export async function putForAll(project: Project, id: string, edit: Edit): Promise<boolean> {
  const done = await editAll.run(project, id, edit);
  if (!done) return false;
  toasts.show({
    kind: 'ok',
    message: t('notebook-edit-all-done', { count: done.edited }),
    detail: done.left ? t('notebook-edit-all-left', { count: done.left }) : undefined,
    action: { label: t('common-undo'), run: () => project.undo() },
  });
  return true;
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

  /** Whether a picture is being edited: another is not begun. */
  get busy(): boolean {
    return !!this.now;
  }

  /** Opens the picture of an element to be edited, in a side. */
  begin(project: Project, id: string) {
    const image = project.pictureOf(id);
    if (this.busy || !image || !canEditImage(project, id)) return;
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

  /** What the button that keeps for all says, for what is edited in a side. */
  get keepAllLabel(): string {
    const now = this.now;
    return now ? keepAllLabelOf(now.project, now.snippet) : t('viewer-edit-keep-all');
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

  /** The editing is left, or never began: back to where it was asked for. */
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
   * The edit was kept as `made`: it takes the place of the element's
   * picture, one step of undo, and the window comes back to where the
   * editing was asked for, which is said with Undo.
   */
  async kept(made: FileView) {
    const now = this.now;
    this.now = null;
    if (!now) return;
    if (await putKept(now.project, now.snippet, made)) this.#back(now);
  }

  /**
   * The edit was kept as two images, in the order they are to be read (the
   * plan of the pages of a scan, stage 4): the element becomes two in its
   * place, one step of undo, and the window comes back to where the editing
   * was asked for, which is said with Undo. The words read in the image are
   * not carried.
   */
  async keptSplit(halves: readonly [FileView, FileView]) {
    const now = this.now;
    this.now = null;
    if (!now) return;
    const made = await putSplit(now.project, now.snippet, halves);
    if (made) this.#back(now);
  }

  /**
   * The edit is kept for every image of the group: the core edits them one
   * after another, and the picture of each element is replaced, one step of
   * undo; the window comes back to where the editing was asked for, and says
   * how many, with Undo. Whether it was kept: where it was stopped or failed nothing is
   * changed, and the editing goes on.
   */
  async keptForAll(snippet: string, edit: Edit): Promise<boolean> {
    const now = this.now;
    if (!now || now.snippet !== snippet) return false;
    if (!(await putForAll(now.project, snippet, edit))) return false;
    this.now = null;
    this.#back(now);
    return true;
  }

  #back(now: Under) {
    router.go(now.back);
  }
}

export const snippetImageEdit = new SnippetImageEdit();
