/**
 * Where the files the tools of pictures make are kept. The core makes them
 * as files Snippets holds, in the library's store and out of its lists
 * (`library/notebook.rs`); in a project the pictures of its elements are
 * files of the library, so there they are put among the library's files,
 * with where they came from, as the files of what is taken in are before
 * it is a document (`notebook/to-library.ts`). In a tree that is no document
 * of the list they stay as they are.
 */

import { notebookToLibrary } from '$lib/api/notebook';
import { files } from '$lib/files/store.svelte';
import { t } from '$lib/i18n';
import { isUnlisted } from '$lib/projects/elsewhere';
import type { Project } from '$lib/project/model/project.svelte';
import { notifyError } from '$lib/ui/toast.svelte';

/** Puts files made for a project among the library's files; nothing in Snippets. Gives those that could not be, which are said. */
export async function intoLibraryOf(
  project: Project,
  hashes: readonly string[],
): Promise<Set<string>> {
  const failed = new Set<string>();
  if (isUnlisted(project)) return failed;
  let moved = false;
  for (const hash of new Set(hashes)) {
    if (files.get(hash)) continue;
    try {
      await notebookToLibrary(hash, null);
      moved = true;
    } catch (error) {
      failed.add(hash);
      notifyError(
        t('notebook-pane-picture-not-moved', { name: project.fileOf(hash)?.name ?? hash }),
        error,
      );
    }
  }
  if (moved) void files.reload();
  return failed;
}
