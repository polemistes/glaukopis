/**
 * Replacing what was found, where the project keeps the text: in
 * elements with an editor and without one alike. An editor that is bound to
 * the text takes the change up as it takes up what others write.
 *
 * In the project a run of text with its marks is one piece of a `Y.XmlText`,
 * so a match within the text of a paragraph is a delete and an insert there,
 * and what is put in has the marks of the first letter of what it replaces.
 * What spans a line that was broken within a paragraph is more than one
 * piece: the paragraph is then written anew by the means the editors write
 * with. Only text is replaced: what stands outside it is not searched when
 * text is to be replaced, and what the search reads past, as a reference
 * mark among the words, stands there still when they have been replaced
 * (`putIn`).
 *
 * What makes or takes away a break changes more than one
 * paragraph: a paragraph break put in splits the paragraph, and what ran
 * across one joins two. The text is then written anew as a whole, by the
 * same means, which leave what is the same as it was.
 */

import { Fragment, Slice, type Node } from 'prosemirror-model';
import { ReplaceStep, Transform } from 'prosemirror-transform';
import { updateYFragment } from 'y-prosemirror';
import * as Y from 'yjs';
import type { NumberingsTurned } from '$lib/api/numberings';
import { numberingsParted } from '$lib/editor/base/numberings-parted';
import { bodySchema } from '$lib/project/model/schema';
import { nodeOf } from './nodes';
import type { Project } from '$lib/project/model/project.svelte';
import {
  NO_TEXT,
  PARAGRAPH,
  PassageMaker,
  pieceAt,
  signOf,
  type Labels,
  type Passage,
} from './passages';
import { positionOf, readBodyDoc, readLine } from './prosemirror';

/** Where a piece of a passage is kept in the project. */
export interface Kept {
  /** Of text: the text it is part of, where in it it begins, and its marks. */
  text?: Y.XmlText;
  index?: number;
  attributes?: Record<string, unknown>;
  /** Of what is no text: the element it is. */
  element?: Y.XmlElement;
}

export interface ReadY {
  passages: Passage[];
  refs: Kept[][];
  /** What holds each passage: a paragraph, a note; the name. */
  holders: (Y.XmlElement | Y.XmlFragment | null)[];
}

const str = (value: unknown): string => (typeof value === 'string' ? value : '');

class Reader {
  readonly maker: PassageMaker<Kept>;
  readonly holders: ReadY['holders'] = [];

  constructor(labels: Labels | null) {
    this.maker = new PassageMaker<Kept>(labels);
  }

  get read(): ReadY {
    return { passages: this.maker.passages, refs: this.maker.refs, holders: this.holders };
  }

  line(holder: Y.XmlElement | Y.XmlFragment, kind: 'line' | 'note', within?: Passage['within']) {
    const { maker } = this;
    const passage = maker.begin(kind, within);
    this.holders[passage.index] = holder;
    const notes: { holder: Y.XmlElement; at: number }[] = [];
    const visit = (parent: Y.XmlElement | Y.XmlFragment) => {
      for (const child of parent.toArray()) {
        if (child instanceof Y.XmlText) {
          let index = 0;
          for (const op of child.toDelta() as {
            insert: unknown;
            attributes?: Record<string, unknown>;
          }[]) {
            if (typeof op.insert !== 'string') {
              index += 1;
              continue;
            }
            maker.put(passage, 'text', op.insert, {
              text: child,
              index,
              attributes: op.attributes ?? {},
            });
            index += op.insert.length;
          }
        } else if (child instanceof Y.XmlElement) {
          const at: Kept = { element: child };
          if (kind === 'note' && child.nodeName === 'footnote') {
            if (child.length) maker.within(passage, at, () => visit(child));
            continue;
          }
          const sign = maker.sign(
            passage,
            child.nodeName,
            (key) => child.getAttribute(key) as unknown,
            at,
          );
          if (sign?.kind === 'note') notes.push({ holder: child, at: passage.text.length - 1 });
          // Something a later version added: its text is read where it stands.
          else if (sign === undefined) visit(child);
        }
      }
    };
    visit(holder);
    for (const n of notes) this.line(n.holder, 'note', { passage: passage.index, at: n.at });
  }

