/**
 * What goes through the clipboard. Text is copied as it is seen (`seenText`):
 * other programs that take plain text get the words, the points of a list
 * with their bullets and numbers, a table in rows, and no signs. The HTML
 * copied beside it has lists as lists and quotations as block quotations
 * for other programs, and says all of each paragraph, so that a paste into
 * Glaukopis is what was copied: its kinds, indents, numbering, citations
 * and notes. Text pasted as text is what is written there, and no sign in
 * it is read. It keeps every line break: a lone one is a break in the
 * paragraph, a blank line parts paragraphs, and each further blank line is
 * an empty paragraph. Only lines that begin with a hyphen or with a number
 * are a list, where they can be nothing else (`listEnd`). In a kind that is kept as written, as code,
 * it stays as it is written, the empty lines too, in the paragraph that it is pasted into, and what
 * another program says there of how it looks is not read. Where only inline text can
 * stand, as in a note, every line break is a break, and so is the end of a paragraph; and the
 * words of a note that is pasted into a note stand in brackets.
 * In a name, which is one line, both are a space, and nothing comes there of a note or of a number at a place.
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
import {
  isAsWritten,
  kindHere,
  ordinaryIn,
  ordinaryKind,
  POINT_KINDS,
  pointOf,
  type BasedKind,
  type PointSort,
} from '$lib/project/model/families';
import { isQuotation } from '$lib/project/model/for-others';
import type { DesignShown } from '$lib/api/design';
import type { CiteItem, CiteMode } from '$lib/api/text';
import { pointingOf, titleSchema, type Pointing } from '$lib/project/model/schema';
import { inBrackets } from './base/commands';
import { signsIn } from './base/kinds';
import { citationLabel } from './base/references.svelte';
import { kindOfNode } from './base/shape';
import { showToOthers, type NotesHeld, type Shown } from './copied-looks';

const isBlank = (line: string | undefined) => !line?.trim();

/** A line that begins a point of a list: how far it is set in, its hyphen or its number, and its words. */
const POINT = /^([ \t]*)(?:-|(\d+)[.)])[ \t]+(.*)$/;

/** How far a line is set in, where a tab is as wide as a step of what is copied here. */
const setIn = (line: string) => /^[ \t]*/.exec(line)![0].replaceAll('\t', STEP).length;

/** What a line says as the beginning of a point; nothing where it can be none. */
function pointAt(line: string): { at: number; number: number | null; words: string } | null {
  const point = POINT.exec(line);
  return point && { at: setIn(line), number: point[2] ? Number(point[2]) : null, words: point[3] };
}

/** Whether what is pasted has words right before and right after it, in the paragraph that it is pasted into. */
interface Among {
  before: boolean;
  after: boolean;
}

const BY_ITSELF: Among = { before: false, after: false };

/**
 * Where the list ends that begins at a line of plain text; that line where
 * none does. A line of plain text can begin with a number and a full stop or
 * with a hyphen and be no point, *17. mai 1814*, as where a PDF has broken its
 * lines: so the points of a list are two at the least, one after the other,
 * and their numbers count on. A lone point with a hyphen is one where nothing
 * stands right over or under it, the words that it is pasted among neither,
 * and where it stands `within` another point.
 */
function listEnd(lines: readonly string[], from: number, among: Among, within = false): number {
  const first = pointAt(lines[from]);
  if (!first) return from;
  let { number } = first;
  let points = 1;
  let end = from + 1;
  while (end < lines.length) {
    // One blank line can stand within a list.
    const at = isBlank(lines[end]) ? end + 1 : end;
    const line = lines[at];
    if (isBlank(line)) break;
    const point = pointAt(line);
    if (point?.at === first.at) {
      const follows =
        point.number === null || number === null
          ? point.number === number
          : point.number === number + 1 || (point.number === 1 && number === 1);
      if (!follows) break;
      number = point.number;
      points++;
    } else if (setIn(line) <= first.at) break;
    end = at + 1;
  }
  const isFree =
    (from ? isBlank(lines[from - 1]) : !among.before) &&
    (end < lines.length ? isBlank(lines[end]) : !among.after);
  const alone = number === null && (within || isFree);
  return points > 1 || alone ? end : from;
}

