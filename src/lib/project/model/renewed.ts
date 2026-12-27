/**
 * The places in the texts that a document keeps, of the passage of a comment and of what was
 * adjusted on the pages, where the words they are at are written anew.
 *
 * Such a place names a letter, or a thing, by the number it has in the shared document. The words can come to
 * have other numbers and still be the same words to the writer:
 *
 * - What an undo or a redo brings back is written anew there, under other numbers, and that the one is the other is
 *   known to this copy alone, and only while the document is open (`renewPlaces`).
 * - Where a paragraph is divided or joined to another, or a note, a citation or a new line is put into it, the binding
 *   of the editor deletes the rest of it and writes it again (`followWords`).
 *
 * So the places are written again, by the numbers that hold now: else nothing would be found at them, or nothing
 * once the document is opened again, nor by another who has it.
 */

import * as Y from 'yjs';
import { common } from '$lib/util/common';
import { ADJUSTED } from './changing/designs';
import { TIDY } from './origins';
import type { Project } from './project.svelte';

/** The number that something has now, after each time it was brought back. */
function now(doc: Y.Doc, id: Y.ID): Y.ID {
  while (Y.getState(doc.store, id.client) > id.clock) {
    const item: Y.Item | Y.GC = Y.getItem(doc.store, id);
    if (!(item instanceof Y.Item) || !item.redone) break;
    id = Y.createID(item.redone.client, item.redone.clock + id.clock - item.id.clock);
  }
  return id;
}

/** The same place by the numbers that hold now; nothing where it is as it was. */
function placeNow(doc: Y.Doc, encoded: Uint8Array): Uint8Array | null {
  try {
    const { type, tname, item, assoc } = Y.decodeRelativePosition(encoded);
    const [stands, letter] = [type && now(doc, type), item && now(doc, item)];
    if (stands === type && letter === item) return null;
    return Y.encodeRelativePosition(new Y.RelativePosition(stands, tname, letter, assoc));
  } catch {
    // What another program wrote amiss is left as it is.
    return null;
  }
}

/** A value with both of its ends as they are now; nothing where they are as they were. */
function endsNow(doc: Y.Doc, value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') return null;
  const ends = ['from', 'to'].flatMap((end) => {
    const place = (value as Record<string, unknown>)[end];
    const renewed = place instanceof Uint8Array ? placeNow(doc, place) : null;
    return renewed ? [[end, renewed] as const] : [];
  });
  return ends.length ? { ...value, ...Object.fromEntries(ends) } : null;
}

/** Writes a value in the place of another that says the same, so that the steps of undo go by it as they did by that. */
function replace(map: Y.Map<unknown>, key: string, value: unknown) {
  const was = map._map.get(key);
  map.set(key, value);
  if (was) was.redone = map._map.get(key)!.id;
}

/** Writes the places again that name what was brought back; no change of the writer's, and no step of undo. */
export function renewPlaces(p: Project) {
  const all: [Y.Map<unknown>, string, Record<string, unknown>][] = [];
  const look = (map: Y.Map<unknown> | undefined, key: string) => {
    const renewed = map && endsNow(p.doc, map.get(key));
    if (renewed) all.push([map, key, renewed]);
  };
  for (const element of p.elementsOfPages()) {
    const node = p.yNodes.get(element);
    for (const key of node?.keys() ?? []) if (key.startsWith(ADJUSTED)) look(node, key);
  }
  for (const thread of p.yComments.values()) look(thread, 'passage');
  if (all.length) p.doc.transact(() => all.forEach((one) => replace(...one)), TIDY);
}

/** A word of a line, or the spaces between two, or a thing in it, with the number of each letter. */
interface Word {
  word: string;
  ids: Y.ID[];
}

type Line = Y.XmlElement;

/** The line of text that a letter is in, or a thing; nothing for what is in none. */
function lineOf(item: Y.Item): Line | null {
  const holder = item.parent instanceof Y.XmlText ? item.parent.parent : item.parent;
  return holder instanceof Y.XmlElement ? holder : null;
}