  blocks(parent: Y.XmlElement | Y.XmlFragment) {
    for (const child of parent.toArray()) {
      if (!(child instanceof Y.XmlElement)) continue;
      switch (child.nodeName) {
        case 'parallel_side':
          this.maker.part();
          this.blocks(child);
          this.maker.part();
          break;
        case 'row':
        case 'parallel':
          this.blocks(child);
          break;
        case 'passage':
          // As texts were once written: the paragraphs it holds, or, of the oldest shape, a paragraph.
          if (child.toArray().some((c) => c instanceof Y.XmlElement && c.nodeName === 'paragraph'))
            this.blocks(child);
          else this.line(child, 'line');
          break;
        case 'equation': {
          const tex = str(child.getAttribute('tex') as unknown).trim();
          if (tex) this.holders[this.maker.equation(tex, { element: child }).index] = child;
          break;
        }
        case 'tabular':
          this.table(child);
          break;
        case 'figure':
        case 'pagebreak':
          this.maker.part();
          break;
        default:
          this.line(child, 'line');
      }
    }
  }

  table(tabular: Y.XmlElement) {
    const within = (parent: Y.XmlElement) =>
      parent.toArray().filter((c): c is Y.XmlElement => c instanceof Y.XmlElement);
    this.maker.inCells++;
    for (const table of within(tabular))
      for (const row of within(table)) for (const cell of within(row)) this.blocks(cell);
    this.maker.inCells--;
  }
}

/** The passages of the text of an element as the project keeps it. */
export function readBodyY(fragment: Y.XmlFragment, labels: Labels | null = null): ReadY {
  const reader = new Reader(labels);
  reader.blocks(fragment);
  return reader.read;
}

/** The passage of the name of an element as the project keeps it. */
export function readTitleY(fragment: Y.XmlFragment): ReadY {
  const reader = new Reader(null);
  reader.line(fragment, 'line');
  return reader.read;
}

/** Something to be replaced, as it was found. */
export interface Replacing {
  element: string;
  part: 'title' | 'body';
  passage: number;
  start: number;
  /** Where it ends: in `passage`, or in `last`. */
  end: number;
  /** The passage it ends in, where it runs across paragraphs. */
  last?: number;
  /** The text that was found, which must still stand there. */
  found: string;
  /** What is put in its place: `\n` in it is a break within the paragraph, U+2029 a paragraph break. */
  text: string;
}

/** Whether a change makes or takes away a break, and so changes more than the text of a line. */
function breaking(change: Replacing): boolean {
  return change.last !== undefined || /[\n\u2029]/.test(change.text);
}

/**
 * Writes the changes of one passage by writing what holds it anew, as an
 * editor would: for what spans more than one piece of text.
 */
function rewrite(
  project: Project,
  holder: Y.XmlElement,
  kind: 'line' | 'note',
  list: Replacing[],
  read: ReadY,
  passage: number,
): number {
  let node: Node;
  try {
    node = nodeOf(holder);
  } catch {
    return 0;
  }
  const doc = readLine(node, kind);
  if (doc.passages[0]?.text !== read.passages[passage].text) return 0;
  const tr = new Transform(node);
  let done = 0;
  for (const change of list) {
    const from = positionOf(doc, 0, change.start);
    const to = positionOf(doc, 0, change.end, true);
    try {
      tr.step(putIn(tr.doc, from, to, change.text));
      done++;
    } catch {
      // Not a place where text can stand: it is left as it is.
    }
  }
  if (done)
    updateYFragment(project.doc, holder, tr.doc, { mapping: new Map(), isOMark: new Map() });
  return done;
}

/** The text from one place of the passages to another, with a paragraph separator where one broke. */
function stretch(passages: Passage[], change: Replacing): string {
  const first = passages[change.passage];
  const last = change.last ?? change.passage;
  if (!first) return '';
  if (last === change.passage) return first.text.slice(change.start, change.end);
  let out = first.text.slice(change.start);
  for (let i = change.passage + 1; i <= last; i++) {
    const p = passages[i];
    if (!p) return '';
    // A note stands within its line, and is no paragraph between.
    if (p.kind === 'note') continue;
    out += PARAGRAPH + (i === last ? p.text.slice(0, change.end) : p.text);
  }
  return out;
}

/** What was found in a document: its text, as a search reads it, and what stands in it that is no text. */
interface FoundIn {
  text: string;
  /** What the search reads past, and how far into the text each stands. */
  among: { node: Node; at: number }[];
  /** The paragraphs it runs across. */
  paragraphs: Node[];
}

