/** What can be done to the text, as ProseMirror commands. */

import { toggleMark } from 'prosemirror-commands';
import { GapCursor } from 'prosemirror-gapcursor';
import {
  Fragment,
  type Mark,
  type MarkType,
  type Node,
  type NodeType,
  type ResolvedPos,
} from 'prosemirror-model';
import {
  NodeSelection,
  Selection,
  TextSelection,
  type Command,
  type EditorState,
  type Transaction,
} from 'prosemirror-state';
import { TableMap } from 'prosemirror-tables';
import type { EditorView } from 'prosemirror-view';
import { captionSide, groupingOf, renamed, type BasedKind } from '$lib/project/model/families';
import type { InlineField } from '$lib/api/text';
import { t } from '$lib/i18n';
import { notify } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import { beginAs } from './begins';
import {
  captionEnd,
  groupAt,
  isCaption,
  outsideAt,
  placeOutside,
  removeGroup,
  withNewCaption,
} from './captions';
import { FIELD, keepsMarks } from './field-marks';
import { inParagraph } from './in-paragraph';
import { catalogueKindOf, specOf } from './kinds';
import { bodySchema, type Pointing } from '$lib/project/model/schema';
import type { CiteItem, CiteMode } from '$lib/api/text';
import { type FigureOf, widthFor } from '$lib/project/model/picture-width';

export function markActive(state: EditorState, type: MarkType): boolean {
  const { from, $from, to, empty } = state.selection;
  if (empty) return !!type.isInSet(state.storedMarks ?? $from.marks());
  return state.doc.rangeHasMark(from, to, type);
}

/** Whether the selection is inside a node of the type, at any depth. */
export function insideNode(state: EditorState, type: NodeType): boolean {
  const { $from } = state.selection;
  for (let d = $from.depth; d > 0; d--) {
    if ($from.node(d).type === type) return true;
  }
  return false;
}

export function toggle(name: keyof typeof bodySchema.marks): Command {
  return inParagraph((state, dispatch, view) => {
    const type = state.schema.marks[name];
    return type ? toggleMark(type)(state, dispatch, view) : false;
  });
}

/** A paragraph, with where it begins and its depth. */
export interface ParagraphAt {
  node: Node;
  pos: number;
  depth: number;
}

/** The paragraph the cursor is in, or that the selection begins in; nothing where it is in no paragraph. */
export function paragraphAt(state: EditorState): ParagraphAt | null {
  const { $from } = state.selection;
  for (let d = $from.depth; d > 0; d--) {
    const node = $from.node(d);
    if (node.type.name === 'paragraph') return { node, pos: $from.before(d), depth: d };
  }
  // A selection that begins outside every paragraph, as of the whole text: the first paragraph it touches.
  const first = paragraphsIn(state)[0];
  if (!first) return null;
  const $inside = state.doc.resolve(first.pos + 1);
  return { node: first.node, pos: first.pos, depth: $inside.depth };
}

/** The paragraphs the selection touches, each with where it begins; those of the whole text where everything is selected. */
export function paragraphsIn(state: EditorState): { node: Node; pos: number }[] {
  const { from, to } = state.selection;
  const out: { node: Node; pos: number }[] = [];
  state.doc.nodesBetween(from, to, (node, pos) => {
    if (node.type.name === 'paragraph') {
      out.push({ node, pos });
      return false;
    }
    return !node.isTextblock;
  });
  return out;
}

/**
 * The id of the kind of paragraph the cursor is in, or that the selection
 * begins in: text, or any kind of the catalogue or the writer's own. See
 * `editor/base/kinds.ts`.
 */
export function kindOf(state: EditorState): string {
  const at = paragraphAt(state);
  return at ? renamed((at.node.attrs.kind as string) || 'text') : 'text';
}

/** The kinds of the paragraphs the selection touches, each once, in order. */
export function kindsIn(state: EditorState): string[] {
  const out: string[] = [];
  for (const { node } of paragraphsIn(state)) {
    const kind = renamed((node.attrs.kind as string) || 'text');
    if (!out.includes(kind)) out.push(kind);
  }
  return out;
}

/** The kinds whose paragraphs keep their indent when a paragraph is made one of them: items, and lines of verse. */
const KEEPS_INDENT = ['item', 'numbered', 'todo', 'line'];

