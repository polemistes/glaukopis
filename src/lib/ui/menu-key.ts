/**
 * The key for a menu, and Shift+F10. The web view tells of it as of a right click, at the lower left corner of
 * what has the focus: where that corner is round, or what has the focus is a whole list, the right click fell on
 * what lies there, and no menu came or that of something else. It is given to what has the focus, or in a list
 * to the row that the keys have come to. In a text it comes where the cursor is, and is left as it is.
 */

/** The key as it was pressed last, until the pointer is used. */
let pressed: KeyboardEvent | null = null;

const isMenuKey = (event: KeyboardEvent) =>
  event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey);

/** What the menu is to be of. */
function meant(): Element | null {
  const at = document.activeElement;
  if (!at || at === document.body || (at as HTMLElement).isContentEditable) return null;
  if (at.matches('input, textarea')) return null;
  const row = at.getAttribute('aria-activedescendant');
  return (row && document.getElementById(row)) || at;
}

/** Follows the key in this window, until what it gives is called. */
export function followMenuKey(): () => void {
  const onkeydown = (event: KeyboardEvent) => {
    if (isMenuKey(event)) pressed = event;
  };
  const onpointerdown = () => (pressed = null);
  const oncontextmenu = (event: MouseEvent) => {
    const key = pressed;
    pressed = null;
    if (!key) return;
    // Who has the focus has opened its menu by the key itself.
    if (key.defaultPrevented) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const at = meant();
    if (!at || at.contains(event.target as Node)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const box = at.getBoundingClientRect();
    at.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        button: 2,
        clientX: box.left + Math.min(16, box.width / 2),
        clientY: box.bottom - Math.min(4, box.height / 2),
      }),
    );
  };
  window.addEventListener('keydown', onkeydown, true);
  window.addEventListener('pointerdown', onpointerdown, true);
  window.addEventListener('contextmenu', oncontextmenu, true);
  return () => {
    window.removeEventListener('keydown', onkeydown, true);
    window.removeEventListener('pointerdown', onpointerdown, true);
    window.removeEventListener('contextmenu', oncontextmenu, true);
  };
}
