/**
 * The focus as a key takes away what has it: a name that was written in place and is kept, a row that is deleted,
 * a button that cannot be pressed any more. The web view gives it to nothing then, and the next key does nothing.
 * It goes back to what had it before, where that is still there, else to the first in the same part of the window
 * or the same dialog. Menus, popovers and what is written on the pages have rules of their own, and what is pressed
 * with the pointer is left.
 */

import { focusAgain } from './focus-again';
import { into, isSeen } from './window-parts';

const WITHIN = 'dialog, .popover, [data-window-part]';

/** What had the focus, the last of them last, and what each stood in. */
let had: { el: HTMLElement; within: HTMLElement | null }[] = [];
const MOST = 40;

const isThere = (el: HTMLElement) => el.isConnected && !el.matches(':disabled') && isSeen(el);
const isNowhere = () => !document.activeElement || document.activeElement === document.body;

/** What a side of the window comes to show has the keys, where nothing has them, as when what it was opened from is gone. */
export function takeIfNowhere(el: HTMLElement | null | undefined) {
  if (isNowhere()) el?.focus({ preventScroll: true });
}

/** Gives the focus to what had it last and is still there, within the same as what `lost` it, else to the first there. */
export function giveBack(lost: HTMLElement | null = null) {
  const within = (had.find((one) => one.el === lost) ?? had[had.length - 1])?.within;
  const back = had.findLast((one) => (!within || one.within === within) && isThere(one.el));
  if (back) focusAgain(back.el);
  if (isNowhere() && within?.isConnected && isSeen(within)) into(within);
}

/** How long after a key what it did is looked at: at once, and as what it asked for has been written to disk. */
const LOOKED_AT = [40, 400, 1200];

/** Keeps the focus in this window, until what it gives is called. */
export function keepFocus(): () => void {
  let timers: ReturnType<typeof setTimeout>[] = [];
  const onfocusin = (event: FocusEvent) => {
    const el = event.target as HTMLElement;
    had = had.filter((one) => one.el !== el).slice(1 - MOST);
    had.push({ el, within: el.closest<HTMLElement>(WITHIN) });
  };
  const onkeydown = () => {
    timers.forEach(clearTimeout);
    timers = [];
    // Lost before the key, as by a press: it is not the key that took it.
    if (isNowhere()) return;
    timers = LOOKED_AT.map((after) =>
      setTimeout(() => {
        const at = had[had.length - 1]?.el;
        if (!at || !isNowhere() || isThere(at)) return;
        if (!at.closest('.menu, .popover, [data-pen]')) giveBack(at);
      }, after),
    );
  };
  window.addEventListener('focusin', onfocusin);
  window.addEventListener('keydown', onkeydown, true);
  return () => {
    timers.forEach(clearTimeout);
    window.removeEventListener('focusin', onfocusin);
    window.removeEventListener('keydown', onkeydown, true);
  };
}
