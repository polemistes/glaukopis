/**
 * Lines that begin where the line before ended, in a text that is shown and not written in, as HTML
 * (`figures/html.ts`): their marks are given the width that the editor gives them (`continues.ts`), so that
 * nothing moves as the cursor comes to the text. The line before is found by the same rule: the last one before it, with
 * words in it, that stands in a paragraph of its own kind, whatever stands between them. They are measured once the text is
 * there, and again as it changes its size.
 */

import { ordinaryKind, renamed } from '$lib/project/model/families';
import { widen } from './continues';

/** The lines of a paragraph as it is shown: what stands between its breaks, without the signs before it. */
function linesShown(p: Element): Node[][] {
  const out: Node[][] = [[]];
  for (const node of p.childNodes) {
    const is = (css: string) => node instanceof Element && node.matches(css);
    if (is('.hard-break')) out.push([]);
    else if (!is('.linemark, .line-number, .line-margin, .run-label, .numbering-turns'))
      out.at(-1)!.push(node);
  }
  return out;
}

/** Where the last words of a line end in the window; nothing where it has none. */
function endOf(line: readonly Node[]): number | null {
  if (!line.some((node) => node instanceof Element || node.textContent?.trim())) return null;
  const range = document.createRange();
  range.setStartBefore(line[0]);
  range.setEndAfter(line.at(-1)!);
  return [...range.getClientRects()].findLast((rect) => rect.width > 0)?.right ?? null;
}

/** The kind of a paragraph as it is shown, by its id as it is now. */
const kindShown = (p: HTMLElement) => renamed(p.dataset.kind || ordinaryKind());

/** Where the line before that of a mark ends, in a text as it is shown: the one that `lineBefore` finds. */
export function endBefore(mark: Element): number | null {
  let p = mark.closest('p');
  if (!p) return null;
  const kind = kindShown(p);
  const breaks = [...p.querySelectorAll(':scope > .hard-break')];
  const isAfter = (one: Element) =>
    !!(one.compareDocumentPosition(mark) & Node.DOCUMENT_POSITION_FOLLOWING);
  let lines = linesShown(p).slice(0, breaks.filter(isAfter).length);
  for (;;) {
    for (const line of lines.reverse()) {
      const end = endOf(line);
      if (end !== null) return end;
    }
    let before = p.previousElementSibling;
    while (before && !(before instanceof HTMLParagraphElement && kindShown(before) === kind))
      before = before.previousElementSibling;
    if (!before) return null;
    p = before as HTMLParagraphElement;
    lines = linesShown(p);
  }
}

/** Sets in the lines that begin where the line before ended in a text that is shown and not written in. `_html` is what it is made of: it is gone through anew where that is another. */
export function continued(node: HTMLElement, _html: string) {
  let frame = 0;
  const later = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      // One after another: how far the first is set in is a part of where its own line ends.
      for (const mark of node.querySelectorAll<HTMLElement>('.linemark[data-continues]'))
        widen(mark, endBefore(mark));
    });
  };
  const resized = typeof ResizeObserver === 'function' ? new ResizeObserver(later) : null;
  const begin = () => {
    resized?.disconnect();
    if (node.querySelector('.linemark[data-continues]')) resized?.observe(node);
  };
  begin();
  return {
    update: begin,
    destroy() {
      cancelAnimationFrame(frame);
      resized?.disconnect();
    },
  };
}
