/**
 * The shape of a text as the editor finds it in its nodes: the
 * lines of a paragraph, each with the line mark that begins it, and the
 * runs of paragraphs of one kind. Nothing here is stored: a run is seen,
 * and has the name of its kind in the margin (`editor/brackets.ts`).
 */

import type { Node } from 'prosemirror-model';
import type { Transaction } from 'prosemirror-state';
import { ordinaryKind, renamed } from '$lib/project/model/families';

/** A line of a paragraph in the document. */
export interface LineAt {
  /** Which line of its paragraph it is, from nought. */
  index: number;
  /** Where the line begins: where its mark stands, or would. */
  start: number;
  /** Where it ends: at the line break after it, or the end of the paragraph. */
  end: number;
  /** The line mark at its start, if any. */
  mark: Node | null;
  /** Whether it holds nothing to read. */
  blank: boolean;
}

/** The kind of a paragraph, by its id as it is now. */
export const kindOfNode = (node: Node): string =>
  renamed((node.attrs.kind as string) || ordinaryKind());

/** The lines of the paragraph that begins at `pos`, parted by its line breaks. */
export function linesOfNode(paragraph: Node, pos: number): LineAt[] {
  const out: LineAt[] = [];
  let start = pos + 1;
  let mark: Node | null = null;
  let first = true;
  let blank = true;
  paragraph.forEach((child, offset) => {
    const at = pos + 1 + offset;
    const name = child.type.name;
    if (name === 'hard_break') {
      out.push({ index: out.length, start, end: at, mark, blank });
      start = at + child.nodeSize;
      mark = null;
      first = true;
      blank = true;
      return;
    }
    if (name === 'linemark') {
      if (first) mark = child;
    } else if (child.isText) {
      if (child.text?.trim()) blank = false;
    } else if (name !== 'place') blank = false;
    first = false;
  });
  out.push({ index: out.length, start, end: pos + paragraph.nodeSize - 1, mark, blank });
  return out;
}

/** Whether the attributes of a line mark say anything. */
export function marksAnything(attrs: Record<string, unknown>): boolean {
  return !!(
    (typeof attrs.number === 'string' && attrs.number.trim()) ||
    (typeof attrs.margin === 'string' && attrs.margin.trim()) ||
    Number(attrs.indent) > 0 ||
    attrs.continues === true ||
    attrs.numbers
  );
}

/** Says something of a line, or no more: its mark is made where there is none, and taken away where it then says nothing. */
export function markLine(tr: Transaction, line: LineAt, said: Record<string, unknown>) {
  const type = tr.doc.type.schema.nodes.linemark;
  if (!type) return;
  const at = tr.mapping.map(line.start);
  const attrs = { ...line.mark?.attrs, ...said };
  if (!line.mark) {
    if (marksAnything(attrs)) tr.insert(at, type.create(attrs));
    return;
  }
  if (Object.keys(said).every((key) => (line.mark!.attrs[key] ?? null) === said[key])) return;
  if (marksAnything(attrs)) tr.setNodeMarkup(at, undefined, attrs);
  else tr.delete(at, at + 1);
}

/** Calls `f` with every node that holds paragraphs, and where its content begins: the text, the sides of texts side by side, the cells of tables. */
export function eachHolder(doc: Node, f: (parent: Node, start: number) => void) {
  f(doc, 0);
  doc.descendants((node, pos) => {
    if (node.isTextblock) return false;
    let holds = false;
    node.forEach((child) => {
      if (child.type.name === 'paragraph') holds = true;
    });
    if (holds) f(node, pos + 1);
    return true;
  });
}

/** A paragraph among its fellows, with where it begins. */
export interface Placed {
  node: Node;
  pos: number;
}

/** A run: the paragraphs of one kind that stand together, whatever kind that is. */
export interface Run {
  kind: string;
  paragraphs: Placed[];
}

/**
 * The runs among the children of a node whose content begins at `start`. A
 * paragraph of another kind ends a run, whichever kind it is, and so does
 * anything that is not a paragraph. One that is said to begin again, as a point
 * of a numbered list can be, begins a run.
 */
export function runsIn(parent: Node, start: number): Run[] {
  const out: Run[] = [];
  let current: Run | null = null;
  parent.forEach((node, offset) => {
    if (node.type.name !== 'paragraph') {
      current = null;
      return;
    }
    const kind = kindOfNode(node);
    if (current?.kind !== kind || node.attrs.new === true)
      out.push((current = { kind, paragraphs: [] }));
    current.paragraphs.push({ node, pos: start + offset });
  });
  return out;
}
