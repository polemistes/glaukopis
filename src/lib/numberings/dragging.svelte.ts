/**
 * A number dragged, in the text and on the pages: while it is, the number is shown at the line where it would come to stand, and that
 * line is marked (`NumberField.svelte`). What is under the pointer is told by whoever has the text or the page; what the drop does is
 * in `moving.ts`.
 */

import type { RectLike } from '$lib/ui/floating';

/** Where a number that is dragged would come to stand, in the window: the number itself, and the line it would be of. */
export interface Landing {
  rect: RectLike;
  line: Pick<RectLike, 'left' | 'top' | 'right' | 'bottom'>;
}

class NumberDrag {
  now = $state.raw<{ label: string; x: number; y: number; on: Landing | null } | null>(null);
}

export const numberDrag = new NumberDrag();

/** How far the pointer goes before a press is a drag. */
const FAR = 5;

/**
 * Follows a press on a number: call it from `pointerdown`. `over` tells what the number would land on at a point of the window, and
 * `drop` does it. `scrolls` scrolls what is under the pointer by a step where that is near its edge, and says whether it did. A
 * press that does not move stays one, and Escape leaves the number where it is. The function returned looks once more at what is
 * under the pointer, as where that has only now come.
 */
export function dragNumber<On extends Landing>(
  event: PointerEvent,
  ask: {
    label: string;
    over: (x: number, y: number) => On | null;
    drop: (on: On) => void;
    scrolls?: (x: number, y: number) => boolean;
  },
): () => void {
  if (event.button !== 0) return () => {};
  const [x, y] = [event.clientX, event.clientY];
  let on: On | null = null;
  let begun = false;
  let last = { x, y };
  let scrolling = 0;

  /** The number is shown where it would land, with the pointer where it is. */
  const look = () => {
    if (!begun) return;
    on = ask.over(last.x, last.y);
    numberDrag.now = { label: ask.label, ...last, on };
  };
  const scroll = () => {
    if (scrolling || !ask.scrolls) return;
    const step = () => {
      scrolling = 0;
      if (!begun || !ask.scrolls!(last.x, last.y)) return;
      look();
      scrolling = requestAnimationFrame(step);
    };
    scrolling = requestAnimationFrame(step);
  };

  const move = (e: PointerEvent) => {
    if (!begun && Math.hypot(e.clientX - x, e.clientY - y) < FAR) return;
    if (!begun) {
      begun = true;
      document.body.classList.add('dragging');
      window.getSelection()?.removeAllRanges();
    }
    e.preventDefault();
    last = { x: e.clientX, y: e.clientY };
    look();
    scroll();
  };
  const end = (isDropped: boolean) => {
    window.removeEventListener('pointermove', move, true);
    window.removeEventListener('pointerup', up, true);
    window.removeEventListener('pointercancel', cancel, true);
    window.removeEventListener('keydown', key, true);
    window.removeEventListener('scroll', look, true);
    cancelAnimationFrame(scrolling);
    if (!begun) return;
    begun = false;
    document.body.classList.remove('dragging');
    numberDrag.now = null;
    // The click that comes after a drag is none.
    const swallow = (e: MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
    };
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, true), 0);
    if (isDropped && on) ask.drop(on);
  };
  const up = () => end(true);
  const cancel = () => end(false);
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !begun) return;
    e.preventDefault();
    e.stopPropagation();
    end(false);
  };
  window.addEventListener('pointermove', move, true);
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', cancel, true);
  window.addEventListener('keydown', key, true);
  // By the wheel, with the pointer where it is.
  window.addEventListener('scroll', look, true);
  return look;
}
