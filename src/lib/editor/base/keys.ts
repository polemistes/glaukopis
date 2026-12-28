/**
 * The keys of a text, the same in every kind of paragraph:
 *
 * - Enter parts the paragraph where the cursor is; the new one is of the
 *   same kind, with the same indent and numbering. On an empty paragraph of
 *   a kind it makes the paragraph text instead, which is how one leaves a
 *   list, a verse or a dialogue.
 * - Shift+Enter begins a new line within the paragraph.
 * - Where the writer has Enter make the line break (`lineEnterKey`), the
 *   two change places, and Enter where a line break stands makes the
 *   paragraph break of the two.
 * - Backspace at the start of a line joins it to the line before; at the
 *   start of a paragraph, to the paragraph before, whose kind holds.
 * - Tab and Shift+Tab indent and outdent: a line of verse by itself, any
 *   other paragraph as a whole.
 *
 * And the line marks kept where they belong: at the start of a line, with
 * the cursor after them, never before. So what is selected from the start of
 * a line never has its mark in it: that goes with a line that is taken away
 * whole (`marksKept`), and with what is copied or cut of it (`withLineMarks`).
 *
 * And no key at all but where the text has the keys (`keysOfItsOwn`).
 */

import { joinBackward } from 'prosemirror-commands';
import type { Node, Slice } from 'prosemirror-model';
import {
  EditorState,
  Plugin,
  PluginKey,
  Selection,
  TextSelection,
  type Command,
  type Transaction,
} from 'prosemirror-state';
import { Mapping } from 'prosemirror-transform';
import { ySyncPluginKey } from 'y-prosemirror';
import type { BasedKind } from '$lib/project/model/families';
import { saysSame } from '$lib/project/model/numberings-read';
import { catalogueKindOf } from './kinds';
import { changedRanges } from './changes';
import { inParagraph } from './in-paragraph';
import { kindOfNode, linesOfNode, markLine, marksAnything, type LineAt } from './shape';

/** The paragraph a place is in, with where it begins, its lines, and the line the place is in; nothing outside a paragraph. */
export function lineAtPos(
  doc: Node,
  at: number,
): { paragraph: Node; pos: number; lines: LineAt[]; line: LineAt } | null {
  const $at = doc.resolve(at);
  if ($at.parent.type.name !== 'paragraph' || $at.depth === 0) return null;
  const pos = $at.before();
  const lines = linesOfNode($at.parent, pos);
  const line = lines.find((l) => l.start <= at && at <= l.end) ?? lines[lines.length - 1];
  return { paragraph: $at.parent, pos, lines, line };
}

/** The paragraph the cursor is in, with its lines and the line the cursor is in. */
export const cursorLine = (state: EditorState) => lineAtPos(state.doc, state.selection.head);

/** Whether nothing but line marks stands between the start of a line and a place in it. */
function onlyMarksBefore(doc: Node, line: LineAt, at: number): boolean {
  if (at < line.start) return false;
  let only = true;
  doc.nodesBetween(line.start, at, (node) => {
    if (node.type.name !== 'linemark' && node.isInline) only = false;
    return true;
  });
  return only;
}

/** Whether a paragraph holds nothing but line marks. */
function emptyParagraph(paragraph: Node): boolean {
  let empty = true;
  paragraph.forEach((child) => {
    if (child.type.name !== 'linemark') empty = false;
  });
  return empty;
}

/**
 * Enter: the paragraph parted at the cursor, the part after of the same
 * kind, indent and numbering; a line mark at the start of the line goes
 * with the line it begins. A line break right at the cursor becomes the
 * break between the two paragraphs, so that no empty line is left. On an
 * empty paragraph of a kind, the paragraph is made text.
 */
