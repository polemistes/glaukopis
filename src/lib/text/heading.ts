/**
 * A paragraph made an element (Alt+Enter in the text of an element): the
 * paragraph the cursor is in becomes the name of a new element, wherever in
 * it the cursor stands, and the paragraphs below it, to the end of the text,
 * become the new element's text. Where the paragraph has line breaks, only
 * the line the cursor is in becomes the name: the lines before it stay, the
 * lines after it begin the new element's text. With words selected, what is
 * selected becomes the name, to the first line break within it: what stands
 * before it stays in the old text, and what stands after it in its paragraph
 * becomes the first paragraph of the new element's text, before the
 * paragraphs below. In an empty paragraph the name is empty, so that Enter
 * and then Alt+Enter begins an empty element.
 *
 * A name holds words, with italics, small capitals, raised and lowered text:
 * any other mark on the words is dropped and the words kept. What is not
 * words at all, a citation, a note, a formula, a number at a place, a
 * cross-reference, or a number or words set by hand in the margin of a line,
 * cannot stand in a name: where what was to be the name holds any, nothing
 * is made, and the one who asked is told what it holds (`Heading.holds`).
 * Nothing is taken out, moved or dropped unasked.
 */

import { Fragment, type Node } from 'prosemirror-model';
import {
  TextSelection,
  type EditorState,
  type Selection,
  type Transaction,
} from 'prosemirror-state';
import type { NumberingsTurned } from '$lib/api/numberings';
import { numberingsParted } from '$lib/editor/base/numberings-parted';
import { titleSchema } from '$lib/project/model/schema';

/** The marks a name may have: those of the title's schema. */
const NAME_MARKS = new Set(Object.keys(titleSchema.marks));

/** How much of a fragment's start is spaces and line breaks: those of its first nodes, never those inside a note. */
function startBlank(fragment: Fragment): number {
  let size = 0;
  for (let i = 0; i < fragment.childCount; i++) {
    const node = fragment.child(i);
    if (node.type.name === 'hard_break') {
      size += node.nodeSize;
      continue;
    }
    if (!node.isText) break;
    const text = node.text ?? '';
    const here = text.length - text.trimStart().length;
    size += here;
    if (here < text.length) break;
  }
  return size;
}

/** How much of a fragment's end is spaces and line breaks: those of its last nodes, never those inside a note. */
function endBlank(fragment: Fragment): number {
  let size = 0;
  for (let i = fragment.childCount - 1; i >= 0; i--) {
    const node = fragment.child(i);
    if (node.type.name === 'hard_break') {
      size += node.nodeSize;
      continue;
    }
    if (!node.isText) break;
    const text = node.text ?? '';
    const here = text.length - text.trimEnd().length;
    size += here;
    if (here < text.length) break;
  }
  return size;
}

/** Text without the spaces at its two ends, as a name is kept. */
function trimmed(fragment: Fragment): Fragment {
  const start = startBlank(fragment);
  return start >= fragment.size
    ? Fragment.empty
    : fragment.cut(start, fragment.size - endBlank(fragment));
}

/** Text without the spaces and line breaks it begins with, as a paragraph begins. */
function trimmedStart(fragment: Fragment): Fragment {
  return fragment.cut(startBlank(fragment));
}

/** The name as the editors of names hold it: a title of the title's schema, the marks kept. */
export function nameDoc(name: Fragment): Node {
  const inline: Node[] = [];
  name.forEach((node) => {
    if (!node.isText || !node.text) return;
    const marks = node.marks
      .filter((m) => NAME_MARKS.has(m.type.name))
      .map((m) => titleSchema.marks[m.type.name].create(m.attrs));
    inline.push(titleSchema.text(node.text, marks));
  });
  return titleSchema.node('doc', null, [titleSchema.node('title', null, inline)]);
}

