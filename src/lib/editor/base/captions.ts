/**
 * Captions in an editor: paragraphs of a kind that stand after an image or an
 * equation and before a table (`project/model/captions.ts`). One is given or
 * taken away by the switch in the panel of what it is said of; what is added
 * gets one that begins as the document says; and where a thing is copied,
 * moved or deleted its captions go along.
 */

import { Fragment, Slice, type Node, type Schema } from 'prosemirror-model';
import {
  NodeSelection,
  Plugin,
  PluginKey,
  Selection,
  TextSelection,
  type Command,
  type EditorState,
  type Transaction,
} from 'prosemirror-state';
import { Mapping } from 'prosemirror-transform';
import { ySyncPluginKey } from 'y-prosemirror';
import type { Inline } from '$lib/api/text';
import { captionKind, listedOf, withCaptions, type Captioned } from '$lib/project/model/captions';
import { CAPTION_KINDS, captionSide, type BasedKind } from '$lib/project/model/families';
import { marksOf, marksSaid } from './field-marks';
import { newParagraph, ordinaryOf } from './ordinary';

/** What an editor is told of captions: what one begins with, and the kinds of the document; and what a paragraph that is given a kind which is no caption begins with (`begins.ts`). */
export interface CaptionsSaid {
  begins: (of: Captioned) => Inline[];
  kindBegins?: (kind: string) => Inline[];
  own: () => readonly BasedKind[];
}

const key = new PluginKey('captions');
const saidIn = (state: EditorState): CaptionsSaid | undefined =>
  key.get(state)?.spec.said as CaptionsSaid | undefined;
const ownIn = (state: EditorState) => saidIn(state)?.own() ?? [];

const THINGS: Readonly<Record<string, Captioned>> = {
  figure: 'figure',
  tabular: 'table',
  equation: 'equation',
};

/** What a node is, where it can have a caption. */
export const captionedNode = (node: Node | null | undefined): Captioned | null =>
  (node && THINGS[node.type.name]) || null;

const kindIn = (parent: Node) => (n: number) => {
  const node = parent.child(n);
  return node.type.name === 'paragraph' ? String(node.attrs.kind ?? '') : null;
};
const sideOf = (node: Node | null | undefined, own: readonly BasedKind[]) =>
  node?.type.name === 'paragraph' ? captionSide(String(node.attrs.kind ?? ''), own) : null;

const isCount = ({ type, attrs }: Node) => type.name === 'field' && attrs.says === 'count';
/** Whether something is counted in a paragraph, or in some of what stands in one. */
const hasCount = ({ content }: Node): boolean => content.content.some(isCount);

/**
 * What a paragraph of the kind *Caption* or *Table caption* is a caption of where it stands, and the other captions that
 * has: where it stands at nothing that can have one, of an image, or of a table. Nothing of any other kind.
 */
function captionAt(state: EditorState, doc: Node, pos: number, kind: string) {
  if (!CAPTION_KINDS.includes(kind)) return null;
  const own = ownIn(state);
  const side = captionSide(kind);
  const $at = doc.resolve(pos);
  const { parent } = $at;
  const by = side === 'before' ? 1 : -1;
  let at = $at.index() + by;
  while (sideOf(parent.maybeChild(at), own) === side) at += by;
  const of = captionedNode(parent.maybeChild(at));
  if (!of) return { of: side === 'before' ? ('table' as const) : ('figure' as const), others: [] };
  const { from, to } = withCaptions(parent.childCount, at, kindIn(parent), own);
  const others = parent.children
    .slice(from, to)
    .filter((_, n) => ![at, $at.index()].includes(from + n));
  return { of, others };
}

/**
 * What a paragraph at a place in a text begins with that is given a kind, as the document says it: a caption as those of what
 * it stands at, and any other as those of its kind.
 */
export function beginsAt(state: EditorState, doc: Node, pos: number, kind: string): Inline[] {
  const caption = captionAt(state, doc, pos, kind);
  const said = saidIn(state);
  return (caption ? said?.begins(caption.of) : said?.kindBegins?.(kind)) ?? [];
}

