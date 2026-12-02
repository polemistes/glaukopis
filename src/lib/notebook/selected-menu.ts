/**
 * The menu of the right button on what is selected on the page of Snippets,
 * in the list, on the surface or in a stack opened alone, and of a stack's
 * head (`docs/plans/snippets-and-stacks.md`, stage 2): Open; Stack, where
 * two or more are selected or one stack; Take apart, on a stack; Take out of
 * the stack, where what is selected is in one; Join, for snippets and no stack; Rename a stack; Make a reference, of the sources of
 * one snippet; the tools of pictures, as on any element (`pictures/items.ts`); Move to a box; Delete. What each does is the page's (`Actions`); which are offered, and
 * the order a surface is read in for a stack made there, are here.
 */

import BookPlus from '@lucide/svelte/icons/book-plus';
import Box from '@lucide/svelte/icons/box';
import Combine from '@lucide/svelte/icons/combine';
import Inbox from '@lucide/svelte/icons/inbox';
import Layers from '@lucide/svelte/icons/layers';
import PanelRightOpen from '@lucide/svelte/icons/panel-right-open';
import Pencil from '@lucide/svelte/icons/pencil';
import SquareDashed from '@lucide/svelte/icons/square-dashed';
import Trash2 from '@lucide/svelte/icons/trash-2';
import Ungroup from '@lucide/svelte/icons/ungroup';
import { t } from '$lib/i18n';
import { keysFor } from '$lib/shell/keys.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { pictureItems } from '$lib/pictures/items';
import type { SnippetTree } from './tree/snippets.svelte';
import { sourcesToMake } from './out';
import { boxName } from './page.svelte';
import { PROJECT } from '$lib/project/model/types';
import { surfaceOrderOf } from '$lib/surface/order';

/** What the page does for the menu. */
export interface Actions {
  open: (id: string) => void;
  openStack: (id: string) => void;
  stack: (ids: string[]) => void;
  takeApart: (id: string) => void;
  join: (ids: string[]) => void;
  /** Take what is in a stack out of it, loose in the stack's folder. */
  takeOut: (ids: string[]) => void;
  rename: (id: string) => void;
  /** *Remove from surface*, where the menu is opened on the surface: what lies there lies there no more. */
  unplace?: (ids: string[]) => void;
  moveTo: (ids: string[], box: string) => void;
  remove: (ids: string[]) => void;
  /** Make a reference of the sources of a snippet that are none. */
  makeReference: (id: string) => void;
}

/** Whether a stack is made of these: two or more, or one stack (which is then put in a stack of its own). */
export function canStack(notebook: SnippetTree, ids: readonly string[]): boolean {
  return ids.length > 1 || (ids.length === 1 && notebook.stacks.has(ids[0]));
}

/** Whether these are joined: two or more snippets, and no stack among them (`Project.joinElements`). */
export function canJoin(notebook: SnippetTree, ids: readonly string[]): boolean {
  return ids.length > 1 && ids.every((id) => notebook.snippets.has(id));
}

/** The one stack selected, which is taken apart, opened or renamed; none where that is not what is selected. */
export function oneStack(notebook: SnippetTree, ids: readonly string[]): string | null {
  return ids.length === 1 && notebook.stacks.has(ids[0]) ? ids[0] : null;
}

/** What is on the one surface of Snippets in the order it is read (`surface/order.ts`). */
export function surfaceReadOrder(notebook: SnippetTree): string[] {
  return surfaceOrderOf(notebook.project, PROJECT, true);
}

/** What the message says once these are deleted, with Undo. */
export function deletedMessage(notebook: SnippetTree, ids: readonly string[]): string {
  const stacks = ids.filter((id) => notebook.stacks.has(id)).length;
  if (!stacks) return t('notebook-deleted', { count: ids.length });
  if (stacks === ids.length) return t('notebook-stack-deleted', { count: stacks });
  return t('notebook-deleted-together', { count: ids.length });
}

/** The menu of what is selected. */
export function selectedMenu(notebook: SnippetTree, ids: string[], act: Actions): MenuItem[] {
  const items: MenuItem[] = [];
  const stack = oneStack(notebook, ids);
  if (stack)
    items.push({ label: t('common-open'), icon: Layers, action: () => act.openStack(stack) });
  else if (ids.length === 1)
    items.push({ label: t('common-open'), icon: PanelRightOpen, action: () => act.open(ids[0]) });
  if (canStack(notebook, ids))
    items.push({
      label: t('notebook-make-stack'),
      icon: Layers,
      shortcut: keysFor('notebook-stack'),
      action: () => act.stack(ids),
    });
  if (stack)
    items.push(
      {
        label: t('notebook-take-apart'),
        icon: Ungroup,
        shortcut: keysFor('notebook-take-apart'),
        action: () => act.takeApart(stack),
      },
      { label: t('common-rename'), icon: Pencil, action: () => act.rename(stack) },
    );
  const inStack = ids.filter((id) => (notebook.snippet(id) ?? notebook.stacks.get(id))?.in);
  if (inStack.length)
    items.push({
      label: t('notebook-take-out'),
      icon: Ungroup,
      action: () => act.takeOut(inStack),
    });
  const lying = act.unplace
    ? ids.filter((id) => (notebook.snippet(id) ?? notebook.stacks.get(id))?.at)
    : [];
  if (act.unplace && lying.length) {
    const unplace = act.unplace;
    items.push({
      label: t('notebook-remove-from-surface'),
      icon: SquareDashed,
      action: () => unplace(lying),
    });
  }
  if (canJoin(notebook, ids))
    items.push({
      label: t('notebook-join'),
      icon: Combine,
      shortcut: keysFor('notebook-join'),
      action: () => act.join(ids),
    });
  if (ids.length === 1 && notebook.snippets.has(ids[0]) && sourcesToMake(notebook, ids[0]).length)
    items.push({
      label: t('notebook-source-make-reference'),
      icon: BookPlus,
      action: () => act.makeReference(ids[0]),
    });
  // The tools of pictures, as on any element (`pictures/items.ts`).
  const tools = pictureItems(notebook.project, ids);
  if (tools.length) items.push(...tools, { kind: 'separator' });
  const placeOf = (id: string) => notebook.snippet(id) ?? notebook.stacks.get(id);
  items.push(
    {
      kind: 'submenu',
      label: t('notebook-move-to'),
      icon: Box,
      items: notebook.boxes.map((b) => ({
        label: boxName(b),
        icon: b.id === notebook.receiving ? Inbox : Box,
        // A box is offered where something would move: to it, or out of the stack it lies in.
        disabled: ids.every((id) => {
          const here = placeOf(id);
          return here?.box === b.id && here.in === null;
        }),
        action: () => act.moveTo(ids, b.id),
      })),
    },
    { kind: 'separator' },
    {
      label: t('common-delete'),
      icon: Trash2,
      danger: true,
      shortcut: 'Del',
      action: () => act.remove(ids),
    },
  );
  return items;
}
