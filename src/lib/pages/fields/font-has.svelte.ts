/**
 * What the fonts have, asked of the core once for each family and kept: the
 * weights, the widths and the other forms that can be chosen.
 */

import { pagesFont, type FontHas } from '$lib/api/pages';

class Known {
  #all = $state.raw<Record<string, FontHas | null>>({});
  #asked = new Set<string>();

  /** Asks for a family, the first time. One of the document's names is no family, and is not asked for. */
  ask(family: string) {
    if (!family || family.startsWith('@') || this.#asked.has(family)) return;
    this.#asked.add(family);
    pagesFont(family)
      .then((has) => (this.#all = { ...this.#all, [family]: has ?? null }))
      // Nothing is known of it then, and what is usual is offered.
      .catch((error) => console.error('what a font has could not be told', family, error));
  }

  /** What a family has: null of one that is not on this computer, undefined while nothing is known of it. */
  of(family: string): FontHas | null | undefined {
    return Object.hasOwn(this.#all, family) ? this.#all[family] : undefined;
  }

  /** Forgets it all, for the tests. */
  forget() {
    this.#all = {};
    this.#asked.clear();
  }
}

export const fontHas = new Known();
