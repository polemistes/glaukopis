/**
 * Gives something the focus again, as when a menu or a window over it has
 * closed, and leaves what one was reading where it was. WebKitGTK scrolls to
 * the cursor of a text that gets the focus also where it is asked not to
 * (`preventScroll`), so that the text went to the place of the cursor however
 * far from it one had read.
 */
export function focusAgain(el: HTMLElement) {
  const places: [Element, number, number][] = [];
  for (let at = el.parentElement; at; at = at.parentElement)
    if (at.scrollHeight > at.clientHeight || at.scrollWidth > at.clientWidth)
      places.push([at, at.scrollTop, at.scrollLeft]);
  el.focus({ preventScroll: true });
  for (const [at, top, left] of places) {
    if (at.scrollTop !== top) at.scrollTop = top;
    if (at.scrollLeft !== left) at.scrollLeft = left;
  }
}
