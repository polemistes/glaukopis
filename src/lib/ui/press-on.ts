/**
 * A press beside a menu or a popover closes it and goes on to the text that lies there: the cursor is put where one
 * pressed. What was pressed is a sheet over the window, which is gone as soon as it is pressed, and the web view
 * sends the rest of the press to nothing: the text did not hear of it and had no focus, so that what was typed went
 * nowhere until one had pressed once more.
 */

import { focusAgain } from './focus-again';

export function pressOn({ clientX: x, clientY: y, button }: PointerEvent) {
  if (button) return;
  // After the web view has done with the press, and taken the focus.
  setTimeout(() => {
    const text = document
      .elementFromPoint?.(x, y)
      ?.closest<HTMLElement>('[contenteditable="true"]');
    const at = text && document.caretRangeFromPoint(x, y);
    if (!at || !text.contains(at.startContainer)) return;
    if (!text.contains(document.activeElement)) focusAgain(text);
    getSelection()?.collapse(at.startContainer, at.startOffset);
  });
}
