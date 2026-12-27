/**
 * From the pages to the text, and back. A place on a page is known by the
 * letter of the text that stands there (`api/pages.ts`, `Spot`); what one view
 * asks of the other waits here until that is shown and takes it.
 */

import type { Found, Spot, KindOf } from '$lib/api/pages';
import { typesetAt } from '$lib/document/documents.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { sideApis } from '$lib/opened/side-api.svelte';
import { isMap, sides } from '$lib/sides/sides.svelte';
import type { MapSide } from '$lib/api/arrangement';
import { isMade } from '$lib/project/model/spots';
import { pagesApart } from './window/apart.svelte';

// ---- to the pages ----

/**
 * Where the pages of a document are to go: to the page a letter stands on, or
 * to a part of a page (`found`), which is marked there for a moment.
 */
export type Wanted = {
  project: string;
  /** The side whose pages are meant, or their own window. */
  side: string;
} & ({ spot: Spot } | { found: Found } | { kind: KindOf });

let wanted = $state.raw<Wanted | null>(null);

/** What the pages of a side are to show, if something waits for them. Read where it is to be followed; it is taken with `taken`. */
export function wantedOnPages(side: string): Wanted | null {
  return wanted?.side === side ? wanted : null;
}

/** Asks the pages of a side to show a place. */
export function wantOnPages(what: Wanted) {
  wanted = what;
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
  const project = sideApis.get(side.key)?.open.project;
  if (!project || !side.at) return false;
  return project.tree(typesetAt(project, side.at)).depth.has(element);
}

/**
 * Shows on its page a letter of the text of a side: in the pages beside it, where
 * they are shown; else in the window of the pages, where that has them; else the
 * side turns to its pages.
 */
export function showOnPage(side: string, spot: Spot): void {
  const from = sides.byKey(side);
  if (!isMap(from)) return;
  const other = beside(from);
  const shown = other?.mode === 'pages' && spot.element && onPagesOf(other, spot.element);
  if (!shown && pagesApart.goTo(from.project, { spot })) return;
  const pages = shown ? other : from;
  wanted = { project: pages.project, side: pages.key, spot };
  if (pages.mode !== 'pages') sides.setMode(pages.key, 'pages');
}

/**
 * Shows how a kind of paragraph or of words looks, in the panel of everything
 * about it, from the text of a side or from where the side's project is
 * written: in the pages beside it, where they are shown; else in the window
 * of the pages, where that has the project; else the side turns to its pages.
 * The side is the one with the focus where that is of the project, else
 * another that is.
 */
export function lookOfKind(project: string, kind: KindOf): void {
  const active = sides.active;
  const from =
    isMap(active) && active.project === project
      ? active
      : sides.maps.find((side) => side.project === project);
  if (!from) return;
  const other = beside(from);
  const shown = other?.mode === 'pages';
  if (!shown && pagesApart.goTo(project, { kind })) return;
  const pages = shown ? other : from;
  wanted = { project, side: pages.key, kind };
  if (pages.mode !== 'pages') sides.setMode(pages.key, 'pages');
}

/**
 * Shows a part of a page in the pages of a side, which turns to them, marked
 * there for a moment: what is said of a page elsewhere, as what it lacks for
 * a press where its document is exported.
 */
export function showPagePart(side: string, found: Found): void {
  const pages = sides.byKey(side);
  if (!isMap(pages)) return;
  wanted = { project: pages.project, side, found };
  if (pages.mode !== 'pages') sides.setMode(side, 'pages');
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
  const there = beside(pages);
  if (!there && sides.sides.length < 2) {
    wantInText(project, spot, to);
    // Beside the pages, at the same element, so that the whole of the document is there to write in.
    sides.textBeside(pages.key);
    return;
  }
  showInTextOf(there ?? pages, project, spot, to);
}

/** Asks the text that shows the element of a spot, or is about to, to show the letters from there. */
export function wantInText(project: Project, spot: Spot, to: number) {
  const what = inWriting(spot);
  inText = { project, spot: what, to: what === spot ? to : what.at };
}

/** Shows the same letters in the text of one side, which turns to it and has the focus. */
export function showInTextOf(side: MapSide, project: Project, spot: Spot, to: number): void {
  if (!spot.element) return;
  wantInText(project, spot, to);
  const holds = sideApis.get(side.key)?.holding(spot.element) ?? side.at;
  if (holds) sides.show(side.key, holds, 'text');
  sides.focus(side.key);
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
