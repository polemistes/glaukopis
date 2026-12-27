/**
 * Words with the number of a *Count* in them, as they are shown where one writes: *Figure [2]*. The number is for the
 * time being, and may be another on the pages, which alone know what stands before it there; so it stands between square
 * brackets. They are drawn by the style of it (`.counted` in `app.css`) and are no part of the text: whoever copies it,
 * searches it or counts its words has them not. On the pages, and in all that is printed, there are none.
 *
 * Everything in the window that shows what a field or a cross-reference says shows it by this.
 */

/** Some words, and where in them the number of a count stands, where one does. */
export interface Shown {
  text: string;
  counted?: { from: number; to: number };
}

/** The words before the number, the number, and those after it; all of them before it where there is none. */
export const partsOf = ({
  text,
  counted,
}: Shown): [before: string, number: string, after: string] =>
  counted
    ? [text.slice(0, counted.from), text.slice(counted.from, counted.to), text.slice(counted.to)]
    : [text, '', ''];

/** Shows them in an element. */
export function showWords(el: HTMLElement, shown: Shown) {
  const [before, number, after] = partsOf(shown);
  const there = el.querySelector('.counted')?.textContent ?? '';
  if (el.textContent === shown.text && there === number) return;
  const inner = document.createElement('span');
  inner.className = 'counted';
  inner.textContent = number;
  el.replaceChildren(...[before, number && inner, after].filter((one) => one !== ''));
}

/** The same in letters alone, as in a menu. */
export function inBrackets(shown: Shown): string {
  const [before, number, after] = partsOf(shown);
  return number ? `${before}[${number}]${after}` : before;
}
