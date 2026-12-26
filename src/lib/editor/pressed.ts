/**
 * Where a text was pressed, kept until its editor is there to put the cursor in it. A text that is only read gets its
 * editor by the press, a moment after it, and meanwhile what stands over it may have become higher or lower, as an empty
 * text that is closed again. So the place is kept from the corner of what was pressed, and not from that of the window.
 */

/** A point of the window, or of an element that stays where the text is (`on`). */
export interface Pressed {
  left: number;
  top: number;
  on?: Element;
}

/** A point of the window, as one of an element there. */
export function pressedOn(on: Element, { left, top }: { left: number; top: number }): Pressed {
  const corner = on.getBoundingClientRect();
  return { left: left - corner.left, top: top - corner.top, on };
}

/** Where that is in the window now. */
export function pressedNow({ left, top, on }: Pressed): { left: number; top: number } {
  const corner = on?.getBoundingClientRect();
  return corner ? { left: left + corner.left, top: top + corner.top } : { left, top };
}
