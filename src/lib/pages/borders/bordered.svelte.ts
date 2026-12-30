/**
 * The maps of the pages whose borders are shown, while the switch is on
 * (`borders.ts`): asked for as the pages in view change, and anew when the
 * pages are made again.
 */

import type { PageMap } from '$lib/api/pages';
import { settings } from '$lib/state/settings.svelte';
import type { Pages } from '../pages.svelte';

export class Bordered {
  /** The maps of the pages that are drawn, as far as they have come; none while the borders are not shown. */
  maps = $state.raw<ReadonlyMap<number, PageMap>>(new Map());

  readonly #pages: Pages;
  readonly #drawn: () => readonly number[];
  #turn = 0;

  constructor(pages: Pages, drawn: () => readonly number[]) {
    this.#pages = pages;
    this.#drawn = drawn;
  }

  /** Whether the borders are shown: a setting of this computer. */
  get shown(): boolean {
    return settings.value.pagesBorders;
  }

  /** Keeps the maps to the pages drawn: called as the view is made. */
  follow() {
    $effect(() => {
      const turn = ++this.#turn;
      if (!this.shown) {
        if (this.maps.size) this.maps = new Map();
        return;
      }
      const pages = this.#pages;
      // Read, so that the maps are asked for again when the pages are made anew.
      void pages.pages;
      const wanted = [...this.#drawn()];
      void pages.maps(wanted).then(() => {
        if (turn !== this.#turn) return;
        const maps = new Map<number, PageMap>();
        for (const n of wanted) {
          const map = pages.mapNow(n);
          if (map) maps.set(n, map);
        }
        this.maps = maps;
      });
    });
  }
}