export const enterKey: Command = (state, dispatch) => {
  const { selection } = state;
  if (!(selection instanceof TextSelection)) return false;
  const { $from, $to } = selection;
  if (!$from.sameParent($to) || $from.parent.type.name !== 'paragraph') return false;
  const paragraph = $from.parent;
  if (selection.empty && emptyParagraph(paragraph) && kindOfNode(paragraph) !== 'text') {
    // Leaving a list, a verse or a dialogue leaves what was turned on and off for it too, where
    // the paragraph is the last that has it so: what is written after it is numbered as other text is.
    const next = $from.node(-1).maybeChild($from.index(-1) + 1);
    const goesOn =
      next?.type.name === 'paragraph' &&
      saysSame(next.attrs.numberings, paragraph.attrs.numberings);
    const leaves = goesOn ? {} : { numberings: null };
    if (dispatch)
      dispatch(
        state.tr
          .setNodeMarkup($from.before(), undefined, {
            ...paragraph.attrs,
            kind: 'text',
            indent: 0,
            done: null,
            short: null,
            ...leaves,
          })
          .scrollIntoView(),
      );
    return true;
  }
  if (!dispatch) return true;
  const tr = state.tr;
  if (!selection.empty) tr.deleteSelection();
  const at = tr.selection.from;
  const found = lineAtPos(tr.doc, at);
  if (!found) return false;
  const { line } = found;
  let cut = onlyMarksBefore(tr.doc, line, at) ? line.start : at;
  // Cut before all its words, a point to tick keeps its tick, and the empty one before it has none.
  const start = line === found.lines[0] && cut === line.start;
  const before = tr.doc.resolve(cut).nodeBefore;
  const after = tr.doc.resolve(at).nodeAfter;
  if (before?.type.name === 'hard_break') {
    tr.delete(cut - 1, cut);
    cut -= 1;
  } else if (after?.type.name === 'hard_break' && at === line.end) {
    tr.delete(at, at + 1);
  }
  // A new point to tick is not ticked, and what stands for a caption in a list stays with its first part.
  const attrs = { ...found.paragraph.attrs, new: null, done: null, short: null };
  tr.split(cut, 1, [{ type: found.paragraph.type, attrs }]);
  if (start && found.paragraph.attrs.done === true) {
    tr.setNodeMarkup(found.pos, undefined, { ...found.paragraph.attrs, done: null });
    tr.setNodeMarkup(tr.doc.resolve(cut + 2).before(), undefined, { ...attrs, done: true });
  }
  // The cursor at the start of the new paragraph, after its line mark if it has one.
  const $start = tr.doc.resolve(cut + 2);
  const mark = $start.nodeAfter?.type.name === 'linemark' ? 1 : 0;
  tr.setSelection(TextSelection.create(tr.doc, cut + 2 + mark));
  dispatch(tr.scrollIntoView());
  return true;
};

/**
 * Shift+Enter: a new line within the paragraph. At the start of a line,
 * the break stands before the line's mark, which stays with its line.
 */
export const breakKey = inParagraph((state, dispatch) => {
  const br = state.schema.nodes.hard_break;
  if (!br) return false;
  const { $from, empty } = state.selection;
  if (!$from.parent.inlineContent) return false;
  if (!$from.parent.canReplaceWith($from.index(), $from.index(), br)) return false;
  if (dispatch) {
    const found = empty ? cursorLine(state) : null;
    if (found && found.line.mark && onlyMarksBefore(state.doc, found.line, $from.pos)) {
      const tr = state.tr.insert(found.line.start, br.create());
      tr.setSelection(TextSelection.create(tr.doc, $from.pos + 1));
      dispatch(tr.scrollIntoView());
    } else dispatch(state.tr.replaceSelectionWith(br.create()).scrollIntoView());
  }
  return true;
});

/**
 * Enter, where the writer has it make a line break (the owner's word,
 * 2026-11-21): a new line within the paragraph; and where a line break
 * stands at the cursor already, before it or after, the paragraph is parted
 * there and that break goes, as `enterKey` does it: two line breaks make
 * one paragraph break, and no empty line is left. In an empty paragraph
 * Enter is what it always is, so that a list, a verse or a dialogue is left
 * by it, and a new paragraph follows an empty one.
 */
export const lineEnterKey: Command = (state, dispatch, view) => {
  const { selection } = state;
  if (!(selection instanceof TextSelection)) return false;
  const { $from, $to } = selection;
  if (!$from.sameParent($to) || $from.parent.type.name !== 'paragraph') return false;
  if (selection.empty) {
    if (emptyParagraph($from.parent)) return enterKey(state, dispatch, view);
    const found = cursorLine(state);
    const at = selection.head;
    if (found) {
      const { line } = found;
      const after =
        onlyMarksBefore(state.doc, line, at) &&
        state.doc.resolve(line.start).nodeBefore?.type.name === 'hard_break';
      const before = at === line.end && $from.nodeAfter?.type.name === 'hard_break';
      if (after || before) return enterKey(state, dispatch, view);
    }
  }
  return breakKey(state, dispatch, view);
};

/**
 * Backspace at the start of a line: after a line break, the break goes,
 * and the line's mark with it; at the start of a paragraph, the paragraph
 * is joined to the one before as ProseMirror joins them, and the mark of
 * its first line goes too, since it no longer begins a line.
 */
