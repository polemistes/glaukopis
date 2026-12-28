/** The lines of a paragraph, parted by its line breaks, each with the mark at its start. */

import type { Inline, InlineLineMark } from '$lib/api/text';

/** A line of a paragraph: the mark that begins it, if any, and what stands in it after the mark. */
export interface Line {
  mark: InlineLineMark | null;
  content: Inline[];
}

/** The lines of what stands in a paragraph; one without a break is one line, and so is an empty one. */
export function linesOf(content: Inline[]): Line[] {
  const out: Line[] = [];
  let line: Inline[] = [];
  const close = () => {
    const mark = line[0]?.kind === 'linemark' ? line[0] : null;
    out.push({ mark, content: mark ? line.slice(1) : line });
    line = [];
  };
  for (const i of content) {
    if (i.kind === 'break') close();
    else line.push(i);
  }
  close();
  return out;
}
