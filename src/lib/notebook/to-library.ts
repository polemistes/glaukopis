/**
 * The files of what was taken in, given where they came from. They are the
 * library's as soon as the core has taken them in; where they came from is
 * known in the tree in which a thing is made before it is a document
 * (`tree/snippets.svelte.ts`). So before an element goes from such a tree
 * into a document, the library is told it of the files that it does not list
 * yet: its images, and files that are no images.
 */

import { notebookToLibrary } from '$lib/api/notebook';
import { files } from '$lib/files/store.svelte';
import { t } from '$lib/i18n';
import { notifyError } from '$lib/ui/toast.svelte';
import { originOf } from './sources';
import type { SnippetTree } from './tree/snippets.svelte';

/**
 * Whether a file is the tree's and not yet among the library's files: one
 * that went there before is listed by the library.
 */
function heldAlone(tree: SnippetTree, hash: string): boolean {
  return tree.files.has(hash) && !files.get(hash);
}

/**
 * Puts the files of these hashes that the tree alone holds among the
 * library's files, with where they came from. Gives those that could not
 * be, which are said.
 */
export async function heldIntoLibrary(
  tree: SnippetTree,
  hashes: Iterable<string>,
): Promise<Set<string>> {
  const failed = new Set<string>();
  let moved = false;
  for (const hash of new Set(hashes)) {
    if (!heldAlone(tree, hash)) continue;
    const held = tree.files.get(hash);
    if (!held) continue;
    const source = held.source ? (tree.sources.get(held.source) ?? null) : null;
    try {
      await notebookToLibrary(hash, originOf(source));
      moved = true;
    } catch (error) {
      failed.add(hash);
      notifyError(t('notebook-pane-picture-not-moved', { name: held.name }), error);
    }
  }
  if (moved) void files.reload();
  return failed;
}

/**
 * Puts among the library's files what the tree alone holds of the files the
 * elements show, each with all under it. Whether all of it is there now: a
 * file that could not be put there is said, and nothing is carried, so that
 * no element arrives with a picture that is nowhere.
 */
export async function filesIntoLibrary(tree: SnippetTree, going: string[]): Promise<boolean> {
  const hashes = new Set<string>();
  const all = tree.project.tree();
  const visit = (id: string) => {
    for (const hash of tree.hashesOf(id)) hashes.add(hash);
    for (const child of all.children.get(id) ?? []) visit(child);
  };
  for (const id of going) visit(id);
  if (!hashes.size) return true;
  const failed = await heldIntoLibrary(tree, hashes);
  return failed.size === 0;
}
