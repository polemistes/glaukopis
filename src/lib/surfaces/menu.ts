/**
 * The menu of what is chosen on a surface of cards
 * (`docs/plans/the-inbox-and-surfaces.md`, stage 2): expanded or collapsed,
 * named, gathered; where it came from; saved as a document, copied, or copied into
 * one, the copy staying on the surface; and taken off the surface, which has
 * no key. What it does not have is what a surface does not do: nothing
 * writes or changes a text, joins or divides one.
 */

import ChevronDown from '@lucide/svelte/icons/chevron-down';
import ChevronRight from '@lucide/svelte/icons/chevron-right';
import Copy from '@lucide/svelte/icons/copy';
import FilePlus from '@lucide/svelte/icons/file-plus';
import Group from '@lucide/svelte/icons/group';
import History from '@lucide/svelte/icons/history';
import Pencil from '@lucide/svelte/icons/pencil';
import SquareDashed from '@lucide/svelte/icons/square-dashed';
import { t } from '$lib/i18n';
import { elementFrom, saysWhence } from '$lib/project/from.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { projects } from '$lib/projects/projects.svelte';
import { keysFor } from '$lib/shell/keys.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { copyInto, copyThings, saveAsDocuments } from './leaving';

/** The keys of a surface that its menus show beside what they do (`keys.ts`), as the table of keys writes them. */
export const KEYS = {
  copy: keysFor('surface-copy'),
  gather: keysFor('surface-gather'),
  rename: keysFor('surface-rename'),
  fit: keysFor('surface-whole'),
} as const;

/** What the menu asks of the surface that shows it. */
export interface ThingActions {
  /** Whether a card has more to show than it shows collapsed. */
  expandable: (id: string) => boolean;
  /** Expands the cards of these, or collapses them. */
  expand: (ids: string[], on: boolean) => void;
  /** Begins writing the name of one. */
  rename: (id: string) => void;
  /** Gathers these under a new element, in the order the surface is read. */
  gather: (ids: string[]) => void;
  /** Takes these off the surface. */
  remove: (ids: string[]) => void;
}

export function thingMenu(surface: Project, ids: string[], actions: ThingActions): MenuItem[] {
  const one = ids.length === 1 ? ids[0] : null;
  const items: MenuItem[] = [];
  const can = ids.filter(actions.expandable);
  if (can.length) {
    const open = can.every((id) => surface.node(id)?.expanded.on);
    items.push({
      label: open ? t('surface-collapse') : t('surface-expand'),
      icon: open ? ChevronRight : ChevronDown,
      action: () => actions.expand(can, !open),
    });
  }
  if (one)
    items.push({
      label: t('common-rename'),
      icon: Pencil,
      shortcut: KEYS.rename,
      action: () => actions.rename(one),
    });
  items.push({
    label: t('surface-gather'),
    icon: Group,
    shortcut: KEYS.gather,
    action: () => actions.gather(ids),
  });
  if (one && saysWhence(surface, one))
    items.push({
      label: t('project-from'),
      icon: History,
      action: () => elementFrom.show(surface, one),
    });
  if (!projects.loaded) void projects.load();
  items.push(
    { kind: 'separator' },
    {
      label: t('surface-save-document'),
      icon: FilePlus,
      action: () => void saveAsDocuments(surface, ids),
    },
    {
      label: t('project-copy'),
      icon: Copy,
      shortcut: KEYS.copy,
      action: () => copyThings(surface, ids),
    },
    {
      kind: 'submenu',
      label: t('project-copy-to'),
      icon: Copy,
      disabled: !projects.list.length,
      items: projects.list.map((info): MenuItem => ({
        label: info.name || t('project-untitled'),
        action: () => void copyInto(surface, ids, info),
      })),
    },
    { kind: 'separator' },
    {
      label: t('surface-remove'),
      icon: SquareDashed,
      action: () => actions.remove(ids),
    },
  );
  return items;
}