/** A paragraph of pasted text: text as it was written, or a point of a list with the number that it had. */
interface PastedParagraph {
  /** Which point it is; nothing of text. */
  point: PointSort | null;
  indent: number;
  number: number | null;
  lines: string[];
}

/**
 * Adds the points of the list that stands from one line to another, set in by
 * how deep they stand. A line under a point that is set in further goes on in
 * the point; after a blank line, or after a list within the point, it is a
 * paragraph under it.
 */
function addPoints(
  lines: readonly string[],
  from: number,
  to: number,
  depth: number,
  out: PastedParagraph[],
) {
  const { at } = pointAt(lines[from])!;
  /** The paragraph that the next line goes on in. */
  let goesOn: PastedParagraph | null = null;
  const add = (paragraph: PastedParagraph) => {
    out.push(paragraph);
    goesOn = paragraph;
  };
  for (let i = from; i < to;) {
    const point = pointAt(lines[i]);
    const inner = point && point.at > at ? listEnd(lines, i, BY_ITSELF, true) : i;
    if (inner > i) {
      addPoints(lines, i, inner, depth + 1, out);
      goesOn = null;
      i = inner;
      continue;
    }
    if (point?.at === at) {
      const { number, words } = point;
      const sort = number === null ? 'sign' : 'number';
      add({ point: sort, indent: depth, number, lines: [words.trimEnd()] });
    } else if (isBlank(lines[i])) goesOn = null;
    else {
      if (!goesOn) add({ point: null, indent: depth + 1, number: null, lines: [] });
      goesOn!.lines.push(lines[i].trim());
    }
    i++;
  }
}

/** Pasted text as its paragraphs: those that blank lines part, each further blank line an empty one, and the points of lists. */
function pastedParagraphs(text: string, among: Among): PastedParagraph[] {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n+$/, '').split('\n');
  const out: PastedParagraph[] = [];
  let goesOn: PastedParagraph | null = null;
  let blanks = 0;
  for (let i = 0; i < lines.length;) {
    const end = listEnd(lines, i, among);
    if (end > i) {
      addPoints(lines, i, end, 0, out);
      goesOn = null;
      blanks = 0;
      i = end;
      continue;
    }
    const line = lines[i++];
    if (isBlank(line) && !blanks++) goesOn = null;
    else if (isBlank(line)) out.push({ point: null, indent: 0, number: null, lines: [] });
    else {
      blanks = 0;
      if (!goesOn) out.push((goesOn = { point: null, indent: 0, number: null, lines: [] }));
      goesOn.lines.push(line);
    }
  }
  return out;
}

/** Whether pasted text has a list in it, where it is pasted into a paragraph with nothing in it. */
export function hasList(text: string): boolean {
  return pastedParagraphs(text, BY_ITSELF).some((p) => p.point !== null);
}

/** Lines of text as a paragraph holds them, with a break between them. */
const brokenLines = (
  lines: readonly string[],
  schema: Schema,
  marks: ReturnType<ResolvedPos['marks']>,
): Node[] =>
  lines.flatMap((line, i) => [
    ...(i ? [schema.nodes.hard_break.create()] : []),
    ...(line ? [schema.text(line, marks)] : []),
  ]);

/**
 * The paragraphs of pasted text as an editor holds them. A point has the
 * number that it had: it is given it by hand where the count comes to another.
 */
function paragraphNodes(
  paragraphs: readonly PastedParagraph[],
  schema: Schema,
  marks: ReturnType<ResolvedPos['marks']>,
  own: readonly BasedKind[],
): Node[] {
  /** How far each depth is counted, as `project/model/points.ts` counts them. */
  let counts: number[] = [];
  return paragraphs.map(({ point, indent, number, lines }) => {
    const words = brokenLines(lines, schema, marks);
    if (!point) counts = [];
    else {
      counts.length = Math.min(counts.length, indent + 1);
      const counted = (counts[indent] ?? 0) + 1;
      counts[indent] = number ?? 0;
      if (number !== null && number !== counted)
        words.unshift(schema.nodes.linemark.create({ number: String(number) }));
    }
    const kind = point ? POINT_KINDS[point] : ordinaryIn(own);
    return schema.nodes.paragraph.create({ kind, indent: Math.min(8, indent) }, words);
  });
}

