/**
 * The window of the pages, as the window it belongs to has it: there is one
 * at the most. It shows the document of the side its pages were taken out
 * of, and follows that side to another element and another document as the
 * pages would have done in it (`follow`). What it asks of this window in
 * its turn is answered in `asked.svelte.ts`.
 */

import { untrack } from 'svelte';
import { pagesWindow, type Spot, type Shown } from '$lib/api/pages';
import { t } from '$lib/i18n';
import { typesetAt } from '$lib/document/documents.svelte';
import { PROJECT } from '$lib/project/model/types';
import { openProjects } from '$lib/opened/open-projects.svelte';
import { isMap, sides } from '$lib/sides/sides.svelte';
import type { MapSide } from '$lib/api/arrangement';
import { notifyError } from '$lib/ui/toast.svelte';
import type { KindOf } from '$lib/api/pages';
import { ownLabel, pagesLabel, PLACE, SHOW, tell, type GoAsked } from './between';

class PagesApart {
  /** What it was told to show last; nothing while there is no such window. */
  shown = $state.raw<Shown | null>(null);
  /** Whether its page has said that it can be told. */
  #ready = $state(false);
  /** The side it follows, by its key and its place among the sides. */
  #of = $state.raw<{ key: string; place: number } | null>(null);
  /** The place it is to go to once it can be told. */
  #place: GoAsked | null = null;
  /** Whether it is being made, or brought to the front: the button pressed twice asks once. */
  #taking = false;
  /** Whether it is on its way out, its pages put back; and those who wait until it is gone. */
  #leaving = false;
  #waiting: (() => void)[] = [];

  /**
   * The side it follows: that its pages were taken out of, or the one that
   * has come in its place, as another document opened there has; where that
   * shows no document, the other.
   */
  get side(): MapSide | undefined {
    if (!this.#of) return undefined;
    const { key, place } = this.#of;
    return [sides.byKey(key), sides.sides[place]].find(isMap) ?? sides.map;
  }

  /**
   * Shows the pages of a side in it: it is made, or comes to the front where
   * it is there, and follows that side from now on. Whether it could be.
   */
  async take(key: string, shown: Shown): Promise<boolean> {
    if (this.#taking) return false;
    this.#taking = true;
    try {
      return await this.#take(key, shown);
    } finally {
      this.#taking = false;
    }
  }

  async #take(key: string, shown: Shown): Promise<boolean> {
    if (this.#leaving) await new Promise<void>((gone) => this.#waiting.push(gone));
    const before = [this.shown, this.#of] as const;
    this.shown = shown;
    this.#of = { key, place: sides.indexOf(key) };
    try {
      await pagesWindow(shown);
    } catch (error) {
      [this.shown, this.#of] = before;
      notifyError(t('pages-window-failed'), error);
      return false;
    }
    if (this.#ready) this.#show(shown);
    return true;
  }

  #show(shown: Shown) {
    this.shown = shown;
    tell(pagesLabel(ownLabel()), SHOW, shown);
  }

  /** Goes to a place on its pages, where they have the element of it, and brings it to the front. Whether they have. */
  goTo(project: string, to: { spot: Spot } | { kind: KindOf }): boolean {
    const { shown } = this;
    // A kind is of every document of the project; a place, of the one it shows.
    const has =
      !this.#leaving &&
      shown?.project === project &&
      ('kind' in to ||
        (!!to.spot.element &&
          openProjects.get(project)?.project?.tree(shown.at).depth.has(to.spot.element)));
    if (!has) return false;
    const place: GoAsked = { project, ...to };
    if (this.#ready) tell(pagesLabel(ownLabel()), PLACE, place);
    else this.#place = place;
    pagesWindow(shown).catch((error) => console.warn('the pages did not come to the front', error));
    return true;
  }

  /** Its page can be told: what it is to show, which may be another than it was made with. */
  ready() {
    this.#ready = true;
    if (this.shown) this.#show(this.shown);
    if (this.#place) tell(pagesLabel(ownLabel()), PLACE, this.#place);
    this.#place = null;
  }

  /** Its pages are put back, and it is on its way out. */
  leaving() {
    this.#leaving = true;
  }

  /** It is gone. */
  gone() {
    this.shown = this.#of = this.#place = null;
    this.#ready = this.#leaving = false;
    for (const told of this.#waiting.splice(0)) told();
  }

  /** The document of the side it follows; nothing while that has none, as a document that is being opened. */
  #now(side: MapSide | undefined): Shown | null {
    const project = openProjects.get(side?.project)?.project;
    if (!side?.at || !project?.node(PROJECT)) return null;
    // One that is gone is in no document: the side turns to another in a moment.
    if (!project.node(side.at)) return null;
    return { project: side.project, at: typesetAt(project, side.at) };
  }

  /** Follows the side, while what calls it is there: called as a component is made. */
  follow() {
    $effect(() => {
      if (!this.#ready) return;
      const side = this.side;
      const now = this.#now(side);
      const place = side ? sides.indexOf(side.key) : -1;
      untrack(() => {
        if (!side) return;
        if (this.#of?.key !== side.key || this.#of.place !== place)
          this.#of = { key: side.key, place };
        const { shown } = this;
        if (now && (now.project !== shown?.project || now.at !== shown.at)) this.#show(now);
      });
    });
  }
}

export const pagesApart = new PagesApart();
