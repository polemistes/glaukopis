/**
 * The choosing of a type asked for from outside the pages, from the tab
 * *Type* of Document properties: in a side that shows the element, which
 * turns to its pages, where the view of them takes it (`PagesView.svelte`).
 */

import type { MapSide } from '$lib/api/arrangement';
import { typesetAt } from '$lib/document/documents.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { sideApis } from '$lib/opened/side-api.svelte';
import { sides } from '$lib/sides/sides.svelte';

/** The side whose pages are to show the choosing, and the element that a type is chosen for, until they have taken it. */
let asked = $state.raw<{ side: string; at: string } | null>(null);

/** The element that the pages of a side are to show the choosing for; nothing where they are not to. Read where it is to be followed. */
export const choosingAsked = (side: string): string | null =>
  asked?.side === side ? asked.at : null;

/** They show it, and it waits no more. */
export function choosingTaken(side: string) {
  if (asked?.side === side) asked = null;
}

/**
 * Opens the choosing of a type for an element, whether it is typeset or is to
 * be: in the side whose document it is, else in one that shows the project,
 * which is then at it. Whether a side was found.
 */
export function chooseOnPages(project: Project, at: string): boolean {
  const showing = sides.maps.filter((side) => sideApis.get(side.key)?.open.project === project);
  const shows = (side: MapSide) => side.at === at || typesetAt(project, side.at ?? PROJECT) === at;
  const side =
    showing.find(shows) ?? showing.find((s) => s.key === sides.active?.key) ?? showing[0];
  if (!side) return false;
  if (!shows(side)) sides.show(side.key, at);
  asked = { side: side.key, at };
  if (side.mode !== 'pages') sides.setMode(side.key, 'pages');
  return true;
}
