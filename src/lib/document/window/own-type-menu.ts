/**
 * The menu of a type of the writer's own, where types are listed: what can be
 * done with it, as with other things of the writer's own. Deleting it is
 * asked first, as deleting a reference style of one's own is: there is no
 * undo of what is on the computer alone. A document that holds it keeps it.
 */

import Pencil from '@lucide/svelte/icons/pencil';
import Trash2 from '@lucide/svelte/icons/trash-2';
import { t } from '$lib/i18n';
import { confirm } from '$lib/ui/confirm.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { calledName } from '../documents.svelte';
import { deleteOwnType } from '../own-types';
import { typeFileItems } from '../type-file';

/** A type of the writer's own, as the list names it. */
export interface OwnTypeListed {
  id: string;
  name: string;
}

/** What the place that lists the types does for the menu: it asks for a new name. */
export interface OwnTypeAsks {
  rename: (type: OwnTypeListed) => void;
}

/** Deletes a type of the writer's own, once it is asked whether it is to be. */
export async function deleteAsked(type: OwnTypeListed): Promise<void> {
  const name = calledName(type);
  const yes = await confirm({
    title: t('template-own-delete-title', { name }),
    message: t('template-own-delete-message'),
    confirm: t('template-own-delete'),
    danger: true,
  });
  if (!yes) return;
  try {
    await deleteOwnType(type.id);
  } catch (error) {
    notifyError(t('template-own-delete-failed'), error);
  }
}

/** The entries of the menu of a type of the writer's own. */
export function ownTypeMenu(type: OwnTypeListed, asks: OwnTypeAsks): MenuItem[] {
  return [
    { label: t('template-own-rename'), icon: Pencil, action: () => asks.rename(type) },
    ...typeFileItems(type),
    { kind: 'separator' },
    {
      label: t('template-own-delete'),
      icon: Trash2,
      danger: true,
      action: () => void deleteAsked(type),
    },
  ];
}
