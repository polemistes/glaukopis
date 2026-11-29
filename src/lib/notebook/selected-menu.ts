/**
 * The menu of the right button on what is selected on the page of Snippets,
 * in the list, on the surface or in a stack opened alone, and of a stack's
 * head (`docs/plans/snippets-and-stacks.md`, stage 2): Open; Stack, where
 * two or more are selected or one stack; Take apart, on a stack; Join, for
 * text snippets alone; Rename a stack; Make a reference, of the sources of
 * one snippet; Edit, of one image snippet; Read the text of the images, at every depth of a stack; Make text of it, of the images; Make a PDF, of the images of a stack; the images opened in another program, copied, shown in their folder (`files/outward.ts`); Move to a box; Delete. What each does is the page's (`Actions`); which are offered, and
 * the order a surface is read in for a stack made there, are here.
 */

import BookImage from '@lucide/svelte/icons/book-image';
import BookPlus from '@lucide/svelte/icons/book-plus';
import Box from '@lucide/svelte/icons/box';
import Columns2 from '@lucide/svelte/icons/columns-2';
import Combine from '@lucide/svelte/icons/combine';
import Inbox from '@lucide/svelte/icons/inbox';
import Layers from '@lucide/svelte/icons/layers';
import PanelRightOpen from '@lucide/svelte/icons/panel-right-open';
import Pencil from '@lucide/svelte/icons/pencil';
import FileText from '@lucide/svelte/icons/file-text';
import ScanText from '@lucide/svelte/icons/scan-text';
import Trash2 from '@lucide/svelte/icons/trash-2';
import Ungroup from '@lucide/svelte/icons/ungroup';
import { outwardItems } from '$lib/files/outward';
import { t } from '$lib/i18n';
import { keysFor } from '$lib/shell/keys.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { bookItemsIn, bookMaking, imageSnippetsIn, makeTextOf } from './book.svelte';
import { canEditImage, snippetImageEdit } from './edit-image.svelte';
import type { Notebook } from './model/notebook.svelte';
import { sourcesToMake } from './out';
import { boxName } from './page.svelte';
import { imageReading, imagesIn } from './reading.svelte';
import { splittableIn } from './split-pages';
import { splitPages } from './split-pages.svelte';
import { surfaceOrder } from './surface/columns';
import { edgeOf, partSnippets, partStacks } from './surface/strip';

/** What the page does for the menu. */
export interface Actions {
  open: (id: string) => void;
  openStack: (id: string) => void;
  stack: (ids: string[]) => void;
  takeApart: (id: string) => void;
  join: (ids: string[]) => void;
  rename: (id: string) => void;
  moveTo: (ids: string[], box: string) => void;
  remove: (ids: string[]) => void;
  /** Make a reference of the sources of a snippet that are none. */
  makeReference: (id: string) => void;
}

/** Whether a stack is made of these: two or more, or one stack (which is then put in a stack of its own). */
export function canStack(notebook: Notebook, ids: readonly string[]): boolean {
  return ids.length > 1 || (ids.length === 1 && notebook.stacks.has(ids[0]));
}

/** Whether these are joined: two or more text snippets, and no image or stack among them. */
export function canJoin(notebook: Notebook, ids: readonly string[]): boolean {
  return ids.length > 1 && ids.every((id) => notebook.snippets.get(id)?.kind === 'text');
}

/** The one stack selected, which is taken apart, opened or renamed; none where that is not what is selected. */
export function oneStack(notebook: Notebook, ids: readonly string[]): string | null {
  return ids.length === 1 && notebook.stacks.has(ids[0]) ? ids[0] : null;
}

/**
 * What is on the surface of a box in the order it is read (`surfaceOrder`):
 * what lies on the ground from the top down and from left to right, each
 * stack followed by what it holds, then what stands at its edge.
 */
export function surfaceReadOrder(notebook: Notebook, box: string): string[] {
  const snippets = partSnippets(notebook.list, box);
  const stacks = partStacks(notebook.stacks.values(), box);
  return surfaceOrder(
    [...snippets.placed, ...stacks.placed],
    edgeOf(snippets.unplaced, stacks.unplaced).map((e) => e.id),
    notebook.stacks,
  );
}

/** What the message says once these are deleted, with Undo. */
export function deletedMessage(notebook: Notebook, ids: readonly string[]): string {
  const stacks = ids.filter((id) => notebook.stacks.has(id)).length;
  if (!stacks) return t('notebook-deleted', { count: ids.length });
  if (stacks === ids.length) return t('notebook-stack-deleted', { count: stacks });
  return t('notebook-deleted-together', { count: ids.length });
}

/** The menu of what is selected. */
export function selectedMenu(notebook: Notebook, ids: string[], act: Actions): MenuItem[] {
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
  if (ids.length === 1 && canEditImage(notebook, ids[0]))
    items.push({
      label: t('notebook-edit-image'),
      icon: Pencil,
      disabled: !!snippetImageEdit.now,
      action: () => snippetImageEdit.begin(notebook, ids[0]),
    });
  const images = imagesIn(notebook, ids);
  if (images.length)
    items.push({
      label: t('notebook-read-text'),
      icon: ScanText,
      disabled: imageReading.busy,
      action: () => void imageReading.read(notebook, images),
    });
  const imageSnippets = imageSnippetsIn(notebook, ids).length;
  if (imageSnippets)
    items.push({
      label: t('notebook-make-text'),
      icon: FileText,
      disabled: imageReading.busy || bookMaking.busy,
      action: () => void makeTextOf(notebook, ids),
    });
  // A PDF of a stack is offered where any snippet in it makes a page: an image, or a text with words.
  if (stack && bookItemsIn(notebook, [stack]).length)
    items.push({
      label: t('notebook-make-pdf'),
      icon: BookImage,
      disabled: imageReading.busy || bookMaking.busy,
      action: () => void bookMaking.make(notebook, stack),
    });
  // The pages of images cut in two, in a new stack beside the old (record 0137): of pixels, no drawing.
  if (splittableIn(notebook, ids).length)
    items.push({
      label: t('notebook-split-pages'),
      icon: Columns2,
      disabled: splitPages.busy || imageReading.busy || bookMaking.busy,
      action: () => void splitPages.ask(notebook, ids),
    });
  // The images themselves, out of Glaukopis: opened in another program, copied, shown in their folder.
  const files = [...new Map(images.map((i) => [i.hash, i])).values()];
  if (files.length)
    items.push(
      { kind: 'separator' },
      ...outwardItems(files, t('files-copy-images', { count: files.length })),
      { kind: 'separator' },
    );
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