/** Whether a paragraph at a place is by its kind a caption that has a number, in what is written in it, or of what has another with one. */
export function isNumbered(
  state: EditorState,
  doc: Node,
  pos: number,
  kind: string,
  written: Node,
) {
  const caption = captionAt(state, doc, pos, kind);
  return !!caption && [written, ...caption.others].some(hasCount);
}

/** Whether a kind is one of a caption: *Caption* or *Table caption*, or one of the document that is based on either. */
export const isCaptionKind = (state: EditorState, kind: string): boolean =>
  !!captionSide(kind, ownIn(state));

/** Whether a paragraph is a caption. */
export const isCaption = (state: EditorState, node: Node): boolean => !!sideOf(node, ownIn(state));

/** What stands in a text with its captions: from where the first of these begins to where the last ends. */
export interface Group {
  from: number;
  to: number;
  /** All of it, in the order it stands in. */
  nodes: Node[];
  thing: Node;
  /** Where the thing itself stands. */
  pos: number;
}

/** What can have a caption and stands at a position, with those it has. */
export function groupAt(state: EditorState, pos: number): Group | null {
  const thing = state.doc.nodeAt(pos);
  if (!thing || !(captionedNode(thing) || thing.type.name === 'row')) return null;
  const $at = state.doc.resolve(pos);
  const { parent } = $at;
  const at = $at.index();
  const { from, to } = withCaptions(parent.childCount, at, kindIn(parent), ownIn(state));
  const nodes = Array.from({ length: to - from }, (_, n) => parent.child(from + n));
  const before = nodes.slice(0, at - from).reduce((sum, node) => sum + node.nodeSize, 0);
  const size = nodes.reduce((sum, node) => sum + node.nodeSize, 0);
  return { from: pos - before, to: pos - before + size, nodes, thing, pos };
}

/** What a piece of a text is, where that is one thing with its captions or without: what is copied, dragged or dropped. */
export function thingIn(state: EditorState, { content, openStart, openEnd }: Slice): Node | null {
  if (openStart || openEnd) return null;
  const own = ownIn(state);
  const [thing, ...others] = content.content.filter((node) => !sideOf(node, own));
  return !others.length && (captionedNode(thing) || thing?.type.name === 'row') ? thing : null;
}

/**
 * Where that stands in the text, with the captions it has there. It is known by itself: what is dragged need not be
 * what is selected, and may stand elsewhere than it did as the drag began.
 */
export function groupOf(state: EditorState, slice: Slice): Group | null {
  const thing = thingIn(state, slice);
  if (!thing) return null;
  const { id } = thing.attrs;
  let at: number | null = null;
  state.doc.descendants((node, pos) => {
    if (node === thing || (id && node.type === thing.type && node.attrs.id === id)) at = pos;
    return at === null && !node.isTextblock;
  });
  return at === null ? null : groupAt(state, at);
}

export const hasCaptionAt = (state: EditorState, pos: number | undefined): boolean =>
  pos !== undefined && (groupAt(state, pos)?.nodes.length ?? 0) > 1;

/** The caption of something that a list has it by, and where that stands. */
function listedIn(state: EditorState, pos: number): { node: Node; pos: number } | undefined {
  const group = groupAt(state, pos);
  if (!group) return undefined;
  let at = group.from;
  const all = group.nodes.map((node) => ({ node, pos: (at += node.nodeSize) - node.nodeSize }));
  return listedOf(
    all.filter(({ node }) => node !== group.thing),
    ({ node }) => hasCount(node),
  );
}

/** What a list has for the caption of something, where that is said: nothing where it is not. */
export const shortCaptionAt = (state: EditorState, pos: number | undefined): string =>
  String((pos === undefined ? undefined : listedIn(state, pos))?.node.attrs.short ?? '');

