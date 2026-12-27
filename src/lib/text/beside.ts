/** A press beside the lines of a text: it goes to the one that is nearest, rather than that the focus is lost. */

import { pressedOn, type Pressed } from '$lib/editor/pressed';
import type { Part } from './TextSection.svelte';

/** Where a press beside the name and the text of an element, or between them, puts the cursor: in the nearer of the two, where the press was. */
export function besidePart(
  section: Element,
  { clientX, clientY }: Pick<MouseEvent, 'clientX' | 'clientY'>,
): { part: Part; at: Pressed } | null {
  const heading = section.querySelector(':scope > .content > .heading');
  const text = section.querySelector(':scope > .content > .body');
  const inText = text && (!heading || clientY >= heading.getBoundingClientRect().bottom);
  const near = inText ? text : heading;
  if (!near) return null;
  const r = near.getBoundingClientRect();
  const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
  const left = clamp(clientX, r.left + 1, r.right - 1);
  const top = clamp(clientY, r.top + 1, r.bottom - 1);
  return { part: inText ? 'body' : 'title', at: pressedOn(near, { left, top }) };
}
