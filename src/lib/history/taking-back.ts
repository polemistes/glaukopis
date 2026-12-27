/**
 * How a change is taken back: worked out here, for all of the change at once, as edits which the
 * window does (`applying.ts`).
 *
 * A change is its pieces, in one block or in several. In a block that stands and stood, each piece is
 * taken back by itself, and no other letter is touched. A block that is new goes, and one that is gone is
 * made anew as it was, with what was said of it: the outermost that came or went with the change,
 * as a row with its cells, and once, however many pieces and notes of it the change names.
 */

import * as Y from 'yjs';
import type { Edit, NodeJSON, Put } from './engine';
import {
  attributesAt,
  children,
  entryAt,
  findItem,
  idWord,
  keysOf,
  NOW,
  valueAt,
  wordId,
  type At,
} from './moments';
import { addItems, has, readPieces, tidyItems, type Override, type Was, type Who } from './reading';
import type { Items, Piece, Run, Taken } from './types';

/** What is compared with, in the document of the history. Within a transaction in which it is split. */
export interface Compared {
  doc: Y.Doc;
  /** The moment, and what was accepted since, by block. */
  then: At;
  overrides: Map<string, Override[]>;
  /** Whether a block was there in it. */
  was: Was;
  who: Who;
  /** The moment before something was deleted. */
  justBefore(item: Y.Item): At;
}

/** Blocks that hold a line of text. */
const LINES = new Set(['paragraph', 'title', 'footnote']);
/** Blocks that stand and go with what they are in alone: a table would not be one without them. */
const HELD = new Set(['table', 'table_cell', 'table_header', 'parallel_side']);
/** Blocks that are not without a block in them. */
const NEVER_EMPTY = new Set(['table_cell', 'table_header', 'parallel_side']);

const elementOf = (item: Y.Item | null): Y.XmlElement | null =>
  item?.content instanceof Y.ContentType && item.content.type instanceof Y.XmlElement
    ? item.content.type
    : null;

export function blockOf(doc: Y.Doc, word: string): Y.XmlElement | null {
  const id = wordId(word);
  return id && elementOf(findItem(doc, id));
}

function* blocksIn(container: Y.XmlFragment): Generator<Y.XmlElement> {
  for (const item of children(container)) {
    const element = elementOf(item);
    if (element) yield element;
  }
}

/** The block that something stands in; nothing where it stands in the text of an element itself. */
const holderOf = (block: Y.XmlElement): Y.XmlElement | null =>
  block.parent instanceof Y.XmlElement ? block.parent : null;

export function marksJSON(marks: Record<string, unknown>): NodeJSON['marks'] {
  const out: NonNullable<NodeJSON['marks']> = [];
  for (const [type, value] of Object.entries(marks)) {
    if (value === true) out.push({ type });
    else if (value && typeof value === 'object')
      out.push({ type, attrs: value as Record<string, unknown> });
  }
  return out.length ? out : undefined;
}

export const itemsIn = (pieces: Piece[]): Items => {
  const items: Items = {};
  for (const piece of pieces)
    for (const [client, clock, length] of [...piece.runs, ...(piece.was ?? [])])
      addItems(items, client, clock, length);
  return tidyItems(items);
};

/** A piece as it was: its words, or the thing in the text that it is. */
function pieceJSON(compared: Compared, piece: Piece): NodeJSON {
  if (!piece.object) {
    const marks = marksJSON(piece.marksBefore ?? piece.marks);
    return { type: 'text', text: piece.text, ...(marks ? { marks } : {}) };
  }
  const { kind, attrs } = piece.objectBefore ?? piece.object;
  const [client, clock] = piece.runs[0];
  const note = kind === 'footnote' && blockOf(compared.doc, `${client}:${clock}`);
  const content = note ? lineJSON(compared, note) : [];
  return { type: kind, attrs, ...(content.length ? { content } : {}) };
}

const piecesOf = ({ then, who, overrides }: Compared, block: Y.XmlElement): Piece[] =>
  readPieces(block, then, NOW, who, overrides.get(idWord(block._item!.id)));

const lineJSON = (compared: Compared, block: Y.XmlElement): NodeJSON[] =>
  piecesOf(compared, block)
    .filter((piece) => piece.status !== 'added')
    .map((piece) => pieceJSON(compared, piece));

