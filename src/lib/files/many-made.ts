/**
 * What is said when many PDFs were made smaller or copied (record 0158): how
 * many were made and what they come to together, with *Undo*, which removes
 * the files this made and only those, and *Show*, which shows the first of
 * them in Files, in its folder. No PDF is removed or replaced for many at
 * once (the owner's word, 2026-11-30): the large files are removed by hand.
 */

import { filesRemove, type FileView } from '$lib/api/files';
import { listed, t } from '$lib/i18n';
import { library } from '$lib/state/library.svelte';
import { router } from '$lib/state/router.svelte';
import { notify, notifyError, notifyOk, toasts } from '$lib/ui/toast.svelte';
import { files } from './store.svelte';

/** What was made of many, as `madeOf` sums it, and the words that tell of it. */
export interface MadeMany {
  made: FileView[];
  /** The files made that were new to the library: what Undo removes. */
  fresh: string[];
  /** The words of the message, and what is said under it. */
  message: string;
  detail: string[];
  /** What is said where nothing was made. */
  nothing: string;
}

/** Tells what was made of many, with Undo and Show; where nothing was made, that. */
export function tellMade(said: MadeMany): void {
  if (!said.made.length) {
    notify(said.nothing, said.detail.length ? listed(said.detail) : undefined);
    return;
  }
  const first = said.made[0];
  const fresh = said.fresh;
  toasts.show(
    {
      kind: 'ok',
      message: said.message,
      detail: said.detail.length ? listed(said.detail) : undefined,
      also: {
        label: t('common-show'),
        run: () =>
          router.go({ view: 'files', folder: first.folder ?? undefined, file: first.hash }),
      },
      action: fresh.length
        ? { label: t('files-going-undo'), run: () => void undoMade(fresh) }
        : undefined,
    },
    // It stays until it is dismissed: what was done to many is undone at once.
    0,
  );
}

/** Removes the files made of many, and only those; the PDFs they were made from stay as they are. */
export async function undoMade(hashes: readonly string[]): Promise<void> {
  if (!hashes.length) return;
  try {
    const removed = await filesRemove([...hashes], false);
    notifyOk(t('files-many-undone', { count: removed.files }));
  } catch (error) {
    notifyError(t('files-many-undo-failed'), error);
  } finally {
    await Promise.all([files.reload(), library.reload()]);
  }
}
