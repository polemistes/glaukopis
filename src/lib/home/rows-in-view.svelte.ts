/**
 * The rows of the list at the left that are in view, where not every row is
 * as high as the others: a project whose
 * tree is unfolded is as high as its row and the rows under it. Only the
 * rows the list's scroll shows, and a few round them, are drawn; the rest
 * is room kept above and below them. Where each row begins is told by the
 * one who shows them (`list-rows.ts`), so nothing is measured.
 *
 * The list scrolls as a whole, so what is in view is read from where the
 * rows begin in the element that scrolls them. Where nothing scrolls them,
 * all are drawn: a list that cannot be scrolled shows what it has. Where
 * nothing has a size (no layout), the first screenful or so is drawn.
 */

/** How far beyond what is in view rows are drawn, above and below, in pixels. */
const OVERSCAN = 340;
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

/** The row that holds a height, by where the rows begin: the last that begins at it or above. */
export function rowAt(tops: readonly number[], y: number): number {
  const rows = tops.length - 1;
  if (rows <= 0) return 0;
  let low = 0;
  let high = rows - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (tops[middle] <= y) low = middle;
    else high = middle - 1;
  }
  return low;
}

/** The rows drawn for a view from `top`, `high` pixels high: the first, and the one after the last. */
export function rowsShown(tops: readonly number[], top: number, high: number): [number, number] {
  const rows = tops.length - 1;
  if (rows <= 0) return [0, 0];
  const first = rowAt(tops, Math.max(0, top - OVERSCAN));
  const end = Math.min(rows, rowAt(tops, Math.max(0, top + high + OVERSCAN)) + 1);
  return [Math.min(first, end), end];
}

export class RowsInView {
  /** The first row drawn, and the one after the last. */
  first = $state(0);
  end = $state(0);
  #head: () => HTMLElement | undefined;
  #tops: () => readonly number[];
  #over: () => number;

  /**
   * `head` is the element the rows begin at: the room kept above those
   * drawn. `tops` says where each row begins, and after the last where the
   * rows end. `over` is how high what stays in view above the rows is, which
   * they go under.
   */
  constructor(
    head: () => HTMLElement | undefined,
    tops: () => readonly number[],
    over: () => number = () => 0,
  ) {
    this.#head = head;
    this.#tops = tops;
    this.#over = over;
  }

  /** How much room is kept above the rows drawn, and below them, in pixels. */
  get above(): number {
    return this.#tops()[this.first] ?? 0;
  }

  get below(): number {
    const tops = this.#tops();
    const last = tops[tops.length - 1] ?? 0;
    return Math.max(0, last - (tops[this.end] ?? last));
  }

  /** Reads what is in view, and draws that. */
  read() {
    const tops = this.#tops();
    const rows = Math.max(0, tops.length - 1);
    const el = this.#head();
    if (!el) {
      this.#set(...rowsShown(tops, 0, NO_LAYOUT - OVERSCAN));
      return;
    }
    const scroller = scrollerOf(el);
    if (!scroller) {
      this.#set(0, rows);
      return;
    }
    const view = scroller.getBoundingClientRect();
    const high = view.height > 0 ? view.height : NO_LAYOUT;
    this.#set(...rowsShown(tops, view.top - el.getBoundingClientRect().top, high));
  }

  #set(first: number, end: number) {
    if (first !== this.first) this.first = first;
    if (end !== this.end) this.end = end;
  }

  /** Follows the scroll of the list and the size of the window, while the rows are there. */
  follow(): () => void {
    const el = this.#head();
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

  /**
   * Scrolls the list so that a row is in view, the least that does it or,
   * with `centre`, to the middle of the view, and draws it at once. `high`
   * is how much of the row is to be seen: its own line, where rows stand
   * under it.
   */
  bring(index: number, high: number, centre = false) {
    const tops = this.#tops();
    const rows = tops.length - 1;
    if (index < 0 || index >= rows) return;
    const el = this.#head();
    const scroller = el ? scrollerOf(el) : null;
    if (el && scroller) {
      const view = scroller.getBoundingClientRect();
      const top = el.getBoundingClientRect().top - view.top + scroller.scrollTop + tops[index];
      if (centre) scroller.scrollTop = top - (scroller.clientHeight - high) / 2;
      else if (top < scroller.scrollTop + this.#over())
        scroller.scrollTop = Math.max(0, top - this.#over());
      else if (top + high > scroller.scrollTop + scroller.clientHeight)
        scroller.scrollTop = top + high - scroller.clientHeight;
    }
    this.read();
    if (index < this.first || index >= this.end)
      this.#set(Math.max(0, index - 12), Math.min(rows, index + 13));
  }
}
