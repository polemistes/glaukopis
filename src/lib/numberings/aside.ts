/**
 * The numbers in a margin that belong to a place within the text. Each stands beside the line that its place falls in as the text is
 * laid out, which is known only when it has been, and two of one numbering in the same line stand beside each other in
 * the order of the text.
 */

/** A number, and where the line stands that its place is in. */
interface Aside {
  /** The room that it is in: numbering and margin. */
  room: string;
  isLeft: boolean;
  /** How high its line stands in the window. */
  line: number;
  width: number;
}

const BETWEEN = 4;

/** How far from its room each of some numbers is moved out, so that those in one line are beside each other. In the order of the text. */
export function movedOut(all: readonly Aside[]): number[] {
  const out = all.map(() => 0);
  const lines = new Map<string, number[]>();
  for (const [n, { room, line }] of all.entries()) {
    const key = `${room}:${Math.round(line / 3)}`;
    lines.set(key, [...(lines.get(key) ?? []), n]);
  }
  for (const line of lines.values()) {
    // At the left the last of them is the nearest to the text, at the right the first.
    if (all[line[0]].isLeft) line.reverse();
    let far = 0;
    for (const n of line) {
      out[n] = far;
      far += all[n].width + BETWEEN;
    }
  }
  return out;
}

/** The numbers of places that stand in a margin. */
export const ASIDE = '.line-number[data-place]:not([data-side="text"], [data-side="above"])';

/** Where the first word after an element stands, among what is in its paragraph; else the last before it. */
function wordBeside(el: HTMLElement, p: Element): DOMRect | null {
  const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
  let before: Text | null = null;
  const range = document.createRange();
  for (let text = walk.nextNode() as Text | null; text; text = walk.nextNode() as Text | null) {
    const isAfter = !!(el.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING);
    const at = text.data.search(/\S/);
    if (at < 0) continue;
    if (isAfter) {
      range.setStart(text, at);
      range.setEnd(text, at + 1);
      return range.getClientRects?.()[0] ?? null;
    }
    before = text;
  }
  if (!before) return null;
  range.setStart(before, Math.max(0, before.data.trimEnd().length - 1));
  range.setEnd(before, before.data.trimEnd().length);
  return range.getClientRects?.()[0] ?? null;
}

/** Puts the numbers of places in the margins of a text, or of some paragraphs of it, beside their lines. */
export function layAside(within: ParentNode) {
  const all: (Aside & { el: HTMLElement; top: number })[] = [];
  // All that is measured first, and then all that is set.
  for (const el of within.querySelectorAll<HTMLElement>(ASIDE)) {
    const p = el.closest('p');
    const word = p && wordBeside(el, p);
    if (!word) continue;
    const line = word.top + word.height / 2;
    const isLeft = el.dataset.side === 'left';
    all.push({
      el,
      // Two texts side by side, and the cells of a table, have margins of their own.
      room: `${el.dataset.number}:${el.dataset.side}:${Math.round(p.getBoundingClientRect().left)}`,
      isLeft,
      line,
      top: line - p.getBoundingClientRect().top - el.offsetHeight / 2,
      width: el.offsetWidth,
    });
  }
  for (const [n, moved] of movedOut(all).entries()) {
    const { el, top } = all[n];
    el.style.top = `${top}px`;
    if (moved) el.style.setProperty('--aside', `${moved}px`);
    else el.style.removeProperty('--aside');
  }
}