export interface Heading {
  /** The name of the new element, which may be empty: words with the marks a name may have, and nothing else. */
  name: Fragment;
  /** The new element's text: the paragraphs after the first one, and before them what stood after the name in its paragraph. */
  body: Fragment;
  /**
   * What stands where the name was to be that a name cannot hold, by the
   * names of its nodes (`citation`, `footnote`, `math`, `place`,
   * `crossref`, `field`, `linemark`), each once, in the order they stand. Where
   * there is any, nothing is to be made of this.
   */
  holds: string[];
  /** The position from which the old text is cut to its end: the end of what stays of the paragraph, or the start of the paragraph where nothing of it stays. */
  cutFrom: number;
  /** What stays said, at what stays of the paragraph, of the numberings that are started and stopped there; nothing where none of it stays. */
  stays?: NumberingsTurned | null;
}

/**
 * Where a heading begins for a selection from `from` to `to`: where the
 * selection begins, but in the next paragraph where it begins at the very
 * end of a paragraph and goes on into the next, and after the line break
 * where it begins at the very end of a line and goes on into the next, since
 * someone who dragged over a whole line from the end of the line above means
 * that line.
 */
function beginning(doc: Node, from: number, to: number): number {
  if (to <= from) return from;
  const $from = doc.resolve(from);
  if ($from.depth !== 1 || !$from.parent.isTextblock) return from;
  if ($from.parentOffset < $from.parent.content.size) {
    let start = from;
    while (start < to && doc.resolve(start).nodeAfter?.type.name === 'hard_break') start += 1;
    return start;
  }
  return doc.resolve($from.after(1)).nodeAfter?.isTextblock ? $from.after(1) + 1 : from;
}

/** The offsets within a paragraph's content of its line breaks. */
function breaksOf(content: Fragment): number[] {
  const offsets: number[] = [];
  content.forEach((node, offset) => {
    if (node.type.name === 'hard_break') offsets.push(offset);
  });
  return offsets;
}

/**
 * The words of a stretch of one line, with the marks a name may have, and
 * what stands among them that a name cannot hold, by the names of its nodes,
 * each once. A line mark that holds a number or words for the margin, given
 * by hand, or something said of its number in a numbering, is such a thing; one that only says how
 * its line is set (set in, going on from the line before) says nothing of a name, and is
 * left out of it without a word.
 */
function wordsAndWhatElse(line: Fragment): { words: Fragment; holds: string[] } {
  const words: Node[] = [];
  const holds: string[] = [];
  line.forEach((node) => {
    if (node.isText) {
      if (!node.text) return;
      const marks = node.marks.filter((m) => NAME_MARKS.has(m.type.name));
      words.push(node.type.schema.text(node.text, marks));
      return;
    }
    const kind = node.type.name;
    if (kind === 'hard_break') return;
    if (kind === 'linemark' && !(node.attrs.number || node.attrs.margin || node.attrs.numbers))
      return;
    if (!holds.includes(kind)) holds.push(kind);
  });
  return { words: trimmed(Fragment.fromArray(words)), holds };
}

/**
 * Where the name is within its paragraph, with the line breaks of that: with a
 * cursor, its line; with a selection, what is selected, to the first line break
 * within it. Nothing where the cursor is in no paragraph of the text itself.
 */
function nameWithin(
  doc: Node,
  from: number,
  to: number,
): { first: number; last: number; breaks: number[] } | null {
  const start = beginning(doc, from, to);
  const end = Math.max(to, start);
  const $from = doc.resolve(start);
  if ($from.parent.type.name !== 'paragraph' || $from.depth !== 1) return null;
  const { content } = $from.parent;
  const breaks = breaksOf(content);
  const cursor = start - $from.start();
  if (end === start) {
    const first = (breaks.filter((b) => b < cursor).pop() ?? -1) + 1;
    return { first, last: breaks.find((b) => b >= cursor) ?? content.size, breaks };
  }
  const selectedTo = end > $from.end() ? content.size : end - $from.start();
  const last = Math.min(selectedTo, breaks.find((b) => b >= cursor) ?? content.size);
  return { first: cursor, last, breaks };
}