/** Whether a place is in a paragraph of a kind that is kept as written, as code is. */
export const isKeptAt = ({ parent }: ResolvedPos, own: readonly BasedKind[]): boolean =>
  parent.type.name === 'paragraph' && isAsWritten(kindOfNode(parent), own);

/** Text pasted as text, as an editor takes it: line by line, with its lists as lists; but as it is written in what is kept so, in the paragraph that it is pasted into. */
export function pastedTextSlice(
  text: string,
  $context: ResolvedPos,
  schema: Schema,
  own: readonly BasedKind[] = [],
): Slice {
  if (isKeptAt($context, own)) {
    const written = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n');
    return new Slice(Fragment.from(brokenLines(written, schema, $context.marks())), 0, 0);
  }
  const inline = $context.depth === 0 && $context.parent.inlineContent;
  const { parent, parentOffset } = $context;
  const among = parent.isTextblock
    ? { before: parentOffset > 0, after: parentOffset < parent.content.size }
    : BY_ITSELF;
  const paragraphs = !inline && schema.nodes.paragraph ? pastedParagraphs(text, among) : [];
  if (paragraphs.some(({ point }) => point)) {
    const nodes = paragraphNodes(paragraphs, schema, $context.marks(), own);
    const open = Slice.maxOpen(Fragment.from(nodes));
    // Into an empty paragraph, the first paragraph pasted comes whole, of its own kind. So does a point among
    // words: as a part of their paragraph it would lose its hyphen or its number.
    const isWhole = parent.isTextblock && (!parent.content.size || !!paragraphs[0].point);
    return isWhole ? new Slice(open.content, 0, open.openEnd) : open;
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
    const runs = given.split(/(\n{2,})/);
    const paragraph = () => {
      const p = dom.appendChild(document.createElement('p'));
      p.setAttribute('data-kind', ordinaryIn(own));
      return p;
    };
    for (let i = 0; i < runs.length; i++) {
      if (i % 2) {
        for (let n = 2; n < runs[i].length; n++) paragraph();
        continue;
      }
      lines(paragraph(), runs[i]);
    }
  }
  return DOMParser.fromSchema(schema).parseSlice(dom, {
    preserveWhitespace: true,
    context: $context,
  });
}

/** The paragraphs in what is pasted, those in a table too. Of what has no paragraphs there are none. */
function paragraphsIn({ content }: Slice): Node[] {
  const out: Node[] = [];
  content.descendants((node) => {
    if (node.isTextblock) out.push(node);
    return !node.isTextblock;
  });
  return out;
}

/** The same with a space for each tab, which a name has none of. */
function withoutTabs(fragment: Fragment): Fragment {
  const nodes = fragment.content.map((node) =>
    node.isText
      ? node.type.schema.text(node.text!.replaceAll('\t', ' '), node.marks)
      : node.copy(withoutTabs(node.content)),
  );
  return Fragment.from(nodes);
}

/** Reads what is pasted into a name as HTML: without what is no word of a text, as the sign of a note with the words of that, and a number at a place. */
export const readsInName = new DOMParser(titleSchema, [
  { tag: 'span[data-footnote], span.place-number', ignore: true },
  ...DOMParser.fromSchema(titleSchema).rules,
]);

/** What is pasted into a name, which is one line: the paragraphs after each other, with a space where one ended. */
export function pastedInName(pasted: Slice): Slice {
  const slice = new Slice(withoutTabs(pasted.content), pasted.openStart, pasted.openEnd);
  const [first, ...rest] = paragraphsIn(slice).filter((line) => line.content.size);
  if (!first || slice.content.childCount < 2) return slice;
  const words = [...first.children];
  for (const line of rest) {
    const isParted = /\s$/.test(words.at(-1)?.text ?? '') || /^\s/.test(line.textContent);
    words.push(...(isParted ? [] : [line.type.schema.text(' ')]), ...line.children);
  }
  return new Slice(Fragment.from(first.copy(Fragment.from(words))), 1, 1);
}

