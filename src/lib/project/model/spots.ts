/**
 * Places in the text of an element as the pages know them (`api/pages.ts`):
 * the way to a text, step by step, and how far into it. The core counts
 * what it is given, which is the text as `text.ts` reads it out of the
 * project: so the same is left out of the count here as there, an equation
 * with nothing in it, a row that came to hold one thing alone.
 *
 * The text is read here in whatever form it is had, the shared document or
 * an editor, by a `Reading` of that form.
 */

import * as Y from 'yjs';
import type { Spot, Step, TextPlace } from '$lib/api/pages';
import { saysOf } from './schema';

/** How a text is read in one of the forms it is had in. */
export interface Reading<N> {
  /** What a node is, by its name in `project/model/schema.ts`; `text` for letters. */
  name(node: N): string;
  said(node: N, what: string): unknown;
  within(node: N): N[];
  /** How many letters, in units of UTF-16. */
  letters(node: N): number;
}

/** A text or a thing in a text, with the way to it. */
export interface Standing<N> {
  steps: Step[];
  node: N;
  /** It has letters of its own; else it is a thing, as a picture is. */
  text: boolean;
}

const full = (value: unknown) => typeof value === 'string' && value.trim() !== '';

/** Whether something in a line is there for the core to count. */
function counted<N>(r: Reading<N>, node: N): boolean {
  switch (r.name(node)) {
    case 'math':
      return full(r.said(node, 'tex'));
    case 'crossref':
      return typeof r.said(node, 'target') === 'string' && r.said(node, 'target') !== '';
    case 'place':
      return full(r.said(node, 'numbering'));
    case 'field':
      return saysOf(r.said(node, 'says')) !== null;
    default:
      return true;
  }
}

/**
 * How much something in a text counts for in the places of that: its letters, one, or nothing. A note that stands in a note
 * is read as its words in brackets (`notesInBrackets` in `text.ts`), and counts for those.
 */
export function longOf<N>(r: Reading<N>, text: N, node: N): number {
  const name = r.name(node);
  if (name === 'text') return r.letters(node);
  if (name !== 'footnote' || r.name(text) !== name) return counted(r, node) ? 1 : 0;
  const words = lengthOf(r, node);
  return words && words + ' []'.length;
}

/** The blocks that a part of a text holds, each as the core counts them; or the first so many of what it holds. */
function blocks<N>(r: Reading<N>, parent: N, first = Infinity): N[] {
  return r
    .within(parent)
    .slice(0, first)
    .filter((n) => r.name(n) !== 'text')
    .flatMap((node): N[] => {
      switch (r.name(node)) {
        case 'equation':
          return full(r.said(node, 'tex')) ? [node] : [];
        case 'tabular':
          return rowsOf(r, node).length ? [node] : [];
        case 'row': {
          const items = blocks(r, node);
          return items.filter((item) => r.name(item) !== 'paragraph').length > 1 ? [node] : items;
        }
        default:
          return [node];
      }
    });
}

function rowsOf<N>(r: Reading<N>, tabular: N): N[][] {
  const table = r.within(tabular).find((n) => r.name(n) === 'table');
  const rows = table ? r.within(table).map((row) => r.within(row)) : [];
  return rows.filter((row) => row.length);
}

/** The notes that stand in a text, each with the way to it. */
function* notes<N>(r: Reading<N>, steps: Step[], text: N): Generator<Standing<N>> {
  let at = 0;
  for (const node of r.within(text)) {
    const name = r.name(node);
    if (name === 'footnote') {
      const way: Step[] = [...steps, { note: at }];
      yield { steps: way, node, text: true };
      yield* notes(r, way, node);
    }
    at += longOf(r, text, node);
  }
}

function* standing<N>(r: Reading<N>, steps: Step[], node: N): Generator<Standing<N>> {
  switch (r.name(node)) {
    case 'pagebreak':
    case 'equation':
    case 'figure':
      yield { steps, node, text: false };
      return;
    case 'parallel':
      for (const [n, side] of r.within(node).entries())
        yield* texts(r, side, [...steps, { side: n }]);
      return;
    case 'row':
      for (const [n, item] of blocks(r, node).entries())
        yield* standing(r, [...steps, { of: n }], item);
      return;
    case 'tabular': {
      yield { steps, node, text: false };
      for (const [row, cells] of rowsOf(r, node).entries())
        for (const [n, cell] of cells.entries())
          yield* texts(r, cell, [...steps, { cell: [row, n] }]);
      return;
    }
    default:
      yield { steps, node, text: true };
      yield* notes(r, steps, node);
  }
}

