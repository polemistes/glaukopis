/**
 * Where a text was pressed, kept until its editor is there to put the cursor in it. A text that is only read gets its
 * editor by the press, a moment after it, and meanwhile what stands over it may have become higher or lower, as an empty
 * text that is closed again. So the place is kept from the corner of what was pressed, and not from that of the window.
 */

import type { ResolvedPos } from 'prosemirror-model';
import { TextSelection } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';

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

/**
 * Where in its line the cursor comes by a press beside a paragraph, as in the margin of a quotation: where the web view
 * puts it in a text that has its editor. ProseMirror tells there of the place before the paragraph, or after it.
 */
export function besideLine(view: EditorView, { left, top }: Pressed): number | null {
  const caret = document.caretRangeFromPoint?.(left, top);
  if (!caret || !view.dom.contains(caret.startContainer)) return null;
  const pos = view.posAtDOM(caret.startContainer, caret.startOffset);
  const at = view.state.doc.resolve(pos);
  if (!at.parent.isTextblock) return null;
  const box = view.nodeDOM(at.before());
  if (!(box instanceof Element)) return null;
  const lines = box.getBoundingClientRect();
  // Over it or under it, one pressed between two.
  return lines.top <= top && top <= lines.bottom ? pos : null;
}

const words = new Intl.Segmenter(undefined, { granularity: 'word' });

/** What is selected where a text was pressed more than once, as a browser selects it: by two presses the word, by three the paragraph. */
export function takenAt(at: ResolvedPos, presses: number): TextSelection {
  const { parent, parentOffset, doc } = at;
  const start = at.start();
  if (presses > 2) return TextSelection.create(doc, start, at.end());
  let text = '';
  // What is no text, as a note, takes its room among the letters.
  parent.forEach((node) => (text += node.isText ? node.text : '\ufffc'.repeat(node.nodeSize)));
  const all = words.segment(text);
  // Pressed at the end of a word the letter before is the one that was under the pointer.
  const word = [parentOffset, parentOffset - 1]
    .map((offset) => (offset >= 0 ? all.containing(offset) : undefined))
    .find((one) => one?.isWordLike);
  if (!word) return TextSelection.create(doc, at.pos);
  return TextSelection.create(doc, start + word.index, start + word.index + word.segment.length);
}
