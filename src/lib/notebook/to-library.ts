/**
 * The files of what was taken in, given where they came from. They are the
 * library's as soon as the core has taken them in; where they came from is
 * known in the tree in which a thing is made before it is a document
 * (`tree/snippets.svelte.ts`). So before an element goes from such a tree
 * into a document, the library is told it of the files the element shows. A
 * file that has an address already keeps it (`Library::to_library`).
 */

import { notebookToLibrary } from '$lib/api/notebook';
import { files } from '$lib/files/store.svelte';
import { t } from '$lib/i18n';
import { notifyError } from '$lib/ui/toast.svelte';
import { originOf } from './sources';
import type { SnippetTree } from './tree/snippets.svelte';

/**
 * Tells the library where the files of these hashes came from, those that
 * the tree holds. Gives those that are not there, which are said: a file of
 * which nothing is known is asked for too, where the list has it not.
 */
export async function heldIntoLibrary(
  tree: SnippetTree,
  hashes: Iterable<string>,
): Promise<Set<string>> {
  const failed = new Set<string>();
  let moved = false;
  for (const hash of new Set(hashes)) {
    const held = tree.files.get(hash);
    if (!held) continue;
    const origin = originOf(held.source ? (tree.sources.get(held.source) ?? null) : null);
    if (!origin && files.get(hash)) continue;
    try {
      await notebookToLibrary(hash, origin);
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
 * Tells the library where the files came from that the elements show, each
 * with all under it. Whether all of them are there: one that is not is said,
 * and nothing is carried, so that no element arrives with an image that is
 * nowhere.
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