export const joinLineKey: Command = (state, dispatch, view) => {
  const { selection } = state;
  if (!selection.empty) return false;
  const found = cursorLine(state);
  if (!found) return false;
  const { line } = found;
  const at = selection.head;
  if (!onlyMarksBefore(state.doc, line, at)) return false;
  const markEnd = line.start + (line.mark ? 1 : 0);
  if (line.index > 0) {
    if (dispatch) {
      const tr = state.tr.delete(line.start - 1, markEnd);
      tr.setSelection(TextSelection.create(tr.doc, line.start - 1));
      dispatch(tr.scrollIntoView());
    }
    return true;
  }
  if (!line.mark) return false;
  // The first line, with a mark: joined as ProseMirror joins, from the start of the paragraph, and the mark taken away.
  const moved = EditorState.create({
    doc: state.doc,
    selection: TextSelection.create(state.doc, line.start),
  });
  let joined: Transaction | null = null;
  if (!joinBackward(moved, (t) => (joined = t), view)) return false;
  if (dispatch && joined) {
    const done = joined as Transaction;
    const tr = state.tr;
    for (const step of done.steps) tr.step(step);
    const mark = tr.mapping.map(line.start, 1);
    if (tr.doc.nodeAt(mark)?.type.name === 'linemark' && !lineStartAt(tr.doc, mark))
      tr.delete(mark, mark + 1);
    tr.setSelection(Selection.near(tr.doc.resolve(tr.mapping.map(line.start, -1)), -1));
    dispatch(tr.scrollIntoView());
  }
  return true;
};

/** Whether a place is the start of a line: the start of a paragraph, or right after a line break. */
export function lineStartAt(doc: Node, pos: number): boolean {
  const $pos = doc.resolve(pos);
  if ($pos.parent.type.name !== 'paragraph') return false;
  return $pos.parentOffset === 0 || $pos.nodeBefore?.type.name === 'hard_break';
}

/** Whether paragraphs of a kind are lines of verse, whose lines are indented one by one. */
export function linesIndented(kind: string, own: readonly BasedKind[] = []): boolean {
  return catalogueKindOf(kind, own) === 'line';
}

/** Steps of indentation, from none to eight. */
const steps = (n: number) => Math.max(0, Math.min(8, n));

/**
 * Tab and Shift+Tab: in lines of verse, the lines the selection touches
 * are indented a step more or less, each by its mark, which is made where
 * there is none and taken away where it then says nothing; any other
 * paragraph is indented as a whole. Nothing outside a paragraph, and
 * nothing where nothing would change.
 */
export function indentKey(by: 1 | -1, own: () => readonly BasedKind[] = () => []): Command {
  return (state, dispatch) => {
    const { from, to } = state.selection;
    const mark = state.schema.nodes.linemark;
    const kinds = own();
    const tr = state.tr;
    let inside = false;
    const paragraphs: { node: Node; pos: number }[] = [];
    state.doc.nodesBetween(from, to, (node, pos) => {
      if (node.type.name === 'paragraph') {
        paragraphs.push({ node, pos });
        return false;
      }
      return !node.isTextblock;
    });
    for (const { node, pos } of paragraphs) {
      inside = true;
      if (mark && linesIndented(kindOfNode(node), kinds)) {
        for (const line of linesOfNode(node, pos)) {
          if (line.end < from || line.start > to) continue;
          const now = Number(line.mark?.attrs.indent) || 0;
          const next = steps(now + by);
          if (next === now) continue;
          markLine(tr, line, { indent: next || null });
        }
        continue;
      }
      const now = Number(node.attrs.indent) || 0;
      const next = steps(now + by);
      if (next !== now)
        tr.setNodeMarkup(tr.mapping.map(pos), undefined, { ...node.attrs, indent: next });
    }
    if (!inside || !tr.docChanged) return false;
    if (dispatch) dispatch(tr.scrollIntoView());
    return true;
  };
}

