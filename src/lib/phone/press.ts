/**
 * A long press, on the phone: a row held for half a second, without moving,
 * is chosen (`choosing.ts`) and not opened. Android's web view says a long
 * press as the menu of the context too, which is taken for one and shown no
 * menu. The tap that ends a long press is swallowed, so that what is held
 * is not opened as well.
 */

/** How long a press is held to be a long one, in milliseconds. */
export const LONG = 500;
/** How far a finger may move, in pixels, and the press still be one: further, and it scrolls. */
const STILL = 10;

/** Makes a long press on the node call `long`; a short one is left to its click. */
export function longPress(node: HTMLElement, long: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let start: { x: number; y: number } | null = null;
  let fired = false;

  const fire = () => {
    clearTimeout(timer);
    timer = undefined;
    if (fired) return;
    fired = true;
    long();
  };
  const cancel = () => {
    clearTimeout(timer);
    timer = undefined;
    start = null;
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    fired = false;
    start = { x: e.clientX, y: e.clientY };
    clearTimeout(timer);
    timer = setTimeout(fire, LONG);
  };
  const move = (e: PointerEvent) => {
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > STILL) cancel();
  };
  const menu = (e: Event) => {
    e.preventDefault();
    // A press already taken for a long one is not taken twice.
    if (!fired) {
      fire();
      // The click that may follow a menu asked by the mouse is its own: not swallowed.
      if (!start) fired = false;
    }
  };
  const click = (e: MouseEvent) => {
    if (!fired) return;
    fired = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  };

  node.addEventListener('pointerdown', down);
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerup', cancel);
  node.addEventListener('pointercancel', cancel);
  node.addEventListener('pointerleave', cancel);
  node.addEventListener('contextmenu', menu);
  node.addEventListener('click', click, true);
  return () => {
    cancel();
    node.removeEventListener('pointerdown', down);
    node.removeEventListener('pointermove', move);
    node.removeEventListener('pointerup', cancel);
    node.removeEventListener('pointercancel', cancel);
    node.removeEventListener('pointerleave', cancel);
    node.removeEventListener('contextmenu', menu);
    node.removeEventListener('click', click, true);
  };
}
