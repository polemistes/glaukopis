/**
 * The place in a text kept as the text's width changes, as when the outline
 * beside it is closed or the window made narrower: the paragraph at the top
 * of the view stays at the top, as far into it as it was. WebKit, the web
 * view on Linux and macOS, keeps no place by itself: the view stays as many
 * pixels from the beginning, and the text, set anew in another width, has
 * become longer or shorter above it.
 *
 * What is at the top is looked for as the text is scrolled, at the width
 * it has then; when the width has changed, it is brought back. One look at
 * the top of the view, however long the text.
 */

/** Where the reader is: a block, how far into it the top of the view was, and the width it was set in. */
export interface Place {
  block: Element;
  /** From the block's beginning to the top of the view, in pixels: below nought where the block begins lower. */
  into: number;
  height: number;
  width: number;
}

/** What the place is kept by: a paragraph of a text, as an editor or as it is drawn, else the element's section. */
export function blockOf(hit: Element, column: Element): Element | null {
  let at: Element | null = hit;
  while (at && at !== column) {
    const parent: Element | null = at.parentElement;
    if (parent?.classList.contains('prose')) return at;
    at = parent;
  }
  return hit.closest('[data-section]');
}

/** What is at the top of `scroller`'s view, in `column`. */
export function placeIn(scroller: Element, column: Element): Place | null {
  const box = scroller.getBoundingClientRect();
  const set = column.getBoundingClientRect();
  for (const dy of [4, 24, 64, 128])
    for (const x of [set.left + set.width / 2, set.left + 24]) {
      const hit = document.elementFromPoint(x, box.top + dy);
      const block = hit && column.contains(hit) ? blockOf(hit, column) : null;
      if (!block) continue;
      const shape = block.getBoundingClientRect();
      return { block, into: box.top - shape.top, height: shape.height, width: set.width };
    }
  return null;
}

/**
 * How far to scroll for the place to be at the top again: where the view
 * began within the block, as the same share of it, the block being set in
 * more lines or fewer now; where the block began below the top, as far below.
 */
export function scrollFor(place: Place, top: number, blockTop: number, height: number): number {
  const into =
    place.into > 0 && place.height > 0 ? (place.into / place.height) * height : place.into;
  return blockTop + into - top;
}

/**
 * Keeps the place of the text in `scroller` as `column` changes its width;
 * gives what stops it.
 */
export function keepPlace(scroller: HTMLElement, column: HTMLElement): () => void {
  let kept: Place | null = null;
  let frame = 0;

  const look = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      // A width changed and not yet answered: the place is the one before.
      if (kept && column.getBoundingClientRect().width !== kept.width) return;
      kept = placeIn(scroller, column);
    });
  };

  const watch = new ResizeObserver(() => {
    const width = column.getBoundingClientRect().width;
    if (kept && width === kept.width) return;
    if (kept?.block.isConnected) {
      const box = scroller.getBoundingClientRect();
      const shape = kept.block.getBoundingClientRect();
      scroller.scrollTop += scrollFor(kept, box.top, shape.top, shape.height);
    }
    kept = placeIn(scroller, column);
  });
  watch.observe(column);
  scroller.addEventListener('scroll', look, { passive: true });
  look();

  return () => {
    cancelAnimationFrame(frame);
    watch.disconnect();
    scroller.removeEventListener('scroll', look);
  };
}
