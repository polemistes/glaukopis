/**
 * The panel of levels asked for from outside the pages, by *Levels and parts…*
 * under *Document type* in Document properties: in the side whose document it
 * is, which turns to its pages, where the view of them takes it (`PagesView.svelte`).
 */

import { documentOf } from '$lib/project/layout';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { sideApis } from '$lib/project/side-api.svelte';
import { sides } from '$lib/project/sides.svelte';

/** The side whose pages are to show the panel, until they have taken it. */
let asked = $state<string | null>(null);

/** Whether the pages of a side are to show the panel: read where it is to be followed. */
export const levelsAsked = (side: string): boolean => asked === side;

/** They show it, and it waits no more. */
export function levelsTaken(side: string) {
  if (asked === side) asked = null;
}

/**
 * Shows the levels of the document of `at` beside its pages, in the side whose
 * document it is, else in one that shows the project, which is then at it.
 * Whether a side was found.
 */
export function levelsOnPages(project: Project, at: string): boolean {
  const showing = sides.maps.filter((side) => sideApis.get(side.key)?.open.project === project);
  const documentIn = (key: string, element: string | null) =>
    documentOf(sideApis.get(key)?.open.document ?? null, project.nodes, element ?? PROJECT);
  const side =
    showing.find((s) => documentIn(s.key, s.at) === at) ??
    showing.find((s) => s.key === sides.active?.key) ??
    showing[0];
  if (!side) return false;
  if (documentIn(side.key, side.at) !== at) sides.show(side.key, at);
  asked = side.key;
  if (side.mode !== 'pages') sides.setMode(side.key, 'pages');
  return true;
}
