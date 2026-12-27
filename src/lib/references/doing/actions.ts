/** What is asked and done as references are deleted, put into a collection or written to a file, wherever that is chosen. */

import { save } from '@tauri-apps/plugin-dialog';
import {
  collectionAdd,
  collectionList,
  collectionRemove,
  libraryExport,
  libraryRemove,
  type Summary,
} from '$lib/api/library';
import { files as filesState } from '$lib/files/store.svelte';
import { useSaid } from '$lib/files/tools/doing.svelte';
import { t } from '$lib/i18n';
import { library } from '$lib/references/library.svelte';
import { ask } from '$lib/ui/confirm.svelte';
import { notifyError, notifyOk } from '$lib/ui/toast.svelte';
import { safeFileName } from '$lib/util/file-name';
import { citing } from './citing.svelte';

/** Deletes references, once it is asked; says whether they are gone. */
export async function removeReferences(entries: Summary[]): Promise<boolean> {
  if (!entries.length) return false;
  const one = entries.length === 1 ? entries[0] : null;
  const files = entries.reduce((n, e) => n + e.attachments, 0);
  const projects = citing.count(entries.map((e) => e.id));
  const message = one
    ? t('library-delete-one-message', { projects })
    : t('library-delete-many-message', { projects });
  // What goes with them, where it is asked to: the files that no other reference has.
  if (files) await filesState.load();
  const ids = new Set(entries.map((e) => e.id));
  const theirs = filesState.files.filter(
    ({ references }) => references.length && references.every((r) => ids.has(r.id)),
  );
  // The files stay among the files of the library, unless they are asked to go too.
  const answer = await ask({
    title: one
      ? t('library-delete-one-title', { name: one.title || one.key })
      : t('library-delete-many-title', { count: entries.length }),
    message: files
      ? `${message}\n\n${[t('library-delete-files', { files }), ...useSaid(theirs)].join(' ')}`
      : message,
    confirm: files ? t('library-delete-keep-files') : t('common-delete'),
    alternative: files ? t('files-remove-with-files') : undefined,
    // Where there are files, what Enter chooses keeps them, and is not marked as what loses most.
    danger: !files,
  });
  if (answer === 'cancel') return false;
  try {
    await citing.keep([...ids]);
    await libraryRemove([...ids], answer === 'alternative');
    library.forget([...ids]);
    // A chapter whose book was deleted has been given what it had from the book.
    void library.reload();
    // The files that were theirs are unassigned now, or gone.
    if (files) void filesState.reload();
    return true;
  } catch (error) {
    notifyError(t('library-delete-failed'), error);
    return false;
  }
}

export async function addToCollection(collection: string, ids: string[]) {
  try {
    const n = await collectionAdd(collection, ids);
    library.setCollections(await collectionList());
    const name = library.collection(collection)?.name ?? '';
    notifyOk(
      n
        ? t('library-collection-added', { count: n, name })
        : t('library-collection-already', { name }),
    );
  } catch (error) {
    notifyError(t('library-not-done'), error);
  }
}

/** Takes references out of a collection; says whether they are out. */
export async function takeFromCollection(collection: string, ids: string[]): Promise<boolean> {
  try {
    await collectionRemove(collection, ids);
    library.setCollections(await collectionList());
    return true;
  } catch (error) {
    notifyError(t('library-not-done'), error);
    return false;
  }
}

/** Writes references to a file of BibLaTeX, all of them where none are named. */
export async function exportReferences(ids: string[] | null, name: string) {
  const path = await save({
    title: t('library-export-title'),
    defaultPath: `${safeFileName(name, t('library-export-file-library'))}.bib`,
    filters: [{ name: 'BibLaTeX', extensions: ['bib'] }],
  });
  if (!path) return;
  try {
    const n = await libraryExport(path, ids);
    notifyOk(t('library-exported', { count: n }));
  } catch (error) {
    notifyError(t('library-export-failed'), error);
  }
}