/** Reads what stands from one place of a document to another. Nothing, where something would be lost by replacing it. */
function foundIn(doc: Node, from: number, to: number): FoundIn | null {
  const out: FoundIn = { text: '', among: [], paragraphs: [] };
  let whole = true;
  doc.nodesBetween(from, to, (node, pos) => {
    if (node.isText) {
      out.text += node.text!.slice(Math.max(0, from - pos), to - pos);
    } else if (node.isInline) {
      // The note that the words are in.
      if (pos < from) return true;
      const sign = signOf(node.type.name, (key) => node.attrs[key] as unknown);
      if (sign?.kind === 'break') out.text += sign.text;
      else if (sign) whole = false;
      else out.among.push({ node, at: out.text.length });
      return false;
    } else if (node.isTextblock) {
      if (out.paragraphs.length) out.text += PARAGRAPH;
      out.paragraphs.push(node);
    } else if (node.isLeaf) whole = false;
    return true;
  });
  return whole ? out : null;
}

/** The lines of a text, by where each begins and ends in it. */
function linesOf(text: string): { start: number; end: number }[] {
  let start = 0;
  return text.split(/[\n\u2029]/).map((line) => {
    const at = { start, end: start + line.length };
    start = at.end + 1;
    return at;
  });
}

/**
 * Which of as many as there are `now` one of those there were is still: the
 * first is the first and the last the last, and those between are taken in
 * their order. None, where it is no more.
 */
function stillIn(i: number, were: number, now: number): number | null {
  if (i === 0) return 0;
  if (i === were - 1) return now > 1 ? now - 1 : null;
  return i < now - 1 ? i : null;
}

/**
 * Where in what is put in something stands that stood at a place of what
 * was found: before the same words, where what is around it is the same;
 * else before the first of the words that are others. What is of several
 * lines in both is taken line by line (`stillIn`).
 */
function placedIn(found: string, text: string): (at: number) => number {
  const was = linesOf(found);
  const now = linesOf(text);
  return (at) => {
    let a = { start: 0, end: found.length };
    let b = { start: 0, end: text.length };
    if (was.length > 1 && now.length > 1) {
      const i = was.findIndex((line) => at <= line.end);
      const still = stillIn(i, was.length, now.length);
      // Of a line that is no more: before the last of those there are.
      if (still === null) return now[now.length - 1].start;
      a = was[i];
      b = now[still];
    }
    const room = Math.min(a.end - a.start, b.end - b.start);
    let before = 0;
    while (before < room && found[a.start + before] === text[b.start + before]) before++;
    let after = 0;
    while (after < room - before && found[a.end - 1 - after] === text[b.end - 1 - after]) after++;
    if (at - a.start <= before) return b.start + (at - a.start);
    if (a.end - at <= after) return b.end - (a.end - at);
    let place = b.start + before;
    while (place < b.end - after && /\s/.test(text[place])) place++;
    return place;
  };
}

/**
 * What is found in a document replaced, as an editor would replace it, in
 * one step: what ran across paragraphs joins them, the first keeping its
 * kind; a paragraph break splits the paragraph, the part after it of the
 * same kind; where one stands for one that was found, the paragraph after
 * it is of the kind it was. Where a line cannot be split, as the text of a
 * note, a break within the line is put in instead.
 *
 * Only the words that were found are replaced. What stands among them that
 * the search reads past, as a number at a place, stands among those that are
 * put in (`placedIn`); the mark of a line goes with its line, and away with
 * the break that the line began after. It throws where this cannot stand, or
 * where something would be lost by it: what was found is then left as it is.
 */
