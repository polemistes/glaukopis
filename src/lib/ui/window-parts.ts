/**
 * The parts of the window, one after another by a key (F6): the list at the left, the row at the top, the
 * bar of each side, what the side shows, the pane at the right. A part is marked where it is drawn with
 * `data-window-part`. In the diagram, the list of documents and a text Tab folds, or sets a line in, and never
 * leads out of them: this does.
 */

import { reached } from './reached';

const PART = '[data-window-part]';

/** What had the focus last in each part, which has it again as the part is come back to. */
const last = new WeakMap<Element, HTMLElement>();

/** Follows the focus in this window, until what it gives is called. */
export function followParts(): () => void {
  const onfocusin = (event: FocusEvent) => {
    const at = event.target as HTMLElement;
    const part = at.closest(PART);
    if (part) last.set(part, at);
  };
  window.addEventListener('focusin', onfocusin);
  return () => window.removeEventListener('focusin', onfocusin);
}

export const isSeen = (el: Element) => el.checkVisibility?.() ?? true;

/** The parts that are seen, as they stand: those of the side at the left before those of the other, however the sides were switched. */
function parts(): HTMLElement[] {
  const all = [...document.querySelectorAll<HTMLElement>(PART)].filter(isSeen);
  const sideOf = (part: Element) => part.closest('[data-side-key]');
  const left = (part: Element) => sideOf(part)!.getBoundingClientRect().left;
  // Sorted as they stand in the page where they are of one side.
  const ofSides = all.filter(sideOf).sort((a, b) => left(a) - left(b));
  return all.map((part) => (sideOf(part) ? ofSides.shift()! : part));
}

/**
 * Gives a part the focus: what had it there last, else what is marked with `data-come-into` in it does as it is
 * told so by the event `comeinto`, else the row of a list that is marked, or the first that Tab comes to. Whether it has it.
 */
export function into(part: HTMLElement): boolean {
  const was = last.get(part);
  if (was?.isConnected && part.contains(was) && isSeen(was) && !was.matches(':disabled')) {
    was.focus({ preventScroll: true });
    if (document.activeElement === was) return true;
  }
  const takes = part.querySelector('[data-come-into]');
  if (takes && !takes.dispatchEvent(new CustomEvent('comeinto', { cancelable: true }))) return true;
  const row = [
    '[data-list] [data-marked]',
    '[role="treeitem"][data-current]',
    '[role="treeitem"][tabindex="0"]',
  ];
  const first =
    row.map((css) => part.querySelector<HTMLElement>(css)).find((el) => el && isSeen(el)) ??
    reached(part)[0];
  first?.focus();
  return !!first;
}

/** Goes to the next part of the window, or the one before. From nowhere, to what the side in use shows. */
export function toPart(by: 1 | -1) {
  const all = parts();
  const at = all.indexOf(document.activeElement?.closest(PART) as HTMLElement);
  if (at < 0) {
    const views = all.filter((part) => part.dataset.windowPart === 'view');
    const inUse = views.find((part) => part.closest('.focused')) ?? views[0];
    if (inUse && into(inUse)) return;
  }
  for (let n = 1; n <= all.length; n++) {
    const next = all[(Math.max(at, 0) + by * n + all.length * 2) % all.length];
    if (into(next)) return;
  }
}