/**
 * Makes the paragraphs the selection touches of one kind, or the one the
 * cursor is in: never more, never less, and nothing but the label changes.
 * The indent is kept where the kind is an item or a line of
 * verse, or based on one, and taken away otherwise; the numbering, the line
 * marks and every word stay, but for what paragraphs of a kind begin with
 * (`begins.ts`). Ticked is said of a point to tick only, that a list begins again of a point only, and what stands for it in a
 * list of a caption only: each goes where the paragraph becomes of another kind. A kind of words is
 * toggled on the words instead, as `toggleKind` does. An id that is not in the catalogue is a
 * kind of the writer's own, which `own` says what it is based on.
 */
export function setKind(id: string, own: readonly BasedKind[] = []): Command {
  return inParagraph((state, dispatch, view) => {
    const kind = renamed(id);
    if (specOf(kind)?.family === 'words') return toggleKind(kind)(state, dispatch, view);
    const paragraphs = paragraphsIn(state);
    if (!paragraphs.length) return false;
    if (dispatch) {
      const tr = state.tr;
      const keeps = KEEPS_INDENT.includes(catalogueKindOf(kind, own));
      const ticks = catalogueKindOf(kind, own) === 'todo';
      const isCaption = !!captionSide(kind, own);
      const isList = groupingOf(kind, own) === 'list';
      for (const { node, pos } of paragraphs) {
        const attrs = {
          ...node.attrs,
          kind,
          indent: keeps ? node.attrs.indent : 0,
          new: isList ? (node.attrs.new ?? null) : null,
          done: ticks ? (node.attrs.done ?? null) : null,
          short: isCaption ? (node.attrs.short ?? null) : null,
        };
        const at = tr.mapping.map(pos);
        if (
          attrs.kind !== node.attrs.kind ||
          attrs.indent !== node.attrs.indent ||
          attrs.new !== (node.attrs.new ?? null) ||
          attrs.done !== (node.attrs.done ?? null) ||
          attrs.short !== (node.attrs.short ?? null)
        )
          tr.setNodeMarkup(at, undefined, attrs);
        beginAs(state, tr, at, renamed((node.attrs.kind as string) || 'text'), kind);
      }
      dispatch(tr.scrollIntoView());
    }
    return true;
  });
}

/** Whether a paragraph is a point to tick, or of a kind of the writer's own based on one. */
export function ticksNode(node: Node, own: readonly BasedKind[] = []): boolean {
  return (
    node.type.name === 'paragraph' &&
    catalogueKindOf((node.attrs.kind as string) || 'text', own) === 'todo'
  );
}

/**
 * Ticks the points to tick the selection touches, or the one the cursor
 * is in, where any of them is not ticked, and unticks them where all are:
 * one step of undo. Nothing where none is a point to tick.
 */
export function toggleDone(own: readonly BasedKind[] = []): Command {
  return (state, dispatch) => {
    const points = paragraphsIn(state).filter(({ node }) => ticksNode(node, own));
    if (!points.length) return false;
    const tick = points.some(({ node }) => node.attrs.done !== true);
    if (dispatch) {
      const tr = state.tr;
      for (const { node, pos } of points)
        if ((node.attrs.done === true) !== tick)
          tr.setNodeMarkup(pos, undefined, { ...node.attrs, done: tick ? true : null });
      dispatch(tr);
    }
    return true;
  };
}

/** Ticks or unticks the point to tick that stands at `pos`, where one does: a press on its box. */
export function toggleDoneAt(pos: number, own: readonly BasedKind[] = []): Command {
  return (state, dispatch) => {
    const node = state.doc.nodeAt(pos);
    if (!node || !ticksNode(node, own)) return false;
    if (dispatch)
      dispatch(
        state.tr.setNodeMarkup(pos, undefined, {
          ...node.attrs,
          done: node.attrs.done === true ? null : true,
        }),
      );
    return true;
  };
}

/**
 * A break of the page or of the column, where the cursor is: in place of
 * the paragraph when that is empty, and after it otherwise. The writing
 * goes on in the paragraph after it.
 */
export function insertBreak(what: 'page' | 'column'): Command {
  return (state, dispatch) => {
    const type = state.schema.nodes.pagebreak;
    const paragraph = state.schema.nodes.paragraph;
    if (!type || !paragraph) return false;
    const at = placeForBlock(state, type);
    if (!at) return false;
    if (dispatch) {
      const tr = state.tr.replaceWith(at.from, at.to, type.create({ what }));
      const after = at.from + 1;
      const next = tr.doc.resolve(after).nodeAfter;
      if (!next || next.type !== paragraph) tr.insert(after, paragraph.create());
      tr.setSelection(TextSelection.create(tr.doc, after + 1));
      dispatch(tr.scrollIntoView());
    }
    return true;
  };
}

