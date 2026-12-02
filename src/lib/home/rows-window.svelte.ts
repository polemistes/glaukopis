/**
 * The rows of a part of the list at the left that are in view
 * (`docs/plans/the-surface-filled-from-the-list.md`, *Many of a thing*): a
 * run of rows of one height, of which only those the list's scroll shows,
 * and a few round them, are drawn; the rest are room kept above and below
 * them. The list scrolls as a whole, so what is in view is read from where
 * the run stands in the element that scrolls it. Where nothing has a size
 * (no layout, as in the tests), the first screenful or so is drawn.
 */

/** How many rows beyond those in view are drawn, above and below. */
const OVERSCAN = 12;
/** How high the view is taken to be where it has no height. */
const NO_LAYOUT = 1200;

/** The nearest element over `el` that scrolls up and down. */
function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let at = el.parentElement; at; at = at.parentElement) {
    const y = getComputedStyle(at).overflowY;
    if (y === 'auto' || y === 'scroll') return at;
  }
  return null;
}

export class RowsWindow {
  /** The first row drawn, and the one after the last. */
  first = $state(0);
  end = $state(0);
  #rows: () => HTMLElement | undefined;
  #count: () => number;
  readonly height: number;

  constructor(rows: () => HTMLElement | undefined, count: () => number, height: number) {
    this.#rows = rows;
    this.#count = count;
    this.height = height;
  }

  /** Reads what is in view, and draws that. */
  read() {
    const el = this.#rows();
    const n = this.#count();
    if (!el) {
      this.#set(0, Math.min(n, Math.ceil(NO_LAYOUT / this.height)));
      return;
    }
    const scroller = scrollerOf(el);
    const view = scroller?.getBoundingClientRect();
    const own = el.getBoundingClientRect();
    const high = view && view.height > 0 ? view.height : NO_LAYOUT;
    const top = view ? view.top - own.top : 0;
    const from = Math.max(0, Math.floor(top / this.height) - OVERSCAN);
    const to = Math.min(n, Math.ceil((top + high) / this.height) + OVERSCAN);
    this.#set(Math.min(from, n), Math.max(from, to));
  }

  #set(first: number, end: number) {
    if (first !== this.first) this.first = first;
    if (end !== this.end) this.end = end;
  }

  /** Follows the scroll of the list and the size of the window, while the run is there. */
  follow(): () => void {
    const el = this.#rows();
    const scroller = el ? scrollerOf(el) : null;
    const read = () => this.read();
    read();
    scroller?.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      scroller?.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }

  /** Scrolls the list so that a row is in view, and draws it at once. */
  bring(index: number) {
    const el = this.#rows();
    const scroller = el ? scrollerOf(el) : null;
    if (el && scroller) {
      const view = scroller.getBoundingClientRect();
      const top =
        el.getBoundingClientRect().top - view.top + scroller.scrollTop + index * this.height;
      if (top < scroller.scrollTop) scroller.scrollTop = top;
      else if (top + this.height > scroller.scrollTop + scroller.clientHeight)
        scroller.scrollTop = top + this.height - scroller.clientHeight;
    }
    this.read();
    if (index < this.first || index >= this.end)
      this.#set(Math.max(0, index - OVERSCAN), Math.min(this.#count(), index + OVERSCAN + 1));
  }
}
