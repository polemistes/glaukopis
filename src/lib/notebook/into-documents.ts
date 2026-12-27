/**
 * What is taken in from outside made documents
 * (`docs/plans/the-inbox-and-surfaces.md`, stage 4): everything that made a
 * snippet or a stack makes a document in the folder of the Inbox that
 * receives (`projects/changes/inbox.ts`). The thing is made as it always was, a snippet
 * or a stack of them, in a tree of its own that is kept nowhere; what that
 * tree alone holds of the files it shows is put among the library's files;
 * and each thing at its top is then made a document (`documentOf`): a
 * snippet a document of its name, its text or its picture, a stack a
 * document with an element for each thing in it, with its sources, what is
 * known of it and when it came. A thing that comes without a name has the
 * name made of the time it came, as it had as a snippet, beginning with what
 * the settings say (`inboxPrefix`).
 *
 * In the code, the inbox is what waits to be taken in (the core's
 * `notebook/inbox.rs`); the folder of the list is `INBOX` of `projects/changes/inbox.ts`.
 */

import { receiving } from '$lib/projects/changes/inbox';
import { documentOf } from '$lib/projects/changes/document-of';
import { t } from '$lib/i18n';
import { settings } from '$lib/state/settings.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { filesIntoLibrary } from './to-library';
import { treeKeptNowhere, type SnippetTree } from './tree/snippets.svelte';
import { loadWhence } from './whence.svelte';

/**
 * Makes documents of what `take` makes in a tree of its own, the snippets
 * and stacks whose ids it gives: each that lies in no other of them a
 * document in the folder that receives, or in `folder`. Where `folder` is
 * a function, it is asked for the folder once there is something to make,
 * and never where there is nothing: for a folder that is made for what
 * comes. Gives the ids of the documents, in the order of the things. A
 * thing whose files could not be put among the library's is not made a
 * document, which is said where the files are put, and to `left`. One that
 * cannot be written stops no other: that is said, or thrown where nothing
 * was made.
 */
export async function documentsOf(
  take: (tree: SnippetTree) => readonly string[] | Promise<readonly string[]>,
  folder?: string | null | (() => string | null | Promise<string | null>),
  left?: (id: string) => void,
): Promise<string[]> {
  const tree = treeKeptNowhere();
  // A thing made without a name is named by the time it came, beginning as the settings say.
  tree.setPrefix(settings.value.inboxPrefix);
  try {
    // What is made says on which computer it was collected.
    await loadWhence();
    const tops = tree.wholes(await take(tree));
    if (!tops.length) return [];
    const into =
      typeof folder === 'function' ? await folder() : folder === undefined ? receiving() : folder;
    const made: string[] = [];
    const failed: unknown[] = [];
    for (const id of tops) {
      if (!(await filesIntoLibrary(tree, [id]))) {
        left?.(id);
        continue;
      }
      try {
        // Not a copy of anything: the tree it was made in is no document.
        made.push(await documentOf(tree.project, id, { folder: into, quiet: true, came: null }));
      } catch (error) {
        failed.push(error);
      }
    }
    if (failed.length && !made.length) throw failed[0];
    if (failed.length) notifyError(t('notebook-files-not-taken'), failed[0]);
    return made;
  } finally {
    await tree.close();
  }
}