function putIn(doc: Node, from: number, to: number, words: string): ReplaceStep {
  const $from = doc.resolve(from);
  // What is put in has the marks of the first letter of what it replaces.
  const after = $from.nodeAfter;
  const marks = after?.isText ? after.marks : $from.marks();
  // The marks of the lines it begins and ends in are among what is seen to.
  if ($from.nodeBefore?.type.name === 'linemark') from--;
  if (doc.resolve(to).nodeAfter?.type.name === 'linemark') to++;
  const was = foundIn(doc, from, to);
  if (!was) throw new Error('more than words would be replaced');
  const splits = $from.parent.type.name === 'paragraph';
  const text = splits ? words : words.replaceAll(PARAGRAPH, '\n');

  const among: FoundIn['among'] = [];
  const lines = linesOf(was.text);
  const now = linesOf(text);
  // Where the line it begins in is emptied, and goes, the line it ends in is the one that is left.
  const before = doc.resolve(from).nodeBefore;
  const emptied = !text && (!before || before.type.name === 'hard_break');
  for (const { node, at } of was.among) {
    if (node.type.name !== 'linemark') continue;
    const i = lines.findIndex((line) => at <= line.end);
    const left = i === lines.length - 1 ? 0 : null;
    const still = emptied ? left : stillIn(i, lines.length, now.length);
    if (still !== null) among.push({ node, at: now[still].start });
  }
  const place = placedIn(was.text, text);
  for (const { node, at } of was.among)
    if (node.type.name !== 'linemark') among.push({ node, at: place(at) });
  // The mark of a line first, where a number at a place begins the line.
  among.sort((a, b) => a.at - b.at);

  /** What is put in from one place of it to another, within a paragraph. */
  const inline = (start: number, end: number): Fragment => {
    const nodes: Node[] = [];
    let at = start;
    const upTo = (to: number) => {
      text
        .slice(at, to)
        .split('\n')
        .forEach((line, i) => {
          if (i) nodes.push(bodySchema.nodes.hard_break.create());
          if (line) nodes.push(bodySchema.text(line, marks));
        });
      at = to;
    };
    for (const it of among) {
      if (it.at < start || it.at > end) continue;
      upTo(it.at);
      nodes.push(it.node);
    }
    upTo(end);
    return Fragment.fromArray(nodes);
  };

  let start = 0;
  const parts = text.split(PARAGRAPH).map((part) => {
    const content = inline(start, start + part.length);
    start += part.length + 1;
    return content;
  });
  const last = was.paragraphs[was.paragraphs.length - 1];
  if (parts.length === 1) {
    // Of a paragraph that is emptied, and goes, nothing is kept: the one after it is as it was.
    if (emptied && was.paragraphs.length > 1 && doc.resolve(from).parentOffset === 0)
      return new ReplaceStep(from - 1, to, new Slice(Fragment.from(last.copy(parts[0])), 0, 1));
    return new ReplaceStep(from, to, new Slice(parts[0], 0, 0));
  }
  // Each is the paragraph it was, and a new one is as the one before it.
  const those: Node[] = [];
  was.paragraphs.forEach((paragraph, i) => {
    const still = stillIn(i, was.paragraphs.length, parts.length);
    if (still !== null) those[still] = paragraph;
  });
  const paragraphs = parts.map((content, i) => (those[i] ??= those[i - 1]).copy(content));
  // Where a numbering is started and stopped is said at one of the parts of a paragraph alone, as where Enter parts it:
  // what is said from it on at the first, and what is said for after it at the last.
  let isLeftChanged = false;
  for (let first = 0; first < paragraphs.length;) {
    let last = first;
    while (those[last + 1] === those[first]) last++;
    const said = those[first].attrs.numberings as NumberingsTurned | null;
    if (last > first && said) {
      const [atFirst, atLast] = numberingsParted(said, false, false);
      for (let i = first; i <= last; i++) {
        const numberings = i === first ? atFirst : i === last ? atLast : null;
        paragraphs[i] = paragraphs[i].type.create(
          { ...paragraphs[i].attrs, numberings },
          paragraphs[i].content,
        );
      }
      isLeftChanged ||= first === 0 && atLast !== null;
    }
    first = last + 1;
  }
  if (!isLeftChanged)
    return new ReplaceStep(from, to, new Slice(Fragment.fromArray(paragraphs), 1, 1));
  // The paragraph that it begins in says something else than it did: it is put in whole, with what stood before the words.
  const $left = doc.resolve(from);
  const head = $left.parent.content.cut(0, $left.parentOffset);
  paragraphs[0] = paragraphs[0].copy(head.append(paragraphs[0].content));
  return new ReplaceStep($left.before(), to, new Slice(Fragment.fromArray(paragraphs), 0, 1));
}

/**
 * Writes the changes of a text by writing all of it anew, as an editor
 * would: for those that make or take away a break. What is the same is left
 * as it was. Returns how many were made.
 */
function rewriteText(project: Project, fragment: Y.XmlFragment, list: Replacing[]): number {
  let doc: Node;
  try {
    const blocks = fragment.toArray().filter((c): c is Y.XmlElement => c instanceof Y.XmlElement);
    doc = bodySchema.node('doc', null, blocks.map(nodeOf));
  } catch {
    // A text that holds what this version does not know is left as it is.
    return 0;
  }
  const read = readBodyDoc(doc, null);
  const placed: { change: Replacing; from: number; to: number }[] = [];
  for (const change of list) {
    // Only text and breaks are replaced, and only what still stands where it was found.
    if (!change.found || change.found.includes(NO_TEXT)) continue;
    if (stretch(read.passages, change) !== change.found) continue;
    placed.push({
      change,
      from: positionOf(read, change.passage, change.start),
      to: positionOf(read, change.last ?? change.passage, change.end, true),
    });
  }
  // The last first, so that where the others are stays as it was read.
  placed.sort((a, b) => b.from - a.from);
  const tr = new Transform(doc);
  let done = 0;
  for (const { change, from, to } of placed) {
    try {
      tr.step(putIn(tr.doc, from, to, change.text));
      done++;
    } catch {
      // Not a place where this can stand: it is left as it is.
    }
  }
  if (done)
    updateYFragment(project.doc, fragment, tr.doc, { mapping: new Map(), isOMark: new Map() });
  return done;
}

