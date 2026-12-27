/**
 * The ring of what has the focus, where the keys gave it that. The web view shows it at what Tab comes to, but not at
 * what the window itself goes to by a key, as a row by the arrows, for as long as the pointer was what gave the focus
 * last: whoever had pressed in a list, or in a text, did not see where the keys then went. What is come to so is marked
 * with `data-by-keys`, which `app.css` gives the same ring.
 */

const MARK = 'data-by-keys';

const isShown = (el: Element) => el.matches(':focus-visible');

/** Whether something has the focus by the keys, and not by a press. */
export const isByKeys = (el: Element) => el.hasAttribute(MARK) || isShown(el);

/** Whether a key was used last, and not the pointer. */
let keys = false;
export const areKeysLast = () => keys;

/** Follows what gives the focus in this window, until what it gives is called. */
export function followRing(): () => void {
  const onkeydown = () => (keys = true);
  const onpointerdown = () => (keys = false);
  const onfocusin = (event: FocusEvent) => {
    const el = event.target as Element;
    if (keys && !isShown(el)) el.setAttribute(MARK, '');
  };
  const onfocusout = (event: FocusEvent) => (event.target as Element).removeAttribute(MARK);
  window.addEventListener('keydown', onkeydown, true);
  window.addEventListener('pointerdown', onpointerdown, true);
  window.addEventListener('focusin', onfocusin, true);
  window.addEventListener('focusout', onfocusout, true);
  return () => {
    keys = false;
    window.removeEventListener('keydown', onkeydown, true);
    window.removeEventListener('pointerdown', onpointerdown, true);
    window.removeEventListener('focusin', onfocusin, true);
    window.removeEventListener('focusout', onfocusout, true);
  };
}
