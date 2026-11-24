/**
 * The files of old notes that are neither text nor image, put in Files
 * (`docs/plans/snippets-and-stacks.md`, stage 3, *Files from old notes*).
 *
 * A note of the old shape could hold any file; a snippet of the new shape is
 * a text or an image, so the rule of reading (`model/reshape.ts`) takes each
 * such file out of its note and lists it in the document's `toFiles`, where
 * it waits for a computer to put it among the library's files. A computer
 * that has the notebook open does so here: each file, one at a time, is put
 * in Files with where it came from (`notebookToLibrary`), and then taken
 * off the list for every device (`Notebook.toFilesDone`). A file the store
 * does not have on this computer, because it has not reached it yet, stays
 * on the list for another computer, or for the next start of this one.
 * The phone puts nothing in Files: it leaves the list as it is.
 */

import { isNotFound } from '$lib/api/backend';
import { notebookToLibrary } from '$lib/api/notebook';
import { files } from '$lib/files/store.svelte';
import { isPhone } from '$lib/phone/label';
import { madeAfterTheFirst } from '$lib/state/window-place';
import type { Notebook } from './model/notebook.svelte';
import type { ToFile } from './model/types';
import { originOf } from './sources';

/**
 * What the library is told of where a file came from: the address of a
 * source that is a page of the web, else the source's name (a reference in
 * short, the words of the writer), else the file's own name. A file that came
 * from a file on the disk is told nothing of its origin: the library's record
 * of it has the path already, which a bare name would replace by less.
 */
export function originOfToFile(notebook: Notebook, file: ToFile): string | null {
  const source = (file.source && notebook.sources.get(file.source)) || null;
  const origin = originOf(source)?.trim();
  if (origin) return origin;
  if (source?.sort === 'file') return null;
  return file.name.trim() || null;
}

/**
 * Puts the files that wait, each once, in the order the list has them. A
 * file that could not be put in is left on the list and not asked for again
 * while `failed` has it. Gives whether any was put in.
 */
async function putThatWait(notebook: Notebook, failed: Set<string>): Promise<boolean> {
  let moved = false;
  for (const file of notebook.toFiles) {
    if (notebook.closed) break;
    if (failed.has(file.hash)) continue;
    // Another window may have put it in since the list was read.
    if (!notebook.toFiles.some((f) => f.hash === file.hash)) continue;
    try {
      await notebookToLibrary(file.hash, originOfToFile(notebook, file));
    } catch (error) {
      failed.add(file.hash);
      if (isNotFound(error))
        console.info(`the file ${file.name} of an old note is not in the store of this computer`);
      else console.warn(`the file ${file.name} of an old note could not be put in Files`, error);
      continue;
    }
    moved = true;
    if (!notebook.closed) notebook.toFilesDone(file.hash);
  }
  return moved;
}

/**
 * Keeps the files of old notes put in Files while the notebook is open: those
 * that wait now, and those that come to wait (a round of the
 * synchronization, or the rule of reading, writes them into the list). Gives
 * what ends it.
 *
 * Only one is put in at a time, so that no file is put in twice at once in
 * this window: what is asked for while one is being put in is done right
 * after it, as the inbox is taken. Between windows the care is that there is
 * only the first window at work, as with the inbox (a window made after the
 * first does nothing), and that both steps are what can be done twice: the
 * core puts a file in Files once however often it is asked, and a file taken
 * off the list is taken off once.
 */
export function keepToFiles(notebook: Notebook): () => void {
  if (isPhone() || madeAfterTheFirst()) return () => {};
  const failed = new Set<string>();
  let running = false;
  let again = false;
  const run = async () => {
    if (running) {
      again = true;
      return;
    }
    running = true;
    try {
      let moved = false;
      do {
        again = false;
        moved = (await putThatWait(notebook, failed)) || moved;
      } while (again && !notebook.closed);
      // The view of Files, where it has been read, shows what came.
      if (moved && files.loaded) void files.reload();
    } finally {
      running = false;
    }
  };
  // The notebook has read the list when it hears the change: it listens first.
  const list = notebook.doc.getMap('toFiles');
  const start = () =>
    void run().catch((error) =>
      console.warn('the files of old notes could not be put in Files', error),
    );
  list.observe(start);
  start();
  return () => list.unobserve(start);
}
