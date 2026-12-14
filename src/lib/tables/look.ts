/**
 * How a table looks where it is written and where it is shown: as the
 * design of the document has its tables. What is said here is read by the
 * style sheet (`app.css`, the section on tables).
 */

import type { DesignShown } from '$lib/api/design';

/** Sets an attribute, or takes it away, where it is not so already. */
export function say(el: HTMLElement, name: string, value: string | null) {
  if (value === null) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

/**
 * Where what is said of the table stands, over it unless the design has it
 * under; the lines of the table, over and under it and under its headings
 * unless the design has others or none; and whether the headings are bold,
 * which they are not unless the design has them so.
 */
export function dress(figure: HTMLElement, shown: DesignShown | undefined) {
  say(figure, 'data-caption', shown && !shown.tables.captionOver ? 'below' : null);
  say(figure, 'data-rules', shown ? rulesOf(shown.lines) : null);
  say(figure, 'data-bold-headings', shown?.lines.bold ? '' : null);
}

/** The lines of a table as the style sheet draws them: between all that is in it, none at all, or the usual. */
function rulesOf({ top, head, foot, rows, columns }: DesignShown['lines']): string | null {
  if (rows || columns) return 'grid';
  return top || head || foot ? null : 'none';
}