/**
 * Replaces the changes of one passage, the last first, so that where the
 * others are stays as it was read. Returns how many were made.
 */
function replaceIn(project: Project, read: ReadY, passage: number, list: Replacing[]): number {
  const p = read.passages[passage];
  if (!p) return 0;
  const refs = read.refs[passage];
  const standing = list.filter((c) => p.text.slice(c.start, c.end) === c.found && c.end > c.start);
  // What spans more than one piece of the project is written as an editor would write it.
  const one = (c: Replacing) => {
    const first = pieceAt(p, c.start);
    const last = pieceAt(p, c.end - 1);
    for (let i = first; i <= last; i++) {
      if (p.pieces[i].kind !== 'text' || refs[i].text !== refs[first].text) return false;
    }
    return true;
  };
  const spanning = standing.filter((c) => !one(c));
  if (spanning.length) {
    const holder = read.holders[passage];
    // Only text and broken lines are replaced: what stands outside the text is not.
    const text = spanning.every((c) => {
      for (let i = pieceAt(p, c.start); i <= pieceAt(p, c.end - 1); i++)
        if (p.pieces[i].kind !== 'text' && p.pieces[i].kind !== 'break') return false;
      return true;
    });
    if (!(holder instanceof Y.XmlElement) || !text || p.kind === 'equation') return 0;
    return rewrite(
      project,
      holder,
      p.kind === 'note' ? 'note' : 'line',
      [...standing].sort((a, b) => b.start - a.start),
      read,
      passage,
    );
  }
  let done = 0;
  for (const change of [...standing].sort((a, b) => b.start - a.start)) {
    const first = pieceAt(p, change.start);
    const last = pieceAt(p, change.end - 1);
    const kept = refs[first];
    const type = kept.text!;
    const from = kept.index! + (change.start - p.pieces[first].start);
    const to = refs[last].index! + (change.end - p.pieces[last].start);
    type.delete(from, to - from);
    if (change.text) type.insert(from, change.text, { ...(kept.attributes ?? {}) });
    else if (type.length === 0 && type.parent) {
      // A text that is empty is no longer a text: it goes, as an editor would leave it.
      const parent = type.parent as Y.XmlElement | Y.XmlFragment;
      const at = parent.toArray().indexOf(type);
      if (at >= 0) parent.delete(at, 1);
    }
    done++;
  }
  return done;
}

/**
 * Replaces what was found, in one step that undo takes back as one. What no
 * longer stands where it was found is left. Returns how many were replaced.
 */
export function replaceAll(project: Project, list: Replacing[]): number {
  if (!list.length) return 0;
  const byPart = new Map<string, Replacing[]>();
  for (const change of list) {
    const key = `${change.element}\u0000${change.part}`;
    const those = byPart.get(key);
    if (those) those.push(change);
    else byPart.set(key, [change]);
  }
  let done = 0;
  project.checkpoint();
  try {
    project.transact(() => {
      for (const those of byPart.values()) {
        const { element, part } = those[0];
        const fragment = project.fragment(element, part);
        if (!fragment) continue;
        if (part === 'body' && those.some(breaking)) {
          done += rewriteText(project, fragment, those);
          continue;
        }
        // A name is one line: a break put in it is a space.
        const changes =
          part === 'title'
            ? those.map((c) => ({ ...c, text: c.text.replace(/[\n\u2029]/g, ' ') }))
            : those;
        const read = part === 'title' ? readTitleY(fragment) : readBodyY(fragment);
        const byPassage = new Map<number, Replacing[]>();
        for (const change of changes) {
          const in_ = byPassage.get(change.passage);
          if (in_) in_.push(change);
          else byPassage.set(change.passage, [change]);
        }
        // Notes are read after the passage they stand in, and are changed before it.
        for (const passage of [...byPassage.keys()].sort((a, b) => b - a))
          done += replaceIn(project, read, passage, byPassage.get(passage)!);
      }
    });
  } finally {
    project.checkpoint();
  }
  return done;
}