/** The same as a note can have it: without the numbers at places, since nothing in a note is counted, and with the words of a note in it in brackets. */
function withinNote({ content }: Fragment): Fragment {
  const nodes = content.flatMap((node) => {
    if (node.type.name === 'place') return [];
    const within = node.isLeaf ? node : node.copy(withinNote(node.content));
    return node.type.name === 'footnote' ? inBrackets(within) : within;
  });
  return Fragment.from(nodes);
}

/** What is pasted into a note, which has no paragraphs: a break stands where one ended. */
export function pastedInNote(pasted: Slice): Slice {
  const slice = new Slice(withinNote(pasted.content), pasted.openStart, pasted.openEnd);
  const lines = paragraphsIn(slice);
  while (lines.length && !lines[0].content.size) lines.shift();
  while (lines.length && !lines.at(-1)!.content.size) lines.pop();
  if (lines.length < 2) return slice;
  const { hard_break } = lines[0].type.schema.nodes;
  const words = lines.flatMap((line, i) =>
    i ? [hard_break.create(), ...line.children] : line.children,
  );
  return new Slice(Fragment.from(words), 0, 0);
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
 * which its citations are worded; the kinds of its document, by what
 * is said of them there; the words of what points to a figure,
 * a table or a part, and what a field says or is called and the number at a place, which only the
 * document that is shown knows.
 */
export interface Seen {
  language: string | null | undefined;
  own?: readonly BasedKind[];
  pointed?: (target: string, by: Pointing) => string;
  field?: (field: Node) => string;
  /** What the text shows of the design of its document: how its kinds look, and its tables. */
  design?: DesignShown;
  /** An image as another program can take it. */
  image?: Shown['image'];
  /** The paragraphs that are names of elements, and how deep each stands. */
  headings?: ReadonlyMap<Node, number>;
  /** The notes of a copy that is made a part at a time (`copiedInParts`). */
  notes?: NotesHeld;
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

/** How a cross-reference in a text points. */
const pointingIn = ({ attrs }: Node): Pointing => pointingOf(attrs.form, attrs.numbering);

/**
 * Words as they are seen: a citation as it is shown, a formula as it was
 * written, what points elsewhere and a field as they read, a note's words in brackets
 * where it stands. A line break is a new line, or a space where all must
 * stand on one line, as in a note or the cell of a table. What stands about the words
 * of a kind stands about each stretch of them.
 */
function wordsSeen(fragment: Fragment, seen: Seen, oneLine = false): string {
  let out = '';
  let after = '';
  let kind = '';
  fragment.forEach((child) => {
    const now = String(child.marks.find(({ type }) => type.name === 'kind')?.attrs.name ?? '');
    if (now !== kind) {
      const signs = signsIn(seen.design?.kinds[now], seen.language);
      out += after + signs[0];
      after = signs[1];
      kind = now;
    }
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
        out += seen.pointed?.(String(child.attrs.target), pointingIn(child)) ?? '';
        break;
      case 'field':
        out += seen.field?.(child) ?? '';
        break;
      default:
        if (child.content.size) out += wordsSeen(child.content, seen, oneLine);
    }
  });
  return out + after;
}

/** The words of a paragraph as they are seen, with what stands about them by its kind where it has any. */
function paragraphSeen(paragraph: Node, seen: Seen, oneLine = false): string {
  const words = wordsSeen(paragraph.content, seen, oneLine);
  const kind = kindHere(kindOfNode(paragraph), seen.own);
  const [before, after] = signsIn(seen.design?.kinds[kind], seen.language);
  return words.trim() ? before + words + after : words;
}

/** A row of a table as a line: its cells with a tab between them, the paragraphs of a cell with a space. */
function rowSeen(row: Node, seen: Seen): string {
  const cells: string[] = [];
  row.forEach((cell) => {
    const paragraphs: string[] = [];
    cell.forEach((p) => paragraphs.push(paragraphSeen(p, seen, true)));
    cells.push(paragraphs.filter(Boolean).join(' '));
  });
  return cells.join('\t');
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
    const point = pointOf(kindOfNode(p), own);
    let sign: string;
    if (point === 'number') {
      // A number given by hand stands in the mark of the point's first line.
      const mark = p.firstChild;
      const given = mark?.type.name === 'linemark' ? String(mark.attrs.number ?? '') : '';
      const count = /^\d+$/.test(given) ? Number(given) : (counts[depth] ?? 0) + 1;
      counts[depth] = count;
      sign = `${count}.`;
    } else {
      counts[depth] = null;
      sign = point === 'tick' ? (p.attrs.done ? '☑' : '☐') : '•';
    }
    const lead = `${STEP.repeat(depth)}${sign} `;
    const words = paragraphSeen(p, seen)
      .split('\n')
      .join(`\n${' '.repeat(lead.length)}`);
    out.push({ text: lead + words, close: i > 0 });
  });
}