/**
 * A text parted for a new element, by the cursor at `from` or by the
 * selection from `from` to `to`. With a cursor, the line it is in is the
 * name, the whole paragraph where it has no line breaks; with a selection,
 * what is selected of its first paragraph, to the first line break within it
 * and to the paragraph's end where it goes on into the next. What follows the
 * name in its paragraph is the first paragraph of the body, and the
 * paragraphs after the first are the rest of the body, whole. Where the
 * cursor is within something that stands as one block, as a text side by
 * side with another, a table or a figure, the block stays whole, the name is
 * empty, and what follows the block is the body.
 */
export function headingAt(doc: Node, from: number, to: number = from): Heading {
  const $from = doc.resolve(beginning(doc, from, to));
  const block = $from.parent;
  const within = nameWithin(doc, from, to);
  if (!within) {
    const after = $from.depth === 0 ? $from.pos : $from.after(1);
    return {
      name: Fragment.empty,
      body: doc.content.cut(after),
      holds: [],
      cutFrom: after,
    };
  }
  const content = block.content;
  const { first, last, breaks } = within;
  // Where the name's line ends at a line break, that break is not kept.
  const endsAtBreak = breaks.includes(last);
  const head = content.cut(0, first);
  // The paragraph goes whole where nothing but spaces and breaks stand before
  // the name; else the cut begins at the name, with the spaces and the break
  // before it, which would otherwise be left at the end of what stays.
  const cutFrom =
    startBlank(head) >= head.size ? $from.before(1) : $from.start() + first - endBlank(head);

  const { words, holds } = wordsAndWhatElse(content.cut(first, last));
  const paragraph = trimmedStart(content.cut(endsAtBreak ? last + 1 : last));
  const isStaying = cutFrom > $from.before(1);
  const [stays, goes] = numberingsParted(block.attrs.numberings, !isStaying, !paragraph.size);
  const rest = block.type.create({ ...block.attrs, numberings: goes }, paragraph);
  return {
    name: words,
    body: (paragraph.size ? Fragment.from(rest) : Fragment.empty).append(
      doc.content.cut($from.after(1)),
    ),
    holds,
    cutFrom,
    ...(isStaying ? { stays } : {}),
  };
}

/** Cuts from the old text what is made an element of. */
export function cutAt({ tr }: EditorState, { cutFrom, stays }: Heading): Transaction {
  tr.delete(cutFrom, tr.doc.content.size);
  return stays === undefined
    ? tr
    : tr.setNodeAttribute(tr.doc.resolve(cutFrom).before(1), 'numberings', stays);
}

/** Whether words are selected: a selection of text that is not empty, not a picture, the cells of a table or everything at once. */
export function selectsWords(selection: Selection): boolean {
  return selection instanceof TextSelection && !selection.empty;
}

/**
 * What a new element is made of here: of the words that are selected, of the paragraph (its line) that the cursor is
 * in, or, where there are no words, of nothing. It looks at that paragraph alone, since it is asked while one writes.
 */
export function madeOf(doc: Node, selection: Selection): 'selection' | 'paragraph' | 'nothing' {
  const selects = selectsWords(selection);
  const within = nameWithin(doc, selection.from, selects ? selection.to : selection.from);
  if (!within) return 'nothing';
  const block = doc.resolve(beginning(doc, selection.from, selection.to)).parent;
  const { words, holds } = wordsAndWhatElse(block.content.cut(within.first, within.last));
  if (!words.size && !holds.length) return 'nothing';
  return selects ? 'selection' : 'paragraph';
}

/**
 * A text parted for a new element by what is selected in it: the words
 * selected where there are any, else the cursor at the start of the
 * selection.
 */
export function headingOfSelection(doc: Node, selection: Selection): Heading {
  return headingAt(doc, selection.from, selectsWords(selection) ? selection.to : selection.from);
}