/**
 * Every text and every thing that a part of a text holds, in their order, each with the way to it.
 * With `within`, only of the blocks that it takes: the others are counted, and not gone into.
 */
export function* texts<N>(
  r: Reading<N>,
  parent: N,
  steps: Step[] = [],
  within: (block: N, n: number) => boolean = () => true,
): Generator<Standing<N>> {
  for (const [n, node] of blocks(r, parent).entries())
    if (within(node, n)) yield* standing(r, [...steps, { block: n }], node);
}

/** The name of an element, which is a text of one line. */
export function* name<N>(r: Reading<N>, parent: N): Generator<Standing<N>> {
  const node = r.within(parent)[0];
  if (node === undefined) return;
  yield { steps: ['name'], node, text: true };
  yield* notes(r, ['name'], node);
}

export const sameWay = (a: readonly Step[], b: readonly Step[]): boolean =>
  a.length === b.length && a.every((step, n) => JSON.stringify(step) === JSON.stringify(b[n]));

/**
 * Whether a place is of what the program makes there, as an entry of a contents: it is no text of
 * the writer's, and nothing here finds it.
 */
export const isMade = (steps: readonly Step[]): boolean =>
  steps.some((step) => typeof step === 'object' && 'made' in step);

/** What stands at the end of a way; nothing where there is none. */
export function at<N>(r: Reading<N>, parent: N, steps: readonly Step[]): Standing<N> | null {
  const [step] = steps;
  const inBlock = (_: N, n: number) =>
    typeof step === 'object' && 'block' in step && step.block === n;
  const all = step === 'name' ? name(r, parent) : texts(r, parent, [], inBlock);
  for (const one of all) if (sameWay(one.steps, steps)) return one;
  return null;
}

/** A place in a line: what stands there, and how far into it; after the last of it where it is past them all. */
export interface InLine<N> {
  /** Nothing in a text that is empty. */
  node: N | null;
  /** Letters into it; 0 before a thing and 1 after it. */
  into: number;
}

/**
 * The place so far into a text. Between two of them it is at the beginning of the later, as a letter is
 * after the place it is at; with `end` at the end of the earlier, as the end of a stretch is.
 */
export function into<N>(r: Reading<N>, text: N, far: number, end = false): InLine<N> {
  let left = Math.max(0, far);
  let last: InLine<N> = { node: null, into: 0 };
  for (const node of r.within(text)) {
    const letters = r.name(node) === 'text';
    const long = longOf(r, text, node);
    if (left < long || (end && left === long && long > 0))
      return { node, into: letters ? left : Math.min(left, 1) };
    left -= long;
    last = { node, into: letters ? long : 1 };
  }
  return last;
}

/** How far into a text something in it stands, with so much of it. */
export function far<N>(
  r: Reading<N>,
  text: N,
  stands: (node: N) => boolean,
  so = 0,
): number | null {
  let before = 0;
  for (const node of r.within(text)) {
    if (stands(node)) return before + (counted(r, node) ? so : 0);
    before += longOf(r, text, node);
  }
  return null;
}

/** How long a text is, as the core counts it: all of it, or the first so many of what stands in it. */
export function lengthOf<N>(r: Reading<N>, text: N, first = Infinity): number {
  return r
    .within(text)
    .slice(0, first)
    .reduce((sum, n) => sum + longOf(r, text, n), 0);
}

// ---- in the shared document ----

type Part = Y.XmlFragment | Y.XmlElement | Y.XmlText;

/** The text as the shared document holds it. */
export const shared: Reading<Part> = {
  name: (n) => (n instanceof Y.XmlText ? 'text' : n instanceof Y.XmlElement ? n.nodeName : ''),
  said: (n, what) => (n instanceof Y.XmlElement ? (n.getAttribute(what) as unknown) : undefined),
  within: (n) => (n instanceof Y.XmlText ? [] : (n.toArray() as Part[])),
  letters: (n) => n.length,
};