/** The kind of words of a mark `kind`. */
function kindAttrs(mark: Mark): { name: string; lang: string } {
  return { name: String(mark.attrs.name ?? ''), lang: String(mark.attrs.lang ?? '') };
}

/**
 * The kind of words at the cursor, or the first in what is selected, with
 * the language of foreign words; nothing where the words are of no kind.
 */
export function kindMarkOf(state: EditorState): { name: string; lang: string } | null {
  const type = state.schema.marks.kind;
  if (!type) return null;
  const { from, to, empty, $from } = state.selection;
  if (empty) {
    const mark = type.isInSet(state.storedMarks ?? $from.marks());
    return mark ? kindAttrs(mark) : null;
  }
  let found: Mark | undefined;
  state.doc.nodesBetween(from, to, (node) => {
    if (found) return false;
    if (keepsMarks(node)) found = type.isInSet(node.marks);
    return !found;
  });
  return found ? kindAttrs(found) : null;
}

/** Whether a mark can be put on what is selected: on text, where it is allowed. */
function markApplies(state: EditorState, type: MarkType): boolean {
  const { from, to, empty, $from } = state.selection;
  if (empty) return $from.parent.type.allowsMarkType(type);
  // What is written in the panel of a note is all of its words, and they are in no paragraph.
  let can = state.doc.inlineContent && state.doc.type.allowsMarkType(type);
  state.doc.nodesBetween(from, to, (node) => {
    if (can) return false;
    can = node.inlineContent && node.type.allowsMarkType(type);
    return !can;
  });
  return can;
}

/**
 * Makes the selected words of a kind, in place of any kind they were of;
 * or of none, when they are of this kind already, with the same language.
 * With nothing selected, what is typed next is of the kind.
 */
export function toggleKind(name: string, lang = ''): Command {
  return inParagraph((state, dispatch) => {
    const type = state.schema.marks.kind;
    if (!type || !name || !markApplies(state, type)) return false;
    const current = kindMarkOf(state);
    const same = !!current && current.name === name && current.lang === lang;
    if (dispatch) {
      const { from, to, empty, $from } = state.selection;
      const tr = state.tr;
      if (empty) {
        const marks = state.storedMarks ?? $from.marks();
        tr.setStoredMarks(
          same ? type.removeFromSet(marks) : type.create({ name, lang }).addToSet(marks),
        );
      } else if (same) tr.removeMark(from, to, type);
      else tr.addMark(from, to, type.create({ name, lang }));
      dispatch(tr.scrollIntoView());
    }
    return true;
  });
}

/**
 * The language of the passage at the cursor, or of the first words in what
 * is selected that have one, as a tag; nothing where it is the text's own.
 */
export function languageOf(state: EditorState): string | null {
  const type = state.schema.marks.lang;
  if (!type) return null;
  const { from, to, empty, $from } = state.selection;
  let found: Mark | undefined;
  if (empty) found = type.isInSet(state.storedMarks ?? $from.marks());
  else
    state.doc.nodesBetween(from, to, (node) => {
      if (found) return false;
      if (keepsMarks(node)) found = type.isInSet(node.marks);
      return !found;
    });
  const tag = typeof found?.attrs.tag === 'string' ? found.attrs.tag.trim() : '';
  return tag || null;
}

/**
 * Gives the selected text a language of its own, over as many paragraphs as
 * it runs, whatever else it is marked with; or takes it away, given none,
 * so that the text is in the language of the text again. With nothing
 * selected, what is typed next is in it.
 */
export function setLanguage(tag: string | null): Command {
  return inParagraph((state, dispatch) => {
    const type = state.schema.marks.lang;
    if (!type || !markApplies(state, type)) return false;
    const lang = tag?.trim() ?? '';
    if (dispatch) {
      const { from, to, empty, $from } = state.selection;
      const tr = state.tr;
      if (empty) {
        const marks = type.removeFromSet(state.storedMarks ?? $from.marks());
        tr.setStoredMarks(lang ? type.create({ tag: lang }).addToSet(marks) : marks);
      } else if (lang) tr.addMark(from, to, type.create({ tag: lang }));
      else tr.removeMark(from, to, type);
      dispatch(tr.scrollIntoView());
    }
    return true;
  });
}