/** Says what a list is to have for the caption of something, or with nothing that it has what the caption says. What is selected stays so. */
export function setShortCaption(pos: number, words: string): Command {
  return (state, dispatch) => {
    const caption = listedIn(state, pos);
    const short = words.trim() || null;
    if (!caption || (caption.node.attrs.short ?? null) === short) return false;
    if (dispatch) {
      const { tr, selection } = state;
      tr.setNodeMarkup(caption.pos, undefined, { ...caption.node.attrs, short });
      if (selection instanceof NodeSelection)
        tr.setSelection(NodeSelection.create(tr.doc, selection.from));
      dispatch(tr);
    }
    return true;
  };
}

/** Where the cursor is to write on in a caption: at the end of the last. Nothing where there is none. */
export function captionEnd(doc: Node, { from, nodes }: Pick<Group, 'from' | 'nodes'>) {
  let at = from;
  let end: number | null = null;
  for (const node of nodes) {
    if (node.type.name === 'paragraph') end = at + node.nodeSize - 1;
    at += node.nodeSize;
  }
  return end === null ? null : TextSelection.create(doc, end);
}

/** What something begins with, words and fields, as they stand in a text. */
export const beginningNodes = (schema: Schema, begins: readonly Inline[]): Node[] =>
  begins.flatMap((i): Node[] => {
    if (i.kind === 'text') return i.text ? [schema.text(i.text, marksOf(i.marks, schema))] : [];
    if (i.kind !== 'field' || !schema.nodes.field) return [];
    const { says, of: level, written, before, after } = i;
    const marks = marksOf(i.marks, schema);
    const said = {
      says,
      of: level ?? null,
      written: written ?? null,
      marks: marksSaid(marks),
      before: before ?? null,
      after: after ?? null,
    };
    return [schema.nodes.field.create(said, undefined, marks)];
  });

/** A caption for something, as the document begins them. */
export const captionNode = (schema: Schema, of: Captioned, begins: readonly Inline[]): Node =>
  schema.nodes.paragraph.create({ kind: captionKind(of) }, beginningNodes(schema, begins));

/** Whether nothing is written in the captions at a position beside what the document begins one with. */
export function captionsAsBegun(state: EditorState, pos: number): boolean {
  const group = groupAt(state, pos);
  const of = captionedNode(group?.thing);
  if (!group || !of) return true;
  const begun = captionNode(state.schema, of, saidIn(state)?.begins(of) ?? []);
  return group.nodes.every(
    (node) => node === group.thing || !node.content.size || node.content.eq(begun.content),
  );
}

/** Something that is to be added, with a caption where the document says what one begins with. */
export function withNewCaption(state: EditorState, thing: Node): Node[] {
  const of = captionedNode(thing);
  const begins = of ? (saidIn(state)?.begins(of) ?? []) : [];
  if (!of || !begins.length) return [thing];
  const caption = captionNode(state.schema, of, begins);
  return of === 'table' ? [caption, thing] : [thing, caption];
}

/**
 * Gives what stands at a position a caption, that begins as the document says,
 * and puts the cursor in it; or takes away those it has.
 */
export function setCaption(pos: number, on: boolean): Command {
  return (state, dispatch) => {
    const group = groupAt(state, pos);
    const of = captionedNode(group?.thing);
    if (!group || !of || group.nodes.length > 1 === on) return false;
    if (!dispatch) return true;
    const { tr } = state;
    if (on) {
      const caption = captionNode(state.schema, of, saidIn(state)?.begins(of) ?? []);
      const at = of === 'table' ? group.pos : group.to;
      tr.insert(at, caption);
      tr.setSelection(TextSelection.create(tr.doc, at + caption.nodeSize - 1));
    } else {
      // The thing stays the one that is selected.
      tr.delete(group.pos + group.thing.nodeSize, group.to).delete(group.from, group.pos);
      if (of === 'table') tr.setSelection(state.selection.map(tr.doc, tr.mapping));
      else tr.setSelection(NodeSelection.create(tr.doc, group.from));
    }
    dispatch(tr.scrollIntoView());
    return true;
  };
}

