/**
 * What a press selects among things that stand in an order, with the keys
 * held: one alone, with Ctrl (Cmd on a Mac) one more or one less, with Shift
 * all from the one pressed last. Pure, for whatever shows such things.
 */

export interface Modifiers {
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}

/** How a press selects: one alone, one added or taken away, or all from the one pressed last. */
export type SelectionHow = 'one' | 'toggle' | 'range';

/** How a press with the keys held selects: Shift takes a range, Ctrl (Cmd on a Mac) adds or takes away, else one. */
export function selectionHow(mods: Modifiers): SelectionHow {
  return mods.shiftKey ? 'range' : mods.ctrlKey || mods.metaKey ? 'toggle' : 'one';
}

/** The ids in `order` from the one at one place to the one at another, whichever way, ending with the second. */
function rangeOf(order: readonly string[], from: number, to: number): string[] {
  const [lo, hi] = from < to ? [from, to] : [to, from];
  const ids = order.slice(lo, hi + 1);
  return from < to ? ids : ids.reverse();
}

/**
 * What is selected once a thing is pressed among others that stand in an
 * order, as the library's list selects: `one` selects the one pressed
 * alone; `toggle` adds it, or takes it away where it is selected; `range`
 * selects every one from
 * the one pressed last (`last`) to this one in the order they stand
 * (`order`: on a surface as they are read, in a list as it is listed),
 * ending with this one, and replaces what was selected. Where a range cannot
 * be taken, as no `last`, or one that is not in `order`, the one pressed is
 * selected alone.
 */
export function selectionAfter(
  selected: readonly string[],
  order: readonly string[],
  pressed: string,
  last: string | null,
  how: SelectionHow,
): string[] {
  if (how === 'toggle')
    return selected.includes(pressed)
      ? selected.filter((x) => x !== pressed)
      : [...selected, pressed];
  if (how === 'range' && last !== null) {
    const from = order.indexOf(last);
    const to = order.indexOf(pressed);
    if (from >= 0 && to >= 0) return rangeOf(order, from, to);
  }
  return [pressed];
}