/** The words of a line that are made of the items it is asked for; what is between two of them parts a word. */
function wordsOf(line: Line, which: (item: Y.Item) => boolean): Word[] {
  const out: Word[] = [];
  let text = '';
  let ids: Y.ID[] = [];
  const end = () => {
    for (const { 0: word, index } of text.matchAll(/\s+|\S+/gu))
      out.push({ word, ids: ids.slice(index, index + word.length) });
    [text, ids] = ['', []];
  };
  for (let child = line._start; child; child = child.right) {
    const type = child.content instanceof Y.ContentType ? child.content.type : null;
    end();
    if (type instanceof Y.XmlElement && which(child))
      out.push({ word: `\uFFFC${type.nodeName}`, ids: [child.id] });
    if (!(type instanceof Y.XmlText)) continue;
    for (let item = type._start; item; item = item.right) {
      if (!(item.content instanceof Y.ContentString)) continue;
      if (which(item)) {
        text += item.content.str;
        for (let n = 0; n < item.length; n++)
          ids.push(Y.createID(item.id.client, item.id.clock + n));
      } else if (!item.deleted) end();
    }
  }
  end();
  return out;
}

const letters = (words: Word[]) =>
  words.reduce((sum, { word }) => sum + (word.trim() ? word.length : 0), 0);

const topOf = (part: Y.XmlFragment): Y.XmlFragment =>
  part.parent instanceof Y.XmlFragment ? topOf(part.parent) : part;

/** What a change deleted and wrote again, letter for letter: of a letter that is gone, the one it is now. */
class Rewritten {
  readonly #change: Y.Transaction;
  /** Of each line that was asked for, its letters and what they are now. */
  readonly #lines = new Map<Line, Map<string, Y.ID>>();
  #written: Map<Line, Word[]> | null = null;

  constructor(change: Y.Transaction) {
    this.#change = change;
  }