/** Blocks as they are seen, each a piece. */
function blocksSeen(fragment: Fragment, seen: Seen, out: Piece[]) {
  const own = seen.own ?? [];
  const listed = (node: Node | undefined) =>
    node?.type.name === 'paragraph' && pointOf(kindOfNode(node), own) !== null;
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
      const kind = kindOfNode(child);
      const was = before?.type.name === 'paragraph' ? kindOfNode(before) : null;
      const close =
        was !== null &&
        ((isAsWritten(kind, own) && isAsWritten(was, own)) ||
          (CLOSE_AFTER[kind]?.includes(was) ?? false));
      out.push({ text: paragraphSeen(child, seen), close });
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

/** Whether an element of the HTML copied is a paragraph, and one whose kind is so. */
function paragraphOf(el: ChildNode | null, is: (kind: string) => boolean): el is HTMLElement {
  return (
    el instanceof HTMLElement &&
    el.tagName === 'P' &&
    is(el.getAttribute('data-kind') || ordinaryKind())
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
  const isPoint = (kind: string) => !!pointOf(kind, own);
  const isQuoted = (kind: string) => isQuotation(kind, own);
  let at: ChildNode | null = holder.firstChild;
  while (at) {
    if (paragraphOf(at, isPoint)) {
      const run: HTMLElement[] = [at];
      let next = at.nextSibling;
      while (paragraphOf(next, isPoint) && !next.hasAttribute('data-new')) {
        run.push(next);
        next = next.nextSibling;
      }
      // What follows the run is where the lists go: the points are moved into them.
      holder.insertBefore(listOf(run, doc, own), next);
      at = next;
      continue;
    }
    if (paragraphOf(at, isQuoted)) {
      const quote = doc.createElement('blockquote');
      holder.insertBefore(quote, at);
      let next: ChildNode | null = at;
      do {
        const p: HTMLElement = next as HTMLElement;
        next = p.nextSibling;
        quote.appendChild(p);
      } while (paragraphOf(next, isQuoted) && !next.hasAttribute('data-new'));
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
    pointOf(p.getAttribute('data-kind') ?? '', own) === 'number' ? 'ol' : 'ul';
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
 * block quotations (`grouped`), a citation, a field and what points elsewhere with
 * their words inside their span, and all with the look that it has where it is written
 * (`copied-looks.ts`), so that what is pasted elsewhere reads as the text does; pasted
 * back here, all is read by what is said of each paragraph and citation as
 * before. `seen` is asked anew at each copy, and once for all of it: what it
 * says may be gathered from the whole text.
 */
export function copiedHtml(schema: Schema, seen: () => Seen): DOMSerializer {
  const base = DOMSerializer.fromSchema(schema);
  const nodes = { ...base.nodes };
  const { citation, field, crossref, place, figure, paragraph } = nodes;
  /** What the copy that is being written is seen with. */
  let copying: Seen | null = null;
  const now = () => copying ?? seen();
  /** What is written of a node, with its words in it. */
  const saying = (written: DOMOutputSpec, words: string) =>
    [...(written as [string, object]), words] as DOMOutputSpec;
  if (citation)
    nodes.citation = (node) => saying(citation(node), citationText(node, now().language));
  if (field) nodes.field = (node) => saying(field(node), now().field?.(node) ?? '');
  if (crossref)
    nodes.crossref = (node) => {
      const says = now().pointed?.(String(node.attrs.target), pointingIn(node));
      return saying(crossref(node), says ?? '');
    };
  if (place) nodes.place = (node) => saying(place(node), now().field?.(node) ?? '');
  // What has no letter is nothing to the web view, which puts no HTML on the clipboard where all of it is so: an image
  // that was copied or cut by itself was then gone. A space in it is read back as nothing.
  if (figure) nodes.figure = (node) => saying(figure(node), '\u00a0');
  // The name of an element that is copied with its text is a heading there, and a paragraph where it is pasted here.
  if (paragraph)
    nodes.paragraph = (node) => {
      const level = now().headings?.get(node);
      return level ? [`h${Math.min(6, level)}`, 0] : paragraph(node);
    };
  return new (class extends DOMSerializer {
    // The content of every node is written through here too: the lists of a cell are made in it.
    override serializeFragment(
      fragment: Fragment,
      options?: { document?: Document },
      target?: HTMLElement | DocumentFragment,
    ): HTMLElement | DocumentFragment {
      const outer = copying;
      const all = (copying ??= seen());
      try {
        const out = super.serializeFragment(fragment, options, target);
        const { language, own = [], design, image, notes } = all;
        grouped(out, own);
        if (!target) showToOthers(out, { language, own, design, image, notes });
        return out;
      } finally {
        copying = outer;
      }
    }
  })(nodes, base.marks);
}

/**
 * What is copied, from the text or from the pages: its words as they are
 * seen, for other programs, and its HTML, for them and for Glaukopis,
 * which reads back from it all that there was. The HTML says, as an
 * editor's own copy does, how far the slice is open at its ends, which also
 * tells a text it is pasted into that it comes from Glaukopis.
 */
export function copiedOf(slice: Slice, seen: Seen): { text: string; html: string } {
  const holder = writtenOf(slice, seen);
  opens(holder, slice);
  return { text: seenText(slice, seen), html: holder.innerHTML };
}

/** A slice as elements of HTML. */
function writtenOf({ content }: Slice, seen: Seen): HTMLElement {
  const holder = document.createElement('div');
  const schema = content.firstChild?.type.schema;
  if (schema) holder.append(copiedHtml(schema, () => seen).serializeFragment(content));
  return holder;
}

/** Says at the first of them how far a slice is open at its ends. */
function opens({ firstElementChild }: HTMLElement, { openStart, openEnd }: Slice) {
  firstElementChild?.setAttribute('data-pm-slice', `${openStart} ${openEnd} []`);
}

/**
 * The same of what is too much to be made at once: whole paragraphs, a part of them at a time, in the order they stand
 * (`add`), and what has come of all (`whole`). What stands together, as the points of a list, is to be in one part; a part
 * from another document than the rest is seen with the kinds of that (`own`).
 */
export function copiedInParts(seen: Seen) {
  const notes: NotesHeld = { count: 0, words: [] };
  const [html, text]: [string[], string[]] = [[], []];
  return {
    add(paragraphs: readonly Node[], own = seen.own) {
      const part = new Slice(Fragment.from([...paragraphs]), 0, 0);
      const holder = writtenOf(part, { ...seen, own, notes });
      if (!html.length) opens(holder, part);
      html.push(holder.innerHTML);
      text.push(seenText(part, { ...seen, own }));
    },
    whole: () => ({
      text: text.filter(Boolean).join('\n\n'),
      html: [...html, ...notes.words.map((note) => note.outerHTML)].join(''),
    }),
  };
}
