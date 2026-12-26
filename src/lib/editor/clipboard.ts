/**
 * What goes through the clipboard. Text is copied as it is seen (`seenText`):
 * other programs that take plain text get the words, the points of a list
 * with their bullets and numbers, a table in rows, and no signs. The HTML
 * copied beside it has lists as lists and quotations as block quotations
 * for other programs, and says all of each paragraph, so that a paste into
 * Glaukopis is what was copied: its kinds, indents, numbering, citations
 * and notes. Text pasted as text
 * is read as Org where it holds a sign of Org at the start of a line, a
 * block of Org, a citation or a note; otherwise it keeps every line break:
 * a lone one is a break in the paragraph, a blank line parts paragraphs,
 * and each further blank line is an empty paragraph. Where only inline text
 * can stand, as in a note, every line break is a break.
 */

import {
  DOMParser,
  DOMSerializer,
  Fragment,
  Slice,
  type DOMOutputSpec,
  type Node,
  type ResolvedPos,
  type Schema,
} from 'prosemirror-model';
import { yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import * as Y from 'yjs';
import { readBlocks } from '$lib/org/read';
import type { OrgTextOptions } from '$lib/org/types';
import { blockElements } from '$lib/project/model/blocks';
import { groupingOf, renamed, type BasedKind } from '$lib/project/model/families';
import type { Block, CiteItem, CiteMode } from '$lib/api/text';
import { fieldsMarked } from './base/field-marks';
import { citationLabel } from './base/references.svelte';

/**
 * Whether pasted text is Org: a block of Org, a headline, an item of a
 * list, a line of a table, a speaker, a citation or a note of Org's.
 * A line that begins "> " is not taken for a sign: mail quotes so.
 */
const ORG_SIGN =
  /^(?:[ \t]*#\+(?:begin_|attr_glaukopis|caption|name)|\*+ |[ \t]*[-+] |[ \t]*\d+[.)] |[ \t]*\|.*\|[ \t]*$|@ |-{5,}[ \t]*$)|\[cite[:/]|\[fn:/im;

export function looksLikeOrg(text: string): boolean {
  return ORG_SIGN.test(text);
}

/** Blocks as an editor holds them. */
function blocksNode(blocks: Block[], schema: Schema): Node {
  const held = new Y.Doc().getXmlFragment('pasted');
  held.insert(0, blockElements(blocks));
  return fieldsMarked(yXmlFragmentToProseMirrorRootNode(held, schema));
}

/**
 * Text pasted as text, as an editor takes it: read as Org where it is
 * (`looksLikeOrg`), with `org` saying the kinds of the writer's own and
 * the works cited; otherwise line by line.
 */
export function pastedTextSlice(
  text: string,
  $context: ResolvedPos,
  schema: Schema,
  org?: () => OrgTextOptions,
): Slice {
  const inline = $context.depth === 0 && $context.parent.inlineContent;
  if (!inline && schema.nodes.paragraph && looksLikeOrg(text)) {
    try {
      const blocks = readBlocks(text.replace(/\r\n?/g, '\n'), org?.() ?? {});
      if (blocks.length) {
        const open = Slice.maxOpen(blocksNode(blocks, schema).content);
        // Into an empty paragraph, the first paragraph pasted comes whole, of its own kind.
        return $context.parent.isTextblock && !$context.parent.content.size
          ? new Slice(open.content, 0, open.openEnd)
          : open;
      }
    } catch (error) {
      console.warn('the text pasted could not be read as Org', error);
    }
  }
  const marks = $context.marks();
  const serializer = DOMSerializer.fromSchema(schema);
  const dom = document.createElement('div');
  const lines = (into: HTMLElement, block: string) => {
    block.split('\n').forEach((line, i) => {
      if (i) into.appendChild(document.createElement('br'));
      if (line) into.appendChild(serializer.serializeNode(schema.text(line, marks)));
    });
  };
  // The newline that ends the last line copied is not a break after it.
  const given = text.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  if (inline || !schema.nodes.paragraph) {
    lines(dom, given);
  } else {
    // Between the parts stand the runs of newlines that part them.
    const parts = given.split(/(\n{2,})/);
    for (let i = 0; i < parts.length; i++) {
      if (i % 2) {
        for (let n = 2; n < parts[i].length; n++) dom.appendChild(document.createElement('p'));
        continue;
      }
      lines(dom.appendChild(document.createElement('p')), parts[i]);
    }
  }
  return DOMParser.fromSchema(schema).parseSlice(dom, {
    preserveWhitespace: true,
    context: $context,
  });
}

/**
 * What a citation reads as where it is copied: as it is shown in the text,
 * "(Nagy 1979, 73)", in the language of the map.
 */
function citationText(node: Node, language: string | null | undefined): string {
  return citationLabel(node.attrs.items as CiteItem[], node.attrs.mode as CiteMode, language);
}

/**
 * The citation that is all of what is copied, where it is one: a citation
 * selected alone, within whatever it stands in.
 */
export function loneCitation(slice: Slice): { items: CiteItem[]; mode: CiteMode } | null {
  let content = slice.content;
  while (content.childCount === 1 && !content.firstChild!.isInline)
    content = content.firstChild!.content;
  const only = content.childCount === 1 ? content.firstChild! : null;
  return only?.type.name === 'citation'
    ? { items: only.attrs.items as CiteItem[], mode: only.attrs.mode as CiteMode }
    : null;
}

/**
 * What is copied is seen with, beside itself: the language of the text, in
 * which its citations are worded; the kinds of paragraph of the writer's
 * own, by what they are based on; the words of what points to a figure,
 * a table or a part, and what a field says or is called, which only the
 * document that is shown knows.
 */
export interface Seen {
  language: string | null | undefined;
  own?: readonly BasedKind[];
  pointed?: (target: string, form: string) => string;
  field?: (field: Node) => string;
}

/** A paragraph as it is seen, or a row of a table, and whether it stands right under the one before it, with no blank line between. */
interface Piece {
  text: string;
  close: boolean;
}

/** The kinds of the screenplay that stand right under those of the kinds named, as the editor sets them. */
const CLOSE_AFTER: Record<string, readonly string[]> = {
  dialogue: ['character', 'parenthetical'],
  parenthetical: ['character', 'dialogue'],
};

/** How far a point is set in for each step deeper than the first. */
const STEP = '    ';

/**
 * Words as they are seen: a citation as it is shown, a formula as it was
 * written, what points elsewhere and a field as they read, a note's words in brackets
 * where it stands. A line break is a new line, or a space where all must
 * stand on one line, as in a note or the cell of a table.
 */
function wordsSeen(fragment: Fragment, seen: Seen, oneLine = false): string {
  let out = '';
  fragment.forEach((child) => {
    if (child.isText) {
      out += child.text ?? '';
      return;
    }
    switch (child.type.name) {
      case 'citation':
        out += citationText(child, seen.language);
        break;
      case 'hard_break':
        out += oneLine ? ' ' : '\n';
        break;
      case 'footnote':
        out += ` [${wordsSeen(child.content, seen, true)}]`;
        break;
      case 'math':
        out += String(child.attrs.tex ?? '');
        break;
      case 'crossref':
        out += seen.pointed?.(String(child.attrs.target), String(child.attrs.form)) ?? '';
        break;
      case 'field':
        out += seen.field?.(child) ?? '';
        break;
      default:
        if (child.content.size) out += wordsSeen(child.content, seen, oneLine);
    }
  });
  return out;
}

/** A row of a table as a line: its cells with a tab between them, the paragraphs of a cell with a space. */
function rowSeen(row: Node, seen: Seen): string {
  const cells: string[] = [];
  row.forEach((cell) => {
    const paragraphs: string[] = [];
    cell.forEach((p) => paragraphs.push(wordsSeen(p.content, seen, true)));
    cells.push(paragraphs.filter(Boolean).join(' '));
  });
  return cells.join('\t');
}

/** Which of the points of a list a kind is, by what it is based on: a bullet, a number or a box to tick. */
function pointOf(kind: string, own: readonly BasedKind[]): 'item' | 'numbered' | 'todo' {
  let at = renamed(kind);
  for (let depth = 0; depth < 8; depth++) {
    if (at === 'item' || at === 'numbered' || at === 'todo') return at;
    const based = own.find((k) => k.id === at)?.basedOn;
    if (!based) break;
    at = renamed(based);
  }
  return 'item';
}

/**
 * Points of a list that stand together, each on a line of its own with its
 * bullet, its number or its box before it, set in by its depth; the lines
 * of a point after its first under its words. Numbers are counted at each
 * depth, from one or from the number given a point by hand, and again
 * after points of another kind.
 */
function pointsSeen(run: Node[], seen: Seen, out: Piece[]) {
  const own = seen.own ?? [];
  const base = Math.min(...run.map((p) => Number(p.attrs.indent) || 0));
  const counts: (number | null)[] = [];
  run.forEach((p, i) => {
    const depth = Math.max(0, (Number(p.attrs.indent) || 0) - base);
    // What was counted deeper ends with the point that is less deep.
    counts.length = Math.min(counts.length, depth + 1);
    const point = pointOf(String(p.attrs.kind), own);
    let sign: string;
    if (point === 'numbered') {
      // A number given by hand stands in the mark of the point's first line.
      const mark = p.firstChild;
      const given = mark?.type.name === 'linemark' ? String(mark.attrs.number ?? '') : '';
      const count = /^\d+$/.test(given) ? Number(given) : (counts[depth] ?? 0) + 1;
      counts[depth] = count;
      sign = `${count}.`;
    } else {
      counts[depth] = null;
      sign = point === 'todo' ? (p.attrs.done ? '☑' : '☐') : '•';
    }
    const lead = `${STEP.repeat(depth)}${sign} `;
    const words = wordsSeen(p.content, seen)
      .split('\n')
      .join(`\n${' '.repeat(lead.length)}`);
    out.push({ text: lead + words, close: i > 0 });
  });
}

/** Blocks as they are seen, each a piece. */
function blocksSeen(fragment: Fragment, seen: Seen, out: Piece[]) {
  const own = seen.own ?? [];
  const listed = (node: Node | undefined) =>
    node?.type.name === 'paragraph' && groupingOf(String(node.attrs.kind), own) === 'list';
  const children: Node[] = [];
  fragment.forEach((child) => children.push(child));
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    const before = children[i - 1];
    if (listed(child)) {
      // The points that stand together, until one begins a new run.
      const run = [child];
      while (listed(children[i + 1]) && !children[i + 1].attrs.new) run.push(children[++i]);
      pointsSeen(run, seen, out);
      continue;
    }
    if (child.type.name === 'paragraph') {
      const kind = renamed(String(child.attrs.kind ?? 'text'));
      const words = wordsSeen(child.content, seen);
      const was = before?.type.name === 'paragraph' ? renamed(String(before.attrs.kind)) : null;
      const close =
        was !== null &&
        ((groupingOf(kind, own) === 'code' && groupingOf(was, own) === 'code') ||
          (CLOSE_AFTER[kind]?.includes(was) ?? false));
      out.push({ text: kind === 'parenthetical' ? `(${words})` : words, close });
      continue;
    }
    // A name, which is a line of its own kind.
    if (child.isTextblock) {
      const words = wordsSeen(child.content, seen);
      if (words) out.push({ text: words, close: false });
      continue;
    }
    switch (child.type.name) {
      case 'table':
        child.forEach((row, _, n) => out.push({ text: rowSeen(row, seen), close: n > 0 }));
        break;
      case 'table_row':
        out.push({ text: rowSeen(child, seen), close: before?.type.name === 'table_row' });
        break;
      case 'equation':
        out.push({ text: String(child.attrs.tex ?? ''), close: false });
        break;
      case 'file':
        out.push({ text: String(child.attrs.name || child.attrs.hash || ''), close: false });
        break;
      case 'pagebreak':
        break;
      default:
        blocksSeen(child.content, seen, out);
    }
  }
}

/**
 * What is copied as plain text, as it is seen: a line break a new line, a
 * blank line between paragraphs and none between the points of a list or
 * the lines of code, no signs for how words look, a citation as it is
 * shown, the points of a list with their bullets, numbers or boxes and set
 * in by their depth, a row of a table a line with tabs between its cells,
 * and a note's words in brackets where it stands.
 */
export function seenText(slice: Slice, seen: Seen): string {
  // What is copied within one paragraph is its words alone.
  if (slice.content.firstChild?.isInline) return wordsSeen(slice.content, seen);
  const pieces: Piece[] = [];
  blocksSeen(slice.content, seen, pieces);
  return pieces.map((p, i) => (i ? (p.close ? '\n' : '\n\n') : '') + p.text).join('');
}

/** Whether an element of the HTML copied is a paragraph of a kind grouped so. */
function groupedAs(
  el: ChildNode | null,
  grouping: string,
  own: readonly BasedKind[],
): el is HTMLElement {
  return (
    el instanceof HTMLElement &&
    el.tagName === 'P' &&
    groupingOf(el.getAttribute('data-kind') || 'text', own) === grouping
  );
}

/**
 * The paragraphs of the HTML copied as other programs read a text: points
 * of a list that stand together as nested lists of `ul` or `ol`, each point
 * holding its paragraph, and quoted paragraphs that stand together as a
 * block quotation. The paragraphs keep all that is said of them, so that
 * Glaukopis reads them back as they were: it reads the paragraphs and
 * passes over what holds them.
 */
function grouped(holder: globalThis.Node, own: readonly BasedKind[]) {
  const doc = holder.ownerDocument ?? document;
  let at: ChildNode | null = holder.firstChild;
  while (at) {
    if (groupedAs(at, 'list', own)) {
      const run: HTMLElement[] = [at];
      let next = at.nextSibling;
      while (groupedAs(next, 'list', own) && !next.hasAttribute('data-new')) {
        run.push(next);
        next = next.nextSibling;
      }
      // What follows the run is where the lists go: the points are moved into them.
      holder.insertBefore(listOf(run, doc, own), next);
      at = next;
      continue;
    }
    if (groupedAs(at, 'quote', own)) {
      const quote = doc.createElement('blockquote');
      holder.insertBefore(quote, at);
      let next: ChildNode | null = at;
      do {
        const p: HTMLElement = next as HTMLElement;
        next = p.nextSibling;
        quote.appendChild(p);
      } while (groupedAs(next, 'quote', own) && !next.hasAttribute('data-new'));
      at = quote.nextSibling;
      continue;
    }
    at = at.nextSibling;
  }
}

/**
 * Points of a list as nested lists, as `figures/html.ts` makes them:
 * a point deeper than the one before it begins a list within that point,
 * and a run of points of another kind at one depth is a list of its own. A
 * point given a number keeps it.
 */
function listOf(run: HTMLElement[], doc: Document, own: readonly BasedKind[]): DocumentFragment {
  const indent = (p: HTMLElement) => Number(p.getAttribute('data-indent')) || 0;
  const tag = (p: HTMLElement) =>
    pointOf(p.getAttribute('data-kind') || 'item', own) === 'numbered' ? 'ol' : 'ul';
  let at = 0;
  const level = (depth: number, into: globalThis.Node) => {
    while (at < run.length && indent(run[at]) >= depth) {
      const list = into.appendChild(doc.createElement(tag(run[at])));
      while (at < run.length && indent(run[at]) >= depth) {
        const p = run[at];
        if (tag(p) !== list.nodeName.toLowerCase() && indent(p) === depth) break;
        at++;
        const li = list.appendChild(doc.createElement('li'));
        const mark = p.firstElementChild;
        const given = mark?.matches('span.linemark')
          ? (mark.getAttribute('data-number') ?? '')
          : '';
        if (list.nodeName === 'OL' && /^\d+$/.test(given)) li.setAttribute('value', given);
        li.appendChild(p);
        // What is deeper stands within this point.
        if (at < run.length && indent(run[at]) > depth) level(depth + 1, li);
      }
    }
  };
  const out = doc.createDocumentFragment();
  level(Math.min(...run.map(indent)), out);
  return out;
}

/**
 * The HTML of what is copied, for other programs and for Glaukopis: as the
 * schema writes it, with the points of a list in lists and quotations in
 * block quotations (`grouped`), and a citation and a field with their words inside their
 * span, so that what is pasted elsewhere reads as the text does; pasted
 * back here, all is read by what is said of each paragraph and citation as
 * before.
 */
export function copiedHtml(
  schema: Schema,
  language: () => string | null | undefined,
  own: () => readonly BasedKind[] = () => [],
  field: Seen['field'] = () => '',
): DOMSerializer {
  const base = DOMSerializer.fromSchema(schema);
  const nodes = { ...base.nodes };
  const citation = schema.nodes.citation;
  if (citation) {
    nodes.citation = (node) => [
      'span',
      {
        'data-citation': JSON.stringify(node.attrs.items),
        'data-mode': node.attrs.mode,
        class: 'citation',
      },
      citationText(node, language()),
    ];
    const plain = nodes.field;
    nodes.field = (node) => [...(plain(node) as [string, object]), field(node)] as DOMOutputSpec;
  }
  // What has no letter is nothing to the web view, which puts no HTML on the clipboard where all of it is so: an image
  // that was copied or cut by itself was then gone. A space in it is read back as nothing.
  const { figure } = nodes;
  if (figure) nodes.figure = (node) => [...(figure(node) as [string, object]), '\u00a0'];
  return new (class extends DOMSerializer {
    // The content of every node is written through here too: the lists of a cell are made in it.
    override serializeFragment(
      fragment: Fragment,
      options?: { document?: Document },
      target?: HTMLElement | DocumentFragment,
    ): HTMLElement | DocumentFragment {
      const out = super.serializeFragment(fragment, options, target);
      grouped(out, own());
      return out;
    }
  })(nodes, base.marks);
}

/**
 * What is copied, from the text or from the pages: its words as they are
 * seen, for other programs, and its HTML, for them and for Glaukopis,
 * which reads back from it all that there was. The HTML says, as an
 * editor's own copy does, how far the slice is open at its ends, which also
 * tells a text it is pasted into that it comes from Glaukopis. `own` are
 * the kinds of paragraph of the writer's own.
 */
export function copiedOf(
  slice: Slice,
  language: string | null | undefined,
  own: readonly BasedKind[] = [],
  pointed?: Seen['pointed'],
  field?: Seen['field'],
): { text: string; html: string } {
  const holder = document.createElement('div');
  const schema = slice.content.firstChild?.type.schema;
  if (schema)
    holder.appendChild(
      copiedHtml(
        schema,
        () => language,
        () => own,
        field,
      ).serializeFragment(slice.content),
    );
  const first = holder.firstElementChild;
  if (first) first.setAttribute('data-pm-slice', `${slice.openStart} ${slice.openEnd} []`);
  return { text: seenText(slice, { language, own, pointed, field }), html: holder.innerHTML };
}
