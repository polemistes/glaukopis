/**
 * One edit to all the images of a stack (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, later stage
 * 8; record 0139). In the image editor opened for an image snippet that lies
 * in a stack with more than one image of pixels in it, **Keep for all in the
 * stack** gives every one of those images, at every depth, the edit that was
 * set on this one: the turns, the flips, the slight turn that straightens,
 * the crop (as fractions, so of each image's own frame) and the colours; no
 * split, which is two pages of one image and not what is done to a stack's.
 *
 * The core edits the images one after another in a process of its own, said
 * in the line at the foot of the window with Stop (`notebook_edit_images`;
 * stopped, it keeps nothing and the editing goes on). Then the picture of
 * each snippet is replaced by the new file in place, as one edit replaces it
 * (`setImage`, the words read in the image not carried), all in one step of
 * undo. The images that could not be edited, a drawing among them, are left
 * as they are, and counted.
 */

import { isBackendError } from '$lib/api/backend';
import type { Edit } from '$lib/api/files';
import { ocrStop, onProgress } from '$lib/api/ocr';
import { notebookEditImages } from '$lib/api/splitting';
import { t } from '$lib/i18n';
import { dialogs } from '$lib/references/references.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { fileEnding } from '$lib/util/file-name';
import { newId } from '$lib/util/id';
import { intoLibraryOf } from '$lib/notebook/into-library';
import type { Project } from '$lib/project/model/project.svelte';
import { groupOf, nameOf, pixelPicturesIn, type Thing } from './elements';

/**
 * The image snippets of pixels in the stack the snippet lies in, at every
 * depth, in the order they are read, no drawing among them; none where the
 * snippet lies in no stack.
 */
export function imagesOfStackOf(project: Project, id: string): Thing[] {
  const group = groupOf(project, id);
  return group ? pixelPicturesIn(project, [group]) : [];
}

/** What came of the edit of the images of a stack. */
export interface EditedAll {
  /** How many snippets had their picture replaced. */
  edited: number;
  /** How many could not be edited, and are as they were. */
  left: number;
}

class EditAll {
  #ticket: string | null = null;

  /**
   * Edits every image of the stack the snippet lies in, one after another,
   * and replaces the picture of each snippet in one step of undo. None where
   * it was stopped or failed, and nothing is changed then.
   */
  async run(project: Project, snippet: string, edit: Edit): Promise<EditedAll | null> {
    const group = groupOf(project, snippet);
    const images = imagesOfStackOf(project, snippet);
    if (!group || !images.length || dialogs.working) return null;
    const name = nameOf(project, group);
    // Two snippets that hold one file are given one edit of it, and both the new file.
    const hashes = [...new Set(images.map((s) => s.picture!.hash))];
    const ticket = newId();
    this.#ticket = ticket;
    const where = (done: number) => ({
      name,
      done: Math.min(done + 1, hashes.length),
      count: hashes.length,
    });
    dialogs.working = t('notebook-edit-all-working', where(0));
    dialogs.stop = () => this.stop();
    const stopListening = await onProgress(ticket, (told) => {
      dialogs.working = t('notebook-edit-all-working', where(told.done));
    });
    let results;
    try {
      results = await notebookEditImages(hashes, edit, ticket);
    } catch (error) {
      if (!(isBackendError(error) && error.kind === 'stopped'))
        notifyError(t('notebook-edit-all-failed', { name }), error);
      return null;
    } finally {
      stopListening();
      dialogs.working = null;
      dialogs.stop = null;
      this.#ticket = null;
    }
    const made = new Map(results.map((r) => [r.hash, r.file]));
    const done: EditedAll = { edited: 0, left: 0 };
    await intoLibraryOf(
      project,
      [...made.values()].flatMap((f) => (f ? [f.hash] : [])),
    );
    if (project.closed) return null;
    project.checkpoint();
    project.transact(() => {
      for (const one of images) {
        const file = made.get(one.picture!.hash);
        if (!file) {
          done.left++;
          continue;
        }
        project.setPicture(
          one.id,
          { hash: file.hash, extension: fileEnding(file.name), name: file.name },
          { words: false },
        );
        done.edited++;
      }
    });
    project.checkpoint();
    return done;
  }

  /** Stops the run that goes on. */
  stop() {
    const ticket = this.#ticket;
    if (ticket) ocrStop(ticket).catch((error) => console.error('could not be stopped', error));
  }
}

export const editAll = new EditAll();