/** The lines that what is selected begins and ends in; nothing where that is no text of paragraphs. */
function linesSelected({ doc, selection }: EditorState) {
  if (!(selection instanceof TextSelection) || selection.empty) return null;
  const { from, to } = selection;
  const [first, last] = [lineAtPos(doc, from), lineAtPos(doc, to)];
  if (!first || !last) return null;
  const isOne = first.line.start === last.line.start;
  // The mark alone, which is not seen to be selected.
  if (isOne && onlyMarksBefore(doc, first.line, to)) return null;
  /** All of the first is selected, from its start to its end or further. */
  const isWhole = onlyMarksBefore(doc, first.line, from) && to >= first.line.end;
  /** It ends at the start of the last, with none of its words. */
  const endsBefore = !isOne && onlyMarksBefore(doc, last.line, to);
  /** Where it is taken away, something of the last is left in the place of whole lines. */
  const leavesLast = !isOne && isWhole && (endsBefore || to < last.line.end);
  return { first, last, isWhole, endsBefore, leavesLast };
}

/**
 * What is copied, cut or dragged of what is selected, with the mark of the line that it begins in where all of that is in it,
 * and without that of a line it has none of the words of. Where it is cut or dragged (`isTaken`), a line that something is
 * left of keeps its mark.
 */
export function withLineMarks(slice: Slice, state: EditorState, isTaken: boolean): Slice {
  const lines = linesSelected(state);
  // Something else than what is selected may be copied, as an image from its menu.
  if (!lines || !slice.eq(state.selection.content())) return slice;
  const { first, last, isWhole, endsBefore, leavesLast } = lines;
  const { start, mark } = first.line;
  const from = isWhole ? start : Math.max(state.selection.from, start + (mark ? 1 : 0));
  const to = endsBefore ? last.line.start : state.selection.to;
  if (!isTaken || !leavesLast || endsBefore || !last.line.mark)
    return state.doc.slice(from, to, true);
  return state.tr.delete(last.line.start, last.line.start + 1).doc.slice(from, to - 1, true);
}

/**
 * The marks of lines put right where what was selected was taken away or written over. Lines that are gone whole have
 * taken their marks with them, and what is left of the line after them has its own. A line that only its words were taken of
 * keeps its mark, unless they were cut, or dragged elsewhere.
 */
function marksKept(
  transactions: readonly Transaction[],
  before: EditorState,
  state: EditorState,
): Transaction | null {
  const lines = linesSelected(before);
  if (!lines || transactions.some((t) => t.docChanged && t.getMeta(ySyncPluginKey))) return null;
  const { first, last, isWhole, leavesLast } = lines;
  const mapping = new Mapping(transactions.flatMap((t) => t.mapping.maps));
  /** How much was put in by the step that took away all that was selected. */
  let put: number | null = null;
  let { from, to } = before.selection;
  for (const map of mapping.maps) {
    map.forEach((start, end, newStart, newEnd) => {
      if (start <= from && end === to) put = newEnd - newStart;
    });
    if (put !== null) break;
    [from, to] = [map.map(from, 1), map.map(to, -1)];
  }
  if (put === null) return null;

  const { tr } = state;
  const isTaken = transactions.some((t) => ['cut', 'drop'].includes(t.getMeta('uiEvent')));
  const goes = leavesLast || (isWhole && isTaken);
  const had = first.line.mark ? mapping.mapResult(first.line.start, 1) : null;
  if (goes && had && !had.deletedAfter) tr.delete(had.pos, had.pos + 1);
  const mark = leavesLast ? last.line.mark : !goes && had?.deletedAfter ? first.line.mark : null;
  const at = leavesLast
    ? mapping.map(before.selection.to, 1)
    : mapping.map(before.selection.from, -1);
  const now = lineAtPos(tr.doc, tr.mapping.map(at, 1));
  if (!now) return tr;
  // The paragraph it began in is gone with its lines, and the last is what it was: the mark kept the editor from seeing it.
  if (leavesLast && had && !put && first.line.index === 0 && first.pos !== last.pos)
    tr.setNodeMarkup(now.pos, undefined, last.paragraph.attrs);
  const { start } = now.line;
  if (mark) tr.replaceWith(start, start + (now.line.mark ? 1 : 0), mark);
  return tr;
}

/**
 * Has the mark of a line go along with the words of the line where lines were pasted or dropped before those: the cursor stands
 * between the two, so that what came there was put after the mark.
 */
