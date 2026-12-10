/**
 * How high what is drawn on a surface of cards is
 * (`docs/plans/the-inbox-and-surfaces.md`, stage 2): a card inside another
 * is as high as what it shows, which only the page knows. Each card drawn is
 * measured once the page has been drawn with it, all of them together and
 * never one at a time (`project/diagram/measuring.ts`; `CLAUDE.md`, *Many of
 * a thing*), and what was measured is kept while the surface is shown, also
 * of what is no longer drawn, so that a card scrolled out of view and in
 * again stands as it stood. The layout (`inside.ts`, `cards.ts`) reads the
 * heights through `of`, and follows `version`, which rises whenever any of
 * them changed.
 */

import { Measuring } from '$lib/project/diagram/measuring';

export class Heights {
  /** Rises when a height measured is another than it was. */
  version = $state(0);
  readonly #heights = new Map<string, number>();
  readonly #measuring = new Measuring((measured) => {
    let changed = false;
    for (const [key, size] of measured) {
      // What has gone keeps the height it had; what is not laid out at all has none.
      if (!size || size.h <= 0 || this.#heights.get(key) === size.h) continue;
      this.#heights.set(key, size.h);
      changed = true;
    }
    if (changed) this.version++;
  });

  /** The height measured of what is kept under a name (`measureKey`); none where it was never drawn. */
  of = (key: string): number | undefined => this.#heights.get(key);

  /**
   * Measures what an element of the page shows under a name, now and
   * whenever its size changes, while it is drawn: as a Svelte action. With
   * no name, nothing is measured.
   */
  measure = (node: HTMLElement, key: string | null) => {
    let gone = key ? this.#measuring.watch(key, node) : null;
    return {
      update: (next: string | null) => {
        if (next === key) return;
        gone?.();
        key = next;
        gone = key ? this.#measuring.watch(key, node) : null;
      },
      destroy: () => gone?.(),
    };
  };

  /** Nothing more is measured. */
  stop() {
    this.#measuring.stop();
  }
}