/**
 * A place in the shared document that follows its letter through every change, as that of a
 * comment does. `before` for the end of a stretch, which stays at the letter before it.
 */
export function anchored(text: Part, so: number, before = false): Y.RelativePosition {
  const { node, into: within } = into(shared, text, so, before);
  if (node instanceof Y.XmlText)
    return Y.createRelativePositionFromTypeIndex(node, within, before ? -1 : 0);
  const n = node ? (text as Y.XmlElement).toArray().indexOf(node as Y.XmlElement) + within : 0;
  return Y.createRelativePositionFromTypeIndex(text as Y.XmlElement, n, before ? -1 : 0);
}

/** The place of a thing that has no letters, as a picture or a formula, in the shared document: what is said of it may be another. */
export const anchoredThing = (thing: Part): Y.RelativePosition =>
  Y.createRelativePositionFromTypeIndex(thing, 0);

/** The thing that such a place is of; nothing where it is gone, or is no place. */
export function thingAt(doc: Y.Doc, place: unknown): Part | null {
  if (!(place instanceof Uint8Array)) return null;
  try {
    const now = Y.createAbsolutePositionFromRelativePosition(Y.decodeRelativePosition(place), doc);
    return (now?.type ?? null) as Part | null;
  } catch {
    return null;
  }
}

/** The texts of an element in the shared document. */
export interface Parts {
  title: Y.XmlFragment | null;
  body: Y.XmlFragment | null;
}

/** What stands in an element, found by what it is in the shared document: as a text, or as a thing. */
export type Standings = (node: Part, as: 'text' | 'thing') => Standing<Part> | undefined;

/** Finds what stands in an element, for one place in it or for many: the text is gone through once, and only as far as it must be. */
export function standingsOf(parts: Parts): Standings {
  const all = (function* () {
    if (parts.title) yield* name(shared, parts.title);
    if (parts.body) yield* texts(shared, parts.body);
  })();
  const found = { text: new Map<Part, Standing<Part>>(), thing: new Map<Part, Standing<Part>>() };
  return (node, as) => {
    const there = found[as].get(node);
    if (there) return there;
    for (let next = all.next(); !next.done; next = all.next()) {
      const one = next.value;
      const kind = one.text ? 'text' : 'thing';
      found[kind].set(one.node, one);
      if (one.node === node && kind === as) return one;
    }
    return undefined;
  };
}

/**
 * Where such a place is now in the text of an element (or in its name); nothing where what it stood
 * in is gone. With `thing` it is that of a thing itself, as a picture is, and not of what is said of it.
 */
export function spotOf(
  doc: Y.Doc,
  parts: Parts,
  place: Y.RelativePosition,
  thing = false,
  standings = standingsOf(parts),
): { place: TextPlace['steps']; at: number } | null {
  const now = Y.createAbsolutePositionFromRelativePosition(place, doc);
  if (!now) return null;
  const inLetters = now.type instanceof Y.XmlText;
  const line = (inLetters ? now.type.parent : now.type) as Part | null;
  if (!line) return null;
  if (thing) {
    const one = standings(line, 'thing');
    return one ? { place: one.steps, at: 0 } : null;
  }
  const one = standings(line, 'text');
  if (!one) return null;
  const so = inLetters
    ? far(shared, line, (n) => n === (now.type as unknown), now.index)
    : lengthOf(shared, line, now.index);
  return so === null ? null : { place: one.steps, at: so };
}

/** The blocks of a text in the shared document, as the core counts them; or the first so many of what it holds. */
export const sharedBlocks = (text: Y.XmlFragment, first = Infinity): Part[] =>
  blocks<Part>(shared, text, first);

/** The text a spot is in, in the shared document. */
export function sharedAt(parts: Parts, spot: Pick<Spot, 'steps'>): Standing<Part> | null {
  const root = spot.steps[0] === 'name' ? parts.title : parts.body;
  return root ? at<Part>(shared, root, spot.steps) : null;
}