/** A block as it was, with all that is in it and all that was said of it. */
export function blockJSON(compared: Compared, block: Y.XmlElement): NodeJSON {
  const item = block._item!;
  const type = block.nodeName;
  const at = compared.then.seen(item) ? compared.then : compared.justBefore(item);
  const attrs = attributesAt(block, at);
  let content: NodeJSON[];
  if (LINES.has(type)) content = lineJSON(compared, block);
  else {
    const all = [...blocksIn(block)].filter((one) => compared.was(one._item!));
    // One that was taken out before, and accepted so, is not among them.
    const some = all.filter((one) => {
      const taken = one._item!.deleted && compared.overrides.has(idWord(one._item!.id));
      return !taken || !LINES.has(one.nodeName) || lineJSON(compared, one).length;
    });
    content = (some.length ? some : NEVER_EMPTY.has(type) ? all.slice(0, 1) : []).map((one) =>
      blockJSON(compared, one),
    );
  }
  return { type, attrs, ...(content.length ? { content } : {}) };
}

/** The lines of text in a block as it was, itself among them, with their notes: as `client:clock`. */
function linesIn(compared: Compared, block: Y.XmlElement): string[] {
  const own = LINES.has(block.nodeName) ? [idWord(block._item!.id)] : [];
  const within = [...blocksIn(block)].filter((one) => compared.was(one._item!));
  return [...own, ...within.flatMap((one) => linesIn(compared, one))];
}

/** Parts a piece where the items given begin and end among those it is made of. */
function* partsBy(piece: Piece, given: Items): Generator<{ part: Piece; mine: boolean }> {
  if (piece.object) {
    const [client, clock] = piece.runs[0];
    return yield { part: piece, mine: has(given, Y.createID(client, clock)) };
  }
  let at = 0;
  for (const [client, clock, length] of piece.runs) {
    for (let from = 0; from < length;) {
      const mine = has(given, Y.createID(client, clock + from));
      let to = from + 1;
      while (to < length && has(given, Y.createID(client, clock + to)) === mine) to++;
      const text = piece.text.slice(at + from, at + to);
      const runs: Run[] = [[client, clock + from, to - from]];
      yield { part: { ...piece, text, runs }, mine };
      from = to;
    }
    at += length;
  }
}

/** What becomes of each piece of a block, where those given are as they were. */
function putsOf(compared: Compared, block: Y.XmlElement, given: Items): Put[] {
  const puts: Put[] = [];
  const add = (put: Put) => {
    const last = puts[puts.length - 1];
    const node = last?.kind === 'make' && last.node.type === 'text' ? last.node : null;
    // What was written at several times is put in at once, and is one run from then on.
    if (
      node &&
      last.kind === 'make' &&
      put.kind === 'make' &&
      put.node.type === 'text' &&
      JSON.stringify(put.node.marks) === JSON.stringify(node.marks)
    ) {
      node.text! += put.node.text!;
      last.was.push(...put.was);
    } else puts.push(put);
  };
  for (const piece of piecesOf(compared, block))
    for (const { part, mine } of partsBy(piece, given)) {
      const { status, runs, objectBefore, marksBefore } = part;
      if (status === 'removed') {
        if (mine) add({ kind: 'make', node: pieceJSON(compared, part), was: runs });
      } else if (!mine) add({ kind: 'keep', runs });
      else if (status === 'added') add({ kind: 'drop', runs });
      else if (objectBefore) add({ kind: 'say', runs, attrs: objectBefore.attrs });
      else if (marksBefore) add({ kind: 'say', runs, marks: marksBefore });
      else add({ kind: 'keep', runs });
    }
  return puts;
}

/**
 * What was said of a line, its kind and its indent among them, where one of those whose words are taken
 * back has said something else of it since; nothing, where none has.
 */
function saidBefore(
  { then, who }: Compared,
  block: Y.XmlElement,
  pieces: Piece[],
): Record<string, unknown> | undefined {
  // Of one that was accepted since the moment nothing is known of before.
  if (!then.seen(block._item!)) return undefined;
  const by = new Set(pieces.map((p) => (p.status === 'same' ? p.marksBy : p.by)));
  const out: Record<string, unknown> = {};
  for (const name of keysOf(block)) {
    const [was, is] = [entryAt(block, name, then), entryAt(block, name, NOW)];
    if (was === is) continue;
    const person = is ? who.maker(is.id.client) : who.deleter(was!.id);
    if (by.has(person)) out[name] = valueAt(block, name, then) ?? null;
  }
  return Object.keys(out).length ? out : undefined;
}