function marksAlong(transactions: readonly Transaction[], tr: Transaction): Transaction {
  const maps = transactions.flatMap((t) => t.mapping.maps);
  let n = 0;
  for (const t of transactions)
    for (const doc of t.docs) {
      const [map, later] = [maps[n], new Mapping(maps.slice(n++))];
      if (!['paste', 'drop'].includes(t.getMeta('uiEvent'))) continue;
      map.forEach((from, to) => {
        const isMark = doc.resolve(from).nodeBefore?.type.name === 'linemark';
        if (from !== to || !isMark || !lineStartAt(doc, from - 1)) return;
        const [had, words] = [later.mapResult(from - 1, 1), later.map(from, 1)];
        const now = lineAtPos(tr.doc, tr.mapping.map(words, 1));
        const at = tr.mapping.mapResult(had.pos, 1);
        const mark = had.deletedAfter || at.deletedAfter ? null : tr.doc.nodeAt(at.pos);
        // What has no end of a line in it stands in the line, whose mark it is still.
        if (!now || !mark || now.line.start === at.pos) return;
        const { start } = now.line;
        tr.replaceWith(start, start + (now.line.mark ? 1 : 0), mark).delete(at.pos, at.pos + 1);
      });
    }
  return tr;
}

export const lineMarksKey = new PluginKey('line-marks');

/**
 * Keeps the line marks where they belong, after every change the writer
 * makes here: a mark goes with its line (`marksKept`, `marksAlong`), and one that does not
 * stand at the start of a line, or says nothing, goes. And the cursor never stands before a mark at the start of
 * a line, where what is typed would stand before the mark: it is put after
 * it, or, coming from after it, on to the line before.
 */
export function lineMarks(): Plugin {
  return new Plugin({
    key: lineMarksKey,
    appendTransaction(transactions, before, state) {
      let tr: Transaction | null = null;
      const local = transactions.some((t) => t.docChanged && !t.getMeta(ySyncPluginKey));
      if (local) {
        const kept = marksAlong(transactions, marksKept(transactions, before, state) ?? state.tr);
        if (kept.docChanged) tr = kept;
        const now = tr?.doc ?? state.doc;
        // A mark becomes stray only by a change in its own paragraph: the
        // paragraphs the changes touched are looked at, and not the whole
        // text, which was gone through on every keystroke.
        const stray = new Set<number>();
        const seen = new Set<number>();
        const size = now.content.size;
        for (const [from, to] of changedRanges(tr ? [...transactions, tr] : transactions)) {
          now.nodesBetween(Math.max(0, from - 1), Math.min(size, to + 1), (node, pos) => {
            if (!node.isTextblock) return true;
            if (node.type.name === 'paragraph' && !seen.has(pos)) {
              seen.add(pos);
              let before: Node | null = null;
              node.forEach((child, offset) => {
                if (child.type.name === 'linemark') {
                  const atStart = offset === 0 || before?.type.name === 'hard_break';
                  if (!atStart || !marksAnything(child.attrs)) stray.add(pos + 1 + offset);
                }
                before = child;
              });
            }
            return false;
          });
        }
        if (stray.size) {
          tr ??= state.tr;
          for (const pos of [...stray].sort((a, b) => b - a)) tr.delete(pos, pos + 1);
        }
      }
      const doc = tr ? tr.doc : state.doc;
      const selection = tr ? tr.selection : state.selection;
      if (selection instanceof TextSelection && selection.empty) {
        const head = selection.head;
        const $head = doc.resolve(head);
        if ($head.nodeAfter?.type.name === 'linemark' && lineStartAt(doc, head)) {
          const was = before.selection.head;
          let to = head + 1;
          // Coming from after the mark, as the left arrow does: on to the end of the line before.
          if (was === head + 1 && !transactions.some((t) => t.docChanged)) {
            const back =
              $head.parentOffset === 0
                ? Selection.findFrom(doc.resolve($head.before()), -1, true)
                : TextSelection.create(doc, head - 1);
            if (back) to = back.head;
          }
          tr ??= state.tr;
          tr.setSelection(TextSelection.create(doc, to));
        }
      }
      return tr;
    },
  });
}

/** What a key writes or deletes, and not what is pasted, dropped or dragged away. */
const BY_A_KEY =
  /^(insert(Text|LineBreak|Paragraph)|delete(Content|Word|SoftLine|HardLine|EntireSoftLine))/;

/**
 * Lets a key write or delete in a text only where that has the keys. Where a button beside it was pressed, as a name in
 * the outline, the cursor is still in the text, and the web view of Linux deletes there by Delete and Backspace, which the
 * text itself never sees, at a place that may be out of sight.
 */
export function keysOfItsOwn(): Plugin {
  return new Plugin({
    props: {
      handleDOMEvents: {
        beforeinput(view, event) {
          // One that comes from a text within this, as a note, is for that.
          if (event.target !== view.dom || view.hasFocus()) return false;
          if (!BY_A_KEY.test(event.inputType)) return false;
          event.preventDefault();
          return true;
        },
      },
    },
  });
}
