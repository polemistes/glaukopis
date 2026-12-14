/**
 * What the fonts have, asked of the core once for each family and kept: the
 * weights, the widths and the other forms that can be chosen.
 */

import { pagesFont, type FontHas } from '$lib/api/pages';

class Known {
  #all = $state.raw<Record<string, FontHas | null>>({});
  /** The files that a document carried of each family when it was asked for. */
  readonly #asked = new Map<string, string>();

  /**
   * Asks for a family, the first time, and again where the document carries
   * other files of it: `files`, by their hashes. What was told stays until
   * then. One of the document's names is no family, and is not asked for.
   */
  ask(family: string, files: readonly string[] = []) {
    const carried = files.join();
    if (!family || family.startsWith('@') || this.#asked.get(family) === carried) return;
    this.#asked.set(family, carried);
    pagesFont(family, files)
      .then((has) => {
        if (this.#asked.get(family) === carried)
          this.#all = { ...this.#all, [family]: has ?? null };
      })
      // Nothing is known of it then, and what is usual is offered.
      .catch((error) => console.error('what a font has could not be told', family, error));
  }

  /** What a family has: null of one that is not there, undefined while nothing is known of it. */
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