export function insertCitation(items: CiteItem[], mode: CiteMode = 'normal'): Command {
  return inParagraph((state, dispatch) => {
    const type = state.schema.nodes.citation;
    if (!type || !items.length) return false;
    const { $from } = state.selection;
    if (!$from.parent.canReplaceWith($from.index(), $from.index(), type)) return false;
    if (dispatch) {
      const node = type.create({ items, mode });
      dispatch(state.tr.replaceSelectionWith(node).scrollIntoView());
    }
    return true;
  });
}

/** Changes the citation at a position, or removes it when no items are left. */
export function updateCitation(pos: number, items: CiteItem[], mode: CiteMode): Command {
  return (state, dispatch) => {
    const node = state.doc.nodeAt(pos);
    if (!node || node.type.name !== 'citation') return false;
    if (dispatch) {
      const tr = items.length
        ? state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, items, mode })
        : state.tr.delete(pos, pos + node.nodeSize);
      dispatch(tr);
    }
    return true;
  };
}

/**
 * Parts the words before and after from the citation at a position: they
 * become text of the line, and each work a citation of its own, with its
 * place in the work and nothing else, so that a note written as one long
 * citation reads as text with citations in it. Works that have no words
 * between them are parted by a semicolon, as the styles part them.
 */
export function splitCitation(pos: number): Command {
  return (state, dispatch) => {
    const node = state.doc.nodeAt(pos);
    if (!node || node.type.name !== 'citation') return false;
    const items = node.attrs.items as CiteItem[];
    const mode = node.attrs.mode as CiteMode;
    if (!items.some((i) => i.prefix?.trim() || i.suffix?.trim()) && items.length < 2) return false;
    if (dispatch) {
      const marks = state.doc.resolve(pos).marks();
      const text = (words: string) => state.schema.text(words, marks);
      const out: Node[] = [];
      items.forEach((item, i) => {
        const before = item.prefix?.trim() ?? '';
        const after = item.suffix?.trim() ?? '';
        // Set apart as in the citation, but by a space alone after words that end with a sign of their own.
        const apart =
          i === 0 ? '' : /[,;:.!?]$/.test(items[i - 1].suffix?.trim() ?? '') ? ' ' : '; ';
        if (apart || before) out.push(text(apart + (before && `${before} `)));
        const own: CiteItem = { id: item.id };
        if (item.locator?.trim()) own.locator = item.locator.trim();
        if (item.label && item.label !== 'page' && own.locator) own.label = item.label;
        if (item.suppressAuthor) own.suppressAuthor = true;
        out.push(
          node.type.create({ items: [own], mode: i === 0 ? mode : 'normal' }, undefined, marks),
        );
        // Words that begin with a sign of their own stand close to the citation.
        if (after) out.push(text(/^[,;:.!?)]/.test(after) ? after : ` ${after}`));
      });
      dispatch(state.tr.replaceWith(pos, pos + node.nodeSize, Fragment.from(out)).scrollIntoView());
    }
    return true;
  };
}

/** What stands in the place of a note where none can stand, as in another note: its words in brackets, as where text is copied. */
export const inBrackets = ({ content, children, type: { schema } }: Node): Node[] =>
  content.size ? [schema.text(' ['), ...children, schema.text(']')] : [];

/**
 * Puts a note at the cursor. Text that is selected becomes the text of the
 * note; the words of a note in it stand in brackets where that note was.
 * The note is left selected, which opens it.
 */
export const insertFootnote = inParagraph((state, dispatch) => {
  const type = state.schema.nodes.footnote;
  if (!type) return false;
  const { $from, $to, empty } = state.selection;
  if (!$from.sameParent($to) || !$from.parent.inlineContent) return false;
  // No note within a note.
  if (insideNode(state, type)) return false;
  if (!$from.parent.canReplaceWith($from.index(), $to.index(), type)) return false;
  if (dispatch) {
    let content = Fragment.empty;
    if (!empty) {
      const selected = state.doc.slice($from.pos, $to.pos).content.content;
      content = Fragment.from(selected.flatMap((n) => (n.type === type ? inBrackets(n) : n)));
    }
    const node = type.create(null, content);
    const tr = state.tr.replaceSelectionWith(node, false);
    const pos = tr.mapping.map($from.pos, -1);
    const at = tr.doc.resolve(Math.min(pos, tr.doc.content.size));
    const found = at.nodeAfter?.type === type ? at.pos : at.pos - node.nodeSize;
    if (found >= 0 && tr.doc.nodeAt(found)?.type === type) {
      tr.setSelection(NodeSelection.create(tr.doc, found));
    }
    dispatch(tr);
  }
  return true;
});

