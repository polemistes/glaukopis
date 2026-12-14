/**
 * The menu of a page (sketch 24a): a page added after it or before it, its
 * boxes copied to a new page, another design for it, and the page taken away.
 * Only what can be done on that page is offered: nothing on one that cannot
 * be laid by hand, and *Take the page away* only where it has a place of its
 * own (`PageLaid.once`). What is done is the core's (`laying.ts`).
 */

import Copy from '@lucide/svelte/icons/copy';
import FilePlus from '@lucide/svelte/icons/file-plus';
import FilePlusCorner from '@lucide/svelte/icons/file-plus-corner';
import LayoutTemplate from '@lucide/svelte/icons/layout-template';
import Trash2 from '@lucide/svelte/icons/trash-2';
import type { Laying, PageOf } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { laying } from '../laying';

/** What the menu of a page does. */
export interface PageActions {
  /** Something is done to the page by hand. */
  lay: (what: Laying) => void;
  /** The page is shown with what is said of its design. */
  design: () => void;
}

/** The entries of the menu of a page; none where nothing can be done to it. */
export function pageItems(page: PageOf | undefined, act: PageActions): MenuItem[] {
  if (!page?.laid) return [];
  return [
    { label: t('pages-all-add-after'), icon: FilePlus, action: () => act.lay(laying('after')) },
    {
      label: t('pages-all-add-before'),
      icon: FilePlusCorner,
      action: () => act.lay(laying('before')),
    },
    { label: t('pages-all-copy'), icon: Copy, action: () => act.lay(laying('copy')) },
    { kind: 'separator' },
    { label: t('pages-all-design'), icon: LayoutTemplate, action: act.design },
    ...(page.laid.once
      ? [
          { kind: 'separator' as const },
          { label: t('pages-all-away'), icon: Trash2, action: () => act.lay(laying('away')) },
        ]
      : []),
  ];
}
