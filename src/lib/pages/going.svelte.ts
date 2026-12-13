/**
 * From the pages to the text, and back (typesetting anew, step 8). A place
 * on a page is known by the letter of the text that stands there
 * (`api/pages.ts`, `Spot`); what one view asks of the other waits here until
 * that is shown and takes it.
 */

import type { Spot } from '$lib/api/pages';
import { documentOf } from '$lib/project/layout';
import type { Project } from '$lib/project/model/project.svelte';
import { sideApis } from '$lib/project/side-api.svelte';
import { isMap, sides, type MapSide } from '$lib/project/sides.svelte';
import { isMade } from '$lib/project/model/spots';

// ---- to the pages ----

/** Where the pages of a document are to go: to the page a letter stands on, which is marked there for a moment. */
export interface Wanted {
  project: string;
  /** The side whose pages are meant. */
  side: string;
  spot: Spot;
}

let wanted = $state.raw<Wanted | null>(null);

/** What the pages of a side are to show, if something waits for them. Read where it is to be followed; it is taken with `taken`. */
export function wantedOnPages(side: string): Wanted | null {
  return wanted?.side === side ? wanted : null;
}

/** It is shown, and waits no more. */
export function taken(what: Wanted) {
  if (wanted === what) wanted = null;
}

/** The side that stands beside another and shows the same project; none where there is none. */
function beside(side: MapSide): MapSide | undefined {
  return sides.maps.find((other) => other.key !== side.key && other.project === side.project);
}

/** Whether the pages of a side have an element on them: it is of the side's document. */
function onPagesOf(side: MapSide, element: string): boolean {
  const open = sideApis.get(side.key)?.open;
  const project = open?.project;
  if (!project || !side.at) return false;
  return project.tree(documentOf(open.document, project.nodes, side.at)).depth.has(element);
}

/**
 * Shows on its page a letter of the text of a side: in the pages beside it, where
 * they are shown; else the side turns to its pages.
 */
export function showOnPage(side: string, spot: Spot): void {
  const from = sides.byKey(side);
  if (!isMap(from)) return;
  const other = beside(from);
  const pages =
    other?.mode === 'pages' && spot.element && onPagesOf(other, spot.element) ? other : from;
  wanted = { project: pages.project, side: pages.key, spot };
  if (pages.mode !== 'pages') sides.setMode(pages.key, 'pages');
}

/** Turns a side from its text to its pages, where it was read; where that is on none of them, to where they were left. */
export function readOnPage(side: string, spot: Spot | null): void {
  const text = sides.byKey(side);
  if (!isMap(text)) return;
  if (spot?.element && onPagesOf(text, spot.element))
    wanted = { project: text.project, side, spot };
  sides.setMode(side, 'pages');
}

// ---- to the text ----

/** What the text is to show: the letters of an element from a spot up to `to`; with nothing selected, only brought to the top. */
export interface WantedInText {
  project: Project;
  spot: Spot;
  to: number | null;
}

let inText = $state.raw<WantedInText | null>(null);

/** What to show in the text of what stands at a spot: what the program makes there is in no text, and is shown by the name of its element. */
export const inWriting = (spot: Spot): Spot =>
  isMade(spot.steps) ? { element: spot.element, steps: ['name'], at: 0 } : spot;

/** What waits for the text of an element in view, if something does; it is taken. Reactive, also where there is nothing. */
export function takeForText(project: Project, at: string): WantedInText | null {
  const what = inText;
  if (!what || what.project !== project) return null;
  if (what.spot.element && !project.tree(at).depth.has(what.spot.element)) return null;
  inText = null;
  return what;
}

/**
 * Shows in the text what stands on a page of the side `side`: the letters
 * of a word, from the spot up to `to` in the same text, selected where the
 * writer can go on writing at once. In the text beside the pages, where
 * there is one or can be one; else the side of the pages turns to its text.
 */
export function showInText(side: string, spot: Spot, to: number): void {
  const pages = sides.byKey(side);
  const project = sideApis.get(side)?.open.project;
  if (!isMap(pages) || !project || !spot.element) return;
  const what = inWriting(spot);
  inText = { project, spot: what, to: what === spot ? to : what.at };
  const there = beside(pages);
  if (!there && sides.sides.length < 2) {
    // Beside the pages, at the same element, so that the whole of the document is there to write in.
    sides.textBeside(pages.key);
    return;
  }
  const text = there ?? pages;
  const holds = sideApis.get(text.key)?.holding(spot.element) ?? text.at;
  if (holds) sides.show(text.key, holds, 'text');
  sides.focus(text.key);
}

/** Turns a side from its pages to its text, where it was read: no word is selected. */
export function readInText(side: string, spot: Spot | null): void {
  const pages = sides.byKey(side);
  const project = sideApis.get(side)?.open.project;
  if (!isMap(pages)) return;
  if (spot?.element && project) {
    inText = { project, spot: inWriting(spot), to: null };
    const holds = sideApis.get(side)?.holding(spot.element);
    if (holds) return sides.show(side, holds, 'text');
  }
  sides.setMode(side, 'text');
}