  /** Whether something was there before the change, and went with it. */
  went = (item: Y.Item) => Y.isDeleted(this.#change.deleteSet, item.id) && !this.#isNew(item);

  /** Whether something was there before the change. */
  stood = (item: Y.Item) => !this.#isNew(item) && (!item.deleted || this.went(item));

  #isNew = ({ id }: Y.Item) => id.clock >= (this.#change.beforeState.get(id.client) ?? 0);

  /** The lines that something was written in by the change, with the words that were. */
  #linesWritten(): Map<Line, Word[]> {
    if (this.#written) return this.#written;
    const { doc, beforeState } = this.#change;
    const structs = doc.store.clients.get(doc.clientID) ?? [];
    const from = beforeState.get(doc.clientID) ?? 0;
    const lines = new Map<Line, Word[]>();
    for (let i = structs.length - 1; i >= 0 && structs[i].id.clock >= from; i--) {
      const item = structs[i];
      if (!(item instanceof Y.Item) || item.deleted || !(item.content instanceof Y.ContentString))
        continue;
      const line = lineOf(item);
      if (line && !lines.has(line))
        lines.set(
          line,
          wordsOf(line, (one) => !one.deleted && this.#isNew(one)),
        );
    }
    return (this.#written = lines);
  }

  /** What a letter that went is now; nothing where it was not written again. */
  now(item: Y.Item, clock: number): Y.ID | null {
    const line = lineOf(item);
    if (!line) return null;
    let known = this.#lines.get(line);
    if (!known) this.#lines.set(line, (known = this.#lettersOf(line)));
    return known.get(`${item.id.client}:${clock}`) ?? null;
  }

  #lettersOf(line: Line): Map<string, Y.ID> {
    const known = new Map<string, Y.ID>();
    let gone = wordsOf(line, this.went);
    const names = new Set(gone.map(({ word }) => word));
    for (const [other, come] of this.#linesWritten()) {
      if (topOf(other) !== topOf(line)) continue;
      // Most of the one or of the other: else they are other words, with some that are the same.
      const isMost = (words: Word[]) =>
        letters(words) * 2 >= Math.min(letters(gone), letters(come)) && letters(words) > 0;
      // Whether they can be is seen at once, where much was written.
      if (!isMost(come.filter(({ word }) => names.has(word)))) continue;
      const pairs = common(gone, come, (a, b) => a.word === b.word);
      if (!isMost(pairs.map(([a]) => a))) continue;
      for (const [a, b] of pairs)
        a.ids.forEach((id, n) => known.set(`${id.client}:${id.clock}`, b.ids[n]));
      const paired = new Set(pairs.map(([a]) => a));
      gone = gone.filter((word) => !paired.has(word));
    }
    return known;
  }
}

/** The letter that a place was at before a change: that which begins there, or that which ends there. */
function letterAt(doc: Y.Doc, change: Rewritten, encoded: Uint8Array, ends: boolean) {
  const { type, item: id, assoc } = Y.decodeRelativePosition(encoded);
  const known = id ?? type;
  if (!known || Y.getState(doc.store, known.client) <= known.clock) return null;
  const at = Y.getItem(doc.store, known) as Y.Item | Y.GC;
  if (!(at instanceof Y.Item)) return null;
  const is = (item: Y.Item) => item.countable && change.stood(item);
  const toSide = (from: Y.Item | null, side: 'left' | 'right') => {
    let item = from;
    while (item && !is(item)) item = item[side];
    return item;
  };
  const before = (item: Y.Item | null) => {
    const found = toSide(item, 'left');
    return found && { item: found, clock: found.id.clock + found.length - 1, after: true };
  };
  const after = (item: Y.Item | null) => {
    const found = toSide(item, 'right');
    return found && { item: found, clock: found.id.clock, after: false };
  };
  if (!id) {
    // The beginning of a text, or its end.
    const text = at.content instanceof Y.ContentType ? at.content.type : null;
    let last = text?._start ?? null;
    while (last?.right) last = last.right;
    return assoc < 0 ? after(text?._start ?? null) : before(last);
  }
  const within = id.clock - at.id.clock;
  // The end of a stretch is after the last letter in it, wherever the one after that goes.
  if (ends && assoc >= 0)
    return within > 0 && is(at)
      ? { item: at, clock: id.clock - 1, after: true }
      : (before(at.left) ?? after(at));
  if (is(at)) return { item: at, clock: id.clock, after: assoc < 0 };
  return assoc < 0 ? (before(at) ?? after(at)) : (after(at) ?? before(at));
}

/** A place whose letter was written again, or its neighbour, as it is now; nothing where nothing was. */
function placeAfter(doc: Y.Doc, change: Rewritten, encoded: Uint8Array, ends: boolean) {
  try {
    const letter = letterAt(doc, change, encoded, ends);
    if (!letter) return null;
    const { item, clock, after } = letter;
    const named = Y.decodeRelativePosition(encoded).item;
    let now: Y.ID | null = Y.createID(item.id.client, clock);
    if (change.went(item)) now = change.now(item, clock);
    else if (named) {
      // The letter stays, and that which it was named by went.
      const by = Y.getItem(doc.store, named) as Y.Item | Y.GC;
      if (!(by instanceof Y.Item) || !change.went(by)) return null;
    } else return null;
    return now && Y.encodeRelativePosition(new Y.RelativePosition(null, null, now, after ? -1 : 0));
  } catch {
    return null;
  }
}

/**
 * Writes the places again whose words a change deleted and wrote anew, in the same step of undo. For a change
 * that is made here: one that comes from another copy brings its own.
 */
export function followWords(p: Project, change: Y.Transaction) {
  if (!change.local || !change.deleteSet.clients.size || change.origin === p.undoManager) return;
  const written = new Rewritten(change);
  const all: [Y.Map<unknown>, string, Record<string, unknown>][] = [];
  const look = (map: Y.Map<unknown>, key: string) => {
    const value = map.get(key);
    if (!value || typeof value !== 'object') return;
    const ends = (['from', 'to'] as const).flatMap((end) => {
      const place = (value as Record<string, unknown>)[end];
      const now =
        place instanceof Uint8Array ? placeAfter(p.doc, written, place, end === 'to') : null;
      return now ? [[end, now] as const] : [];
    });
    if (ends.length) all.push([map, key, { ...value, ...Object.fromEntries(ends) }]);
  };
  for (const type of change.changedParentTypes.keys()) {
    if ((type.parent as unknown) !== p.yNodes || !type._item?.parentSub) continue;
    const element = type._item.parentSub;
    const node = type as unknown as Y.Map<unknown>;
    for (const key of node.keys()) if (key.startsWith(ADJUSTED)) look(node, key);
    for (const thread of p.yComments.values())
      if (thread.get('element') === element) look(thread, 'passage');
  }
  if (all.length)
    p.doc.transact(() => all.forEach(([map, key, value]) => map.set(key, value)), change.origin);
}
