/**
 * What the window of the pages asks of the window it belongs to: to show in
 * the text a word that was double-clicked on them, and to have the pages in
 * its side again. Either may have to wait until the document is open here,
 * as where the writer has gone to the library, or closed it, meanwhile.
 */

import { untrack } from 'svelte';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { inTauri } from '$lib/api/backend';
import type { PagesLeft } from '$lib/api/pages';
import { PROJECT } from '$lib/project/model/types';
import { sideApis } from '$lib/project/side-api.svelte';
import { sides } from '$lib/project/sides.svelte';
import { type MapSide } from '$lib/api/arrangement';
import { router } from '$lib/state/router.svelte';
import { showInTextOf } from '../going.svelte';
import { pagesApart } from './apart.svelte';
import { BACK, CLOSED, hear, READY, TEXT, type TextAsked } from './between';
import { type Shown } from '$lib/api/pages';

/** What is asked: the document, as the pages have it, with a word of it to show in its text; or, without one, its pages. */
interface Asked {
  project: string;
  at: string;
  text?: TextAsked;
  left?: PagesLeft | null;
}

/** Comes to the front, where the desktop lets a window do so. */
function toFront() {
  if (!inTauri) return;
  getCurrentWindow()
    .setFocus()
    .catch((error) => console.warn('the window did not come to the front', error));
}

/** The side that is meant, of those that show the document: for a word one that shows its text; else that which the pages follow. */
function sideOf({ project, text }: Asked): MapSide | undefined {
  const own = pagesApart.side;
  const all = sides.maps.filter((s) => s.project === project);
  if (own && all.includes(own)) all.unshift(own);
  return (text && all.find((s) => s.mode === 'text')) ?? all[0];
}

/** Hears the window of the pages, and has it follow its side, while what calls it is there: called as the window is made. */
export function hearPagesWindow() {
  pagesApart.follow();

  let asked = $state.raw<Asked | null>(null);
  /** What was gone to for what is asked, so that it is gone to once. */
  let opened: Asked | null = null;

  /** Goes once to where the document of what is asked is shown. */
  function openFor(what: Asked, go: (mode: 'text' | 'pages') => void) {
    if (opened === what) return;
    opened = what;
    untrack(() => go(what.text ? 'text' : 'pages'));
  }

  // What is asked is done once the document is open in a side. It depends on where one is, and
  // on the sides and what they show.
  $effect(() => {
    const what = asked;
    if (!what) return;
    const { project, at, text, left } = what;
    const view = router.route.view;
    if (view !== 'project' && view !== 'file')
      return openFor(what, (mode) => router.go({ view: 'project', project, at, mode }));
    const side = sideOf(what);
    if (!side) return openFor(what, (mode) => sides.beside(project, at, mode));
    const api = sideApis.get(side.key);
    if (api?.open.state === 'failed') {
      asked = null;
      return;
    }
    const there = api?.open.project;
    if (!there?.node(PROJECT) || !side.at) return;
    const pages = side.mode === 'pages' ? api!.pages() : undefined;
    // Turned to its pages already, the side has them in a moment.
    if (!text && side.mode === 'pages' && !pages) return;
    asked = null;
    untrack(() => {
      if (text) return showInTextOf(side, there, text.spot, text.to);
      if (pages && left) pages.standAt(left);
      if (!pages) {
        if (left) api!.open.pages = { ...api!.open.pages, [at]: left };
        sides.setMode(side.key, 'pages');
      }
      sides.focus(side.key);
    });
  });

  $effect(() => {
    const stops = [
      hear(READY, () => pagesApart.ready()),
      hear(CLOSED, () => pagesApart.gone()),
      hear<TextAsked>(TEXT, (text) => {
        asked = { project: text.project, at: pagesApart.shown?.at ?? PROJECT, text };
        toFront();
      }),
      hear<Shown>(BACK, ({ project, at, left }) => {
        pagesApart.leaving();
        asked = { project, at, left };
        toFront();
      }),
    ];
    return () => stops.forEach((stop) => void stop.then((f) => f()));
  });
}
