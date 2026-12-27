/**
 * What can be done with references: the one menu they have, in the list, at the
 * head of what is said of one (`library/ReferencePane.svelte`) and beside a
 * document (`project/ReferencePanel.svelte`). What belongs to one reference
 * alone is there for one, and the rest for as many as are chosen.
 */

import Code from '@lucide/svelte/icons/code';
import Copy from '@lucide/svelte/icons/copy';
import FileDown from '@lucide/svelte/icons/file-down';
import FolderMinus from '@lucide/svelte/icons/folder-minus';
import FolderPlus from '@lucide/svelte/icons/folder-plus';
import Paperclip from '@lucide/svelte/icons/paperclip';
import Trash2 from '@lucide/svelte/icons/trash-2';
import {
  attachmentOpen,
  libraryGet,
  librarySource,
  type Collection,
  type Summary,
} from '$lib/api/library';
import { t } from '$lib/i18n';
import { copyOut, copyReferences } from '$lib/references/copying';
import { library } from '$lib/references/library.svelte';
import { duplicateReference } from '$lib/references/references.svelte';
import { keysFor } from '$lib/shell/keys.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { treeMenu } from '$lib/ui/tree-menu';
import { addToCollection, exportReferences, removeReferences, takeFromCollection } from './actions';

/** What the menu asks of the view it is opened in. */
export interface ReferenceActions {
  /** The collection the list shows, which references can be taken out of. */
  collection?: Collection | null;
  /** Those that were chosen are not in what is shown any more. */
  gone: () => void;
  /** Another was made of one. */
  made: (id: string) => void;
  editSource: (id: string) => void;
}

/** The collections that references can be put into. */
export function collectionItems(ids: string[]): MenuItem[] {
  return treeMenu(library.collections, (c) => ({
    action: () => void addToCollection(c.id, ids),
  }));
}

async function openFirstFile(id: string) {
  try {
    const full = await libraryGet(id);
    const file = full.files.find((f) => f.exists);
    if (file) await attachmentOpen(file.path);
  } catch (error) {
    notifyError(t('library-file-open-failed'), error);
  }
}

export function referenceItems(entries: Summary[], view: ReferenceActions): MenuItem[] {
  const ids = entries.map((e) => e.id);
  const one = entries.length === 1 ? entries[0] : null;
  const { collection = null } = view;
  const collections = collectionItems(ids);
  const opening: MenuItem[] = one?.attachments
    ? [
        {
          label: t('library-open-file'),
          icon: Paperclip,
          action: () => void openFirstFile(one.id),
        },
        { kind: 'separator' },
      ]
    : [];
  const leaving: MenuItem[] = collection
    ? [
        {
          label: t('library-remove-from', { name: collection.name }),
          icon: FolderMinus,
          // What is shown of the collections within it is taken out of them, not of this one.
          disabled: !ids.some((id) => collection.entries.includes(id)),
          action: async () => {
            if (await takeFromCollection(collection.id, ids)) view.gone();
          },
        },
      ]
    : [];
  const keyed: MenuItem[] = one
    ? [
        {
          label: t('library-copy-key'),
          action: () => copyOut(() => one.key, t('library-copied-key', { key: one.key })),
        },
      ]
    : [];
  const editing: MenuItem[] = one
    ? [
        { kind: 'separator' },
        {
          label: t('library-pane-duplicate'),
          action: async () => {
            const added = await duplicateReference(one.id, collection?.id);
            if (added) view.made(added.id);
          },
        },
        {
          label: t('library-pane-edit-source'),
          icon: Code,
          action: () => view.editSource(one.id),
        },
      ]
    : [];
  return [
    ...opening,
    {
      kind: 'submenu',
      label: t('library-add-to-collection'),
      icon: FolderPlus,
      disabled: !collections.length,
      items: collections,
    },
    ...leaving,
    { kind: 'separator' },
    {
      label: t('library-copy'),
      icon: Copy,
      shortcut: keysFor('library-copy'),
      action: () => copyReferences(ids),
    },
    ...keyed,
    {
      label: t('library-copy-biblatex'),
      action: () =>
        copyOut(
          async () => (await Promise.all(ids.map((id) => librarySource(id)))).join('\n'),
          t('library-copied'),
        ),
    },
    {
      label: one ? t('library-export-one') : t('library-export-many', { count: entries.length }),
      icon: FileDown,
      action: () => void exportReferences(ids, one ? one.key : t('library-export-file-references')),
    },
    ...editing,
    { kind: 'separator' },
    {
      label: t('common-delete'),
      icon: Trash2,
      danger: true,
      shortcut: keysFor('tree-delete'),
      action: async () => {
        if (await removeReferences(entries)) view.gone();
      },
    },
  ];
}