/** The outermost block that went with one that is gone; nothing for what does not come back alone. */
function goneWith(block: Y.XmlElement): Y.XmlElement | null {
  let at = block;
  for (let holder = holderOf(at); holder?._item?.deleted; holder = holderOf(at)) at = holder;
  return HELD.has(at.nodeName) ? null : at;
}

/** The outermost block that came with these lines, and has no others in it; nothing for what does not go alone. */
function cameWith(
  { was }: Compared,
  block: Y.XmlElement,
  lines: Set<Y.XmlElement>,
): Y.XmlElement | null {
  const only = (within: Y.XmlElement): boolean =>
    LINES.has(within.nodeName)
      ? lines.has(within)
      : [...blocksIn(within)].every((one) => one._item!.deleted || only(one));
  let at = block;
  for (let holder = holderOf(at); holder && !was(holder._item!) && only(holder);)
    [at, holder] = [holder, holderOf(holder)];
  return HELD.has(at.nodeName) || at.nodeName === 'title' ? null : at;
}

/** Takes a change back, given its stretches; the items they name are split already. */
export function takingBack(
  compared: Compared,
  stretches: Taken[],
): { edits: Edit[]; gone: string[] } {
  const { doc, was } = compared;
  const given = itemsIn(stretches.flatMap((one) => one.pieces));
  const back = new Set<Y.XmlElement>();
  const away = new Set<Y.XmlElement>();
  const written = new Set<Y.XmlElement>();
  const lines = new Set<Y.XmlElement>();
  const blocks = stretches.flatMap(({ passage }) => blockOf(doc, passage.block) ?? []);
  for (const block of blocks) if (!block._item!.deleted && !was(block._item!)) lines.add(block);
  for (const block of blocks) {
    const item = block._item!;
    const holder = holderOf(block);
    const stands = !item.deleted;
    if (stands === was(item)) {
      if (stands) written.add(block);
    } else if (block.nodeName === 'footnote' && holder && !holder._item!.deleted) {
      // A note is a thing in the text of its paragraph, and goes and comes with that.
      addItems(given, item.id.client, item.id.clock, 1);
      written.add(holder);
    } else if (stands) {
      const whole = cameWith(compared, block, lines);
      if (whole) away.add(whole);
      else written.add(block);
    } else {
      const whole = goneWith(block);
      if (whole) back.add(whole);
    }
  }

  const edits: Edit[] = [];
  const gone: string[] = [];
  const all = tidyItems(given);
  for (const container of new Set([...back].map((block) => block.parent as Y.XmlFragment)))
    // In the order they stood.
    for (const block of blocksIn(container)) {
      if (!back.has(block)) continue;
      const node = blockJSON(compared, block);
      gone.push(...linesIn(compared, block));
      const line = [...blocksIn(container)].find((one) => !one._item!.deleted);
      if (block.nodeName === 'title' && line) {
        // A name is one line: what it was is written in front of what it is.
        const make = (node.content ?? []).map((one): Put => ({ kind: 'make', node: one, was: [] }));
        const puts = [...make, ...putsOf(compared, line, {})];
        edits.push({ kind: 'line', block: idWord(line._item!.id), puts });
      } else edits.push(insertOf(doc, container, block, node));
    }
  const within = (block: Y.XmlElement): boolean =>
    away.has(block) || (!!holderOf(block) && within(holderOf(block)!));
  for (const block of written) {
    if (within(block)) continue;
    const word = idWord(block._item!.id);
    const whole = stretches.find((one) => one.whole && one.passage.block === word);
    const attrs = whole && saidBefore(compared, block, whole.pieces);
    const puts = putsOf(compared, block, all);
    edits.push({ kind: 'line', block: word, puts, ...(attrs ? { attrs } : {}) });
  }
  for (const block of away) edits.push({ kind: 'delete', block: idWord(block._item!.id) });
  return { edits, gone };
}

/** Puts a block that is gone in where it stood. */
function insertOf(doc: Y.Doc, container: Y.XmlFragment, block: Y.XmlElement, node: NodeJSON): Edit {
  const at = idWord(block._item!.id);
  if (container instanceof Y.XmlElement)
    return { kind: 'insert', container: { block: idWord(container._item!.id) }, at, node };
  // The name or the text of an element, which is known by the element.
  const { parentSub, parent } = container._item!;
  const element = (parent as Y.Map<unknown>)._item?.parentSub ?? '';
  const part = parentSub === 'title' ? 'title' : 'body';
  return { kind: 'insert', container: { element, part }, at, node };
}