/** Takes something out of the text with its captions. The cursor goes into the text beside where it stood. */
export function removeGroup(state: EditorState, pos: number): Transaction | null {
  const group = groupAt(state, pos);
  if (!group) return null;
  let { from, to } = group;
  let $at = state.doc.resolve(from);
  // The last thing in a row takes the row with it.
  while ($at.depth > 0 && $at.parent.type.name === 'row' && to - from === $at.parent.content.size) {
    from = $at.before();
    to = $at.after();
    $at = state.doc.resolve(from);
  }
  const { tr } = state;
  const last = state.doc.resolve(to).index();
  if ($at.parent.canReplace($at.index(), last)) tr.delete(from, to);
  else tr.replaceWith(from, to, newParagraph(state));
  // Not onto what stands by itself there, which would open it.
  const $there = tr.doc.resolve(Math.min(from, tr.doc.content.size));
  return tr.setSelection(
    Selection.findFrom($there, -1, true) ??
      Selection.findFrom($there, 1, true) ??
      Selection.near($there, -1),
  );
}

/** Backspace and Delete, where a thing is selected: its captions go with it. */
export const deleteWithCaptions: Command = (state, dispatch) => {
  const { selection } = state;
  if (!(selection instanceof NodeSelection)) return false;
  const group = groupAt(state, selection.from);
  if (!group || group.nodes.length < 2) return false;
  const tr = removeGroup(state, selection.from);
  if (!tr) return false;
  dispatch?.(tr.scrollIntoView());
  return true;
};

/**
 * Backspace at the start of a paragraph after a thing that has no text, as an
 * image, and Delete at the end of one before it: the thing is selected, and
 * the next key takes it away. An empty paragraph goes instead, as it does
 * before or after anything.
 */
const selectBeside =
  (way: -1 | 1): Command =>
  (state, dispatch) => {
    const { $head, empty } = state.selection;
    const { parent, depth, parentOffset } = $head;
    if (!empty || !depth || !parent.isTextblock || !parent.content.size) return false;
    const size = parent.content.size;
    const between =
      way < 0 ? parent.content.cut(0, parentOffset) : parent.content.cut(parentOffset, size);
    let isEdge = true;
    // The mark of a line stands before the place where one writes.
    between.forEach((node) => (isEdge &&= node.type.name === 'linemark'));
    const beside = $head.node(depth - 1).maybeChild($head.index(depth - 1) + way);
    if (!isEdge || !beside?.isAtom || !NodeSelection.isSelectable(beside)) return false;
    const at = way < 0 ? $head.before() - beside.nodeSize : $head.after();
    dispatch?.(state.tr.setSelection(NodeSelection.create(state.doc, at)).scrollIntoView());
    return true;
  };
export const selectBefore = selectBeside(-1);
export const selectAfter = selectBeside(1);

/** The place among the children of a node where something can go in without parting a thing from its captions: this one, or after them. */
export function placeOutside(state: EditorState, parent: Node, index: number): number {
  const own = ownIn(state);
  let at = index;
  // Between a caption and the table it is of: after the table.
  if (at > 0 && sideOf(parent.child(at - 1), own) === 'before') {
    while (at < parent.childCount && sideOf(parent.child(at), own) === 'before') at++;
    if (at < parent.childCount && captionedNode(parent.child(at))) at++;
    else at = index;
  }
  while (at < parent.childCount && at > 0 && sideOf(parent.child(at), own) === 'after') at++;
  return at;
}

/** The same of a place in a text, or in what a change has made of it. */
export function outsideAt(state: EditorState, pos: number, doc = state.doc): number {
  const $at = doc.resolve(pos);
  if ($at.parent.inlineContent) return pos;
  const from = $at.index();
  const to = placeOutside(state, $at.parent, from);
  return $at.parent.children.slice(from, to).reduce((at, node) => at + node.nodeSize, pos);
}