/** A formula in the line, where the cursor is. What is selected becomes what it holds. */
export const insertMath = inParagraph((state, dispatch) => {
  const type = state.schema.nodes.math;
  if (!type) return false;
  const { $from, $to, empty } = state.selection;
  if (!$from.sameParent($to) || !$from.parent.inlineContent) return false;
  if (!$from.parent.canReplaceWith($from.index(), $to.index(), type)) return false;
  if (dispatch) {
    const tex = empty ? '' : state.doc.textBetween($from.pos, $to.pos, ' ').trim();
    const tr = state.tr.replaceSelectionWith(type.create({ tex }));
    const at = tr.mapping.map($from.pos, -1);
    // Left selected, which opens it.
    if (tr.doc.nodeAt(at)?.type === type) tr.setSelection(NodeSelection.create(tr.doc, at));
    dispatch(tr.scrollIntoView());
  }
  return true;
});

/**
 * Where something that stands by itself goes: in place of the paragraph the
 * cursor is in when that is empty, and after it otherwise. An image goes into the
 * cell of a table so; anything else goes after the table. Never between a thing
 * and its caption.
 */
export function placeForBlock(
  state: EditorState,
  type: NodeType,
): { from: number; to: number } | null {
  const { selection } = state;
  /** After what stands at a place among the children of a node, and its captions. */
  const after = (parent: Node, index: number, at: number) => {
    const outside = placeOutside(state, parent, index + 1);
    let to = at;
    for (let n = index + 1; n < outside; n++) to += parent.child(n).nodeSize;
    return parent.canReplaceWith(outside, outside, type) ? { from: to, to } : null;
  };
  const { $from } = selection;
  /** After the table that the selection is in. */
  const afterTable = () => {
    for (let d = $from.depth; d > 0; d--)
      if ($from.node(d).type.name === 'tabular')
        return after($from.node(d - 1), $from.index(d - 1), $from.after(d));
    return null;
  };
  if (selection instanceof NodeSelection && selection.node.isBlock)
    return after($from.parent, $from.index(), selection.to) ?? afterTable();
  // Between two things that have no text, as where an image is all there is in a cell.
  if (
    !$from.parent.inlineContent &&
    $from.parent.canReplaceWith($from.index(), $from.index(), type)
  )
    return { from: $from.pos, to: $from.pos };
  for (let d = $from.depth; d > 0; d--) {
    const node = $from.node(d);
    if (!node.isTextblock) continue;
    const parent = $from.node(d - 1);
    const index = $from.index(d - 1);
    // A cell holds no tables, nor anything else that stands by itself but images.
    if (parent.type.spec.tableRole && !parent.canReplaceWith(index, index, type))
      return afterTable();
    const empty = node.type.name === 'paragraph' && node.content.size === 0;
    // An empty caption is still that of what it stands at.
    if (empty && !isCaption(state, node) && parent.canReplaceWith(index, index + 1, type))
      return { from: $from.before(d), to: $from.after(d) };
    return after(parent, index, $from.after(d));
  }
  return null;
}

/**
 * The same of something that is let go of at a place in the text (`at`), and not put in where the cursor is: between two
 * paragraphs it goes there. An empty paragraph after it gives way.
 */
export function placeLetGo(
  state: EditorState,
  type: NodeType,
  at: number,
): { from: number; to: number } | null {
  const $at = state.doc.resolve(Math.max(0, Math.min(at, state.doc.content.size)));
  const { parent } = $at;
  const beside = $at.nodeAfter ?? $at.nodeBefore;
  const isEmpty = beside?.type.name === 'paragraph' && !beside.content.size;
  if (!parent.inlineContent && !isEmpty) {
    const index = $at.index();
    const outside = placeOutside(state, parent, index);
    let to = $at.pos;
    for (let n = index; n < outside; n++) to += parent.child(n).nodeSize;
    if (parent.canReplaceWith(outside, outside, type)) return { from: to, to };
  }
  return placeForBlock(state.apply(state.tr.setSelection(Selection.near($at))), type);
}

