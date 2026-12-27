/**
 * *Copy to surface*, in the menu of a document and of an element: the surfaces
 * by name, on each of which a copy can be laid, as one that is dragged there.
 * The surfaces lie over those menus, so what lays it is handed in by them
 * (`surfaces/taking.ts`); in a window that has none of it the menus have no such item.
 */

import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { surfaces } from '$lib/projects/surfaces.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';

/** What is brought to a surface. */
export type Brought =
  /** Whole documents, by their ids: one dragged by its row, or each of a folder. */
  | { kind: 'documents'; ids: string[] }
  /** Elements of a document of the list, open or not. */
  | { kind: 'elements'; project: string; ids: string[] }
  /** Elements out of a document's own views. */
  | { kind: 'open'; from: Project; ids: string[] };

type Lay = (surface: string, brought: Brought) => Promise<unknown>;

let lay: Lay | null = null;

/** Hands in what lays a copy on a surface. */
export function laysOnSurfaces(how: Lay) {
  lay = how;
}

/** The item of a menu that copies something to a surface; none in a window without surfaces. */
export function copyToSurface(brought: Brought): MenuItem[] {
  if (!lay) return [];
  if (!surfaces.loaded) void surfaces.load();
  return [
    {
      kind: 'submenu',
      label: t('surface-copy-to'),
      icon: LayoutDashboard,
      disabled: !surfaces.list.length,
      items: surfaces.list.map((surface): MenuItem => ({
        label: surface.name || t('project-untitled'),
        action: () => void lay?.(surface.id, brought),
      })),
    },
  ];
}
