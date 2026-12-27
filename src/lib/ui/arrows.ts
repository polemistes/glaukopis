/**
 * The arrows, Home and End on a button, where nothing nearer has taken them.
 *
 * Among buttons of which one is chosen (`role="radio"` within a `radiogroup`) they choose the next, the one
 * before, the first and the last, and the focus goes along. On any other button they do nothing: the web view
 * moved the cursor in the text that was written in last, behind the button, and gave that the focus.
 */

import { isSeen } from './window-parts';

/** The radio a key goes to from one of them; nothing where the key is another. */
function nextRadio(event: KeyboardEvent, at: HTMLElement): HTMLElement | undefined {
  const group = at.closest('[role="radiogroup"]');
  const all = [...(group?.querySelectorAll<HTMLButtonElement>('button[role="radio"]') ?? [])];
  const open = all.filter((one) => !one.disabled && isSeen(one));
  const i = open.indexOf(at as HTMLButtonElement);
  const to = {
    ArrowRight: i + 1,
    ArrowDown: i + 1,
    ArrowLeft: i - 1 + open.length,
    ArrowUp: i - 1 + open.length,
    Home: 0,
    End: open.length - 1,
  }[event.key];
  return to === undefined ? undefined : open[to % open.length];
}

function onkeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  if (!/^(Arrow|Home$|End$)/.test(event.key)) return;
  const at = (event.target as HTMLElement).closest<HTMLElement>('button, [role="button"]');
  if (!at) return;
  const radio = at.getAttribute('role') === 'radio' ? nextRadio(event, at) : undefined;
  if (radio) {
    event.preventDefault();
    radio.focus();
    radio.click();
    return;
  }
  const cursor = document.getSelection()?.anchorNode;
  const text = (cursor instanceof Element ? cursor : cursor?.parentElement)?.closest(
    '[contenteditable="true"]',
  );
  if (text && !text.contains(at)) event.preventDefault();
}

/** Follows the arrows in this window, until what it gives is called. */
export function followArrows(): () => void {
  window.addEventListener('keydown', onkeydown);
  return () => window.removeEventListener('keydown', onkeydown);
}