/**
 * Puts the cursor into the text after something that ends at a place, in a paragraph that is made where there is none.
 * A paragraph in a row is said of what stands there: the text goes on after the row and its captions.
 */
export function textAfter(state: EditorState, tr: Transaction, end: number): Transaction {
  const $end = tr.doc.resolve(end);
  const at = $end.parent.type.name === 'row' ? outsideAt(state, $end.after(), tr.doc) : end;
  const $at = tr.doc.resolve(at);
  const { paragraph } = tr.doc.type.schema.nodes;
  if (!$at.nodeAfter?.isTextblock && $at.parent.canReplaceWith($at.index(), $at.index(), paragraph))
    tr.insert(at, paragraph.create());
  return tr.setSelection(Selection.near(tr.doc.resolve(Math.min(at + 1, tr.doc.content.size)), 1));
}

/** The cursor beside what stands at a place, between or outside what has no text; nothing where there is text to stand in. */
export function gapAt($at: ResolvedPos): GapCursor | null {
  // What GapCursor knows of a place it is not told of here: see prosemirror-gapcursor.
  const { valid } = GapCursor as unknown as { valid: ($at: ResolvedPos) => boolean };
  return valid($at) ? new GapCursor($at) : null;
}

/**
 * The cursor before all that a text holds, or after it. Where an image or an equation stands there it is beside that, and
 * does not select it: selected, it is opened, and what is written takes its place.
 */
export function edgeOf(doc: Node, edge: 'start' | 'end'): Selection {
  const at = edge === 'start' ? Selection.atStart(doc) : Selection.atEnd(doc);
  if (!(at instanceof NodeSelection)) return at;
  return gapAt(doc.resolve(edge === 'start' ? 0 : doc.content.size)) ?? at;
}

/**
 * Goes on in the text after something that stands in a line, as what was opened of it is left: with the cursor right
 * after it, also where it was selected meanwhile, so that what is written does not take its place.
 */
export function goOnAfter(view: EditorView, pos: number | undefined) {
  if (view.isDestroyed) return;
  const { doc, tr } = view.state;
  const node = pos === undefined ? null : doc.nodeAt(pos);
  if (node?.isInline && !node.isText)
    view.dispatch(tr.setSelection(TextSelection.create(doc, pos! + node.nodeSize)));
  view.focus();
}

/** What stood where an equation was put in, and where the cursor was, by the id of the equation. */
const before = new Map<string, { was: Fragment; cursor: number }>();

/** Says that something has no place where it was put, as in one of two texts side by side; not where it is only asked whether it has. */
function noPlace(dispatch: unknown, message: string): false {
  if (dispatch) notify(message);
  return false;
}

/**
 * An equation on a line of its own, with its number where the document says one. It is left selected, which opens it.
 * Where none can stand it is said.
 */
export const insertEquation: Command = (state, dispatch) => {
  const type = state.schema.nodes.equation;
  if (!type) return false;
  const at = placeForBlock(state, type);
  if (!at) return noPlace(dispatch, t('figures-equation-cannot-stand'));
  if (dispatch) {
    const id = newId();
    const made = withNewCaption(state, type.create({ id }));
    const tr = state.tr.replaceWith(at.from, at.to, made);
    before.set(id, {
      was: state.doc.slice(at.from, at.to).content,
      cursor: state.selection.from,
    });
    tr.setSelection(NodeSelection.create(tr.doc, at.from));
    dispatch(tr.scrollIntoView());
  }
  return true;
};

/** Takes away an equation. Where nothing was ever written in it, all is as before it was put in, and the cursor where it was. */
export function withoutEquation(state: EditorState, pos: number): Transaction | null {
  const { id, tex } = state.doc.nodeAt(pos)?.attrs ?? {};
  const had = tex ? undefined : before.get(String(id));
  const group = had && groupAt(state, pos);
  if (!group) return removeGroup(state, pos);
  const tr = state.tr.replaceWith(group.from, group.to, had.was);
  const there = tr.doc.resolve(Math.min(had.cursor, tr.doc.content.size));
  return tr.setSelection(Selection.near(there));
}

/** How much of the width of the text a place has, in parts of one: in the cell of a table its columns, as if all were alike. */
function shareAt($at: ResolvedPos): number {
  const cell = $at.parent;
  if (!String(cell.type.spec.tableRole ?? '').endsWith('cell')) return 1;
  return Number(cell.attrs.colspan) / TableMap.get($at.node(-2)).width;
}