/**
 * Enter at the end of a caption in which something is written: the writing goes
 * on after what it is said of, out of the row where that stands in one.
 */
export const leaveCaption: Command = (state, dispatch) => {
  const { $from, empty } = state.selection;
  const caption = $from.parent;
  const side = sideOf(caption, ownIn(state));
  if (!empty || !side || !caption.content.size || $from.parentOffset < caption.content.size)
    return false;
  const { paragraph } = state.schema.nodes;
  let depth = $from.depth - 1;
  let index = placeOutside(state, $from.node(depth), $from.index(depth) + 1);
  while (depth > 0 && $from.node(depth).type.name === 'row') {
    depth--;
    index = placeOutside(state, $from.node(depth), $from.index(depth) + 1);
  }
  const parent = $from.node(depth);
  let at = $from.start(depth);
  for (let n = 0; n < index; n++) at += parent.child(n).nodeSize;
  const next = parent.maybeChild(index);
  const isFree =
    next?.type === paragraph && !next.content.size && next.attrs.kind === ordinaryOf(state);
  if (!isFree && !parent.canReplaceWith(index, index, paragraph)) return false;
  if (dispatch) {
    const { tr } = state;
    if (!isFree) tr.insert(at, newParagraph(state));
    dispatch(tr.setSelection(TextSelection.create(tr.doc, at + 1)).scrollIntoView());
  }
  return true;
};

/** What was selected and stands no more where it stood, with the captions it had: they went onto the clipboard. */
function leftBehind(
  before: EditorState,
  transactions: readonly Transaction[],
): { from: number; to: number }[] {
  const { selection } = before;
  if (!(selection instanceof NodeSelection)) return [];
  const group = groupAt(before, selection.from);
  if (!group || group.nodes.length < 2) return [];
  const mapping = new Mapping(transactions.flatMap((tr) => tr.mapping.maps));
  if (!mapping.mapResult(group.pos + 1, -1).deleted) return [];
  const parts = [
    { from: group.from, to: group.pos },
    { from: group.pos + group.thing.nodeSize, to: group.to },
  ];
  return parts
    .map(({ from, to }) => ({ from: mapping.map(from, 1), to: mapping.map(to, -1) }))
    .filter(({ from, to }) => from < to);
}

/**
 * Has the captions of what is copied, cut and dragged go along with it, and tells the commands here what a caption
 * begins with. What is dragged is taken away where it is dropped (`dragged.ts`).
 */
export function captions(said: CaptionsSaid): Plugin {
  return new Plugin({
    key,
    said,
    props: {
      transformCopied(slice, { state }) {
        const group = groupOf(state, slice);
        return group ? new Slice(Fragment.from(group.nodes), 0, 0) : slice;
      },
      // What is pasted with the cursor in a caption goes after what that is of, as what is put in there does.
      handlePaste(view, _event, slice) {
        const { state } = view;
        const { $from, empty } = state.selection;
        if (!empty || !isCaption(state, $from.parent) || !thingIn(state, slice)) return false;
        const at = outsideAt(state, $from.after());
        const $at = state.doc.resolve(at);
        if (!$at.parent.canReplace($at.index(), $at.index(), slice.content)) return false;
        const tr = state.tr.insert(at, slice.content);
        tr.setSelection(Selection.near(tr.doc.resolve(at + slice.content.size), 1));
        view.dispatch(tr.scrollIntoView().setMeta('paste', true).setMeta('uiEvent', 'paste'));
        return true;
      },
    },
    appendTransaction(transactions, before, state) {
      const isCut = (tr: Transaction) =>
        tr.docChanged && !tr.getMeta(ySyncPluginKey) && tr.getMeta('uiEvent') === 'cut';
      if (!transactions.some(isCut)) return null;
      const { tr } = state;
      for (const { from, to } of leftBehind(before, transactions).reverse()) tr.delete(from, to);
      return tr.docChanged ? tr : null;
    },
  });
}