/**
 * The place right after an image or a row, where the cursor is at the start of the paragraph that follows: it is left
 * there when one is put in, and the next goes after that, not after the paragraph. Not at the start of its caption.
 */
function placeAfterFigure(state: EditorState): { from: number; to: number } | null {
  const { $from, empty, from } = state.selection;
  if (!empty || !$from.depth || $from.parentOffset || !$from.parent.isTextblock) return null;
  const at = from - 1;
  const before = state.doc.resolve(at).nodeBefore?.type.name;
  const isAfter = (before === 'figure' || before === 'row') && outsideAt(state, at) === at;
  return isAfter ? { from: at, to: at } : null;
}

/**
 * A figure with this picture, and with a caption where the document says what
 * one begins with. `at` is where in the text, when that is not where the
 * cursor is. The cursor is put into the caption, or else into the text after
 * the figure. Where none can stand it is said, and what would follow it is not
 * to be put in either.
 */
export function insertFigure(picture: FigureOf, at?: number): Command {
  return (state, dispatch) => {
    const type = state.schema.nodes.figure;
    if (!type) return false;
    const where =
      at === undefined
        ? (placeAfterFigure(state) ?? placeForBlock(state, type))
        : placeLetGo(state, type, at);
    if (!where) return noPlace(dispatch, t('figures-cannot-stand'));
    if (dispatch) {
      // As large as it would be in the text: in a cell its width is of that.
      const share = shareAt(state.doc.resolve(where.from));
      const node = type.create({
        id: newId(),
        file: picture.hash,
        extension: picture.extension,
        name: picture.name,
        alt: picture.alt ?? '',
        width: Math.min(100, Math.round(widthFor(picture) / share)),
      });
      const made = withNewCaption(state, node);
      const tr = state.tr.replaceWith(where.from, where.to, made);
      const caption = captionEnd(tr.doc, { from: where.from, nodes: made });
      // No empty line is made in a cell under what is the last there.
      const { parent } = tr.doc.resolve(where.from);
      const isLast = parent.type.spec.tableRole && parent.lastChild === node;
      if (caption) tr.setSelection(caption);
      else if (isLast) tr.setSelection(NodeSelection.create(tr.doc, where.from));
      else textAfter(state, tr, where.from + node.nodeSize);
      dispatch(tr.scrollIntoView());
    }
    return true;
  };
}

/** Words that point to something that stands in the document, where the cursor is, with the marks that words written there would have. */
export function insertCrossRef(target: string, by: Pointing = { form: 'full' }): Command {
  return inParagraph((state, dispatch) => {
    const type = state.schema.nodes.crossref;
    if (!type || !target) return false;
    const { $from, $to } = state.selection;
    if (!$from.sameParent($to) || !$from.parent.inlineContent) return false;
    if (!$from.parent.canReplaceWith($from.index(), $to.index(), type)) return false;
    if (dispatch)
      dispatch(state.tr.replaceSelectionWith(type.create({ target, ...by })).scrollIntoView());
    return true;
  });
}

/** A field where the cursor is, with the marks that words written there would have. */
export function insertField(said: Pick<InlineField, 'says' | 'of'>): Command {
  return inParagraph((state, dispatch) => {
    const type = state.schema.nodes[FIELD];
    if (!type) return false;
    const { $from, $to } = state.selection;
    if (!$from.sameParent($to) || !$from.parent.inlineContent) return false;
    if (!$from.parent.canReplaceWith($from.index(), $to.index(), type)) return false;
    if (dispatch) {
      const field = type.create({ says: said.says, of: said.of ?? null });
      dispatch(state.tr.replaceSelectionWith(field).scrollIntoView());
    }
    return true;
  });
}

export function isAtStart(state: EditorState): boolean {
  const { selection } = state;
  const start = TextSelection.atStart(state.doc).$from;
  // The marks of the first line stand before the place where one writes.
  let marks = 0;
  for (let i = 0; i < start.parent.childCount; i++) {
    if (start.parent.child(i).type.name !== 'linemark') break;
    marks += 1;
  }
  return selection.empty && selection.from <= start.pos + marks;
}

export function isAtEnd(state: EditorState): boolean {
  const { selection } = state;
  return selection.empty && selection.to >= TextSelection.atEnd(state.doc).to;
}
