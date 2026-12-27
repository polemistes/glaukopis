/**
 * What is accepted of a change, in the terms of the history (the
 * contract in `history/types.ts`): stretches of a block of text, as
 * relative positions, and the items that are to be seen in them.
 *
 * They are found in the document that is worked in, as it stands, by the
 * items the change is made of, and hold no other: neither what someone else
 * deleted beside it, nor what it was written among in Yjs, whose order is
 * not that of the text where a part of it was written anew
 * (`history/written-anew.ts`). A block that is new, or gone, is accepted whole.
 */

import * as Y from 'yjs';
import { findItem, wordId } from '$lib/history/moments';
import type { Accepted, Items, Piece, Place, Run } from '$lib/history/types';
import type { Stretch } from './grouping';

/** The block of a text a place names, in the name or the text of an element. */
export function blockAt(fragment: Y.XmlFragment | null, place: Place): Y.XmlElement | null {
  const at = nodeAt(fragment, place);
  // An image and a table as a whole have no text of their own.
  return at?.nodeName === 'tabular' || at?.nodeName === 'figure' ? null : at;
}

/** The node a place names, as it stands in the tree of blocks: a figure or a table as a whole. */
export function nodeAt(fragment: Y.XmlFragment | null, place: Place): Y.XmlElement | null {
  if (!fragment) return null;
  // The name of an element is one line.
  const path = place.part === 'title' && !place.path.length ? [0] : place.path;
  let at: Y.XmlFragment = fragment;
  for (let i = 0; i < path.length; i++) {
    const step = path[i];
    if (step === 'note') {
      const k = path[++i];
      const notes = at
        .toArray()
        .filter((c): c is Y.XmlElement => c instanceof Y.XmlElement && c.nodeName === 'footnote');
      const note = typeof k === 'number' ? notes[k] : undefined;
      if (!note) return null;
      at = note;
      continue;
    }
    if (typeof step !== 'number' || step < 0 || step >= at.length) return null;
    const child = at.get(step);
    if (!(child instanceof Y.XmlElement)) return null;
    at = child;
  }
  return at instanceof Y.XmlElement ? at : null;
}

/** A unit of a block: a sign of its text, or what is said of the signs beside it, as formatting is. */
interface Unit {
  client: number;
  clock: number;
  /**
   * A letter, or a thing in the text that is no text (a citation, a formula, a note), as the history
   * counts them (U+FFFC); what formats the signs after it; or what is said of the thing before it.
   */
  kind: 'sign' | 'format' | 'said';
  /** Whether it is there, and not deleted. */
  stands: boolean;
}

/**
 * The units of a block in the order they stand, every one counted, those
 * deleted among them, by the item each is (`client:clock`): the order the
 * history's units have, finer. `whole` is false where a part of the block
 * is gone from this copy (a text deleted whose items were collected), so
 * that not every unit can be counted.
 */
interface Order {
  index: Map<string, number>;
  units: Unit[];
  /** Of each text in the block, its first unit and the one after its last. */
  texts: Map<Y.XmlText, [number, number]>;
  whole: boolean;
}

function orderOf(block: Y.XmlElement): Order {
  const order: Order = { index: new Map(), units: [], texts: new Map(), whole: true };
  const push = (item: Y.Item, kind: Unit['kind']) => {
    const { client, clock } = item.id;
    for (let i = 0; i < item.length; i++) {
      order.index.set(`${client}:${clock + i}`, order.units.length);
      order.units.push({ client, clock: clock + i, kind, stands: !item.deleted });
    }
  };
  for (let child = block._start; child !== null; child = child.right) {
    const type = child.content instanceof Y.ContentType ? child.content.type : null;
    if (type instanceof Y.XmlText) {
      const first = order.units.length;
      for (let item = type._start; item !== null; item = item.right)
        push(item, item.content instanceof Y.ContentFormat ? 'format' : 'sign');
      order.texts.set(type, [first, order.units.length]);
      continue;
    }
    // A thing in the text that is no text; or, deleted and collected, what
    // may have been a text, whose own units are no longer here to count.
    if (!type) order.whole = false;
    push(child, 'sign');
    // What is said of it, as it is and as it was said before.
    for (const said of (type as Y.XmlElement | null)?._map.values() ?? [])
      for (let item: Y.Item | null = said; item !== null; item = item.left) push(item, 'said');
  }
  return order;
}

/** Items as the history counts them: for each copy, the ranges of their clocks. */
export function itemsOf(entries: { client: number; clock: number }[]): Items {
  const byClient = new Map<number, number[]>();
  for (const e of entries) {
    const list = byClient.get(e.client);
    if (list) list.push(e.clock);
    else byClient.set(e.client, [e.clock]);
  }
  const out: Items = {};
  for (const [client, clocks] of byClient) {
    clocks.sort((a, b) => a - b);
    const ranges: [number, number][] = [];
    for (const c of clocks) {
      const last = ranges[ranges.length - 1];
      if (last && c === last[1]) last[1] = c + 1;
      else if (!last || c >= last[1]) ranges.push([c, c + 1]);
    }
    out[client] = ranges;
  }
  return out;
}

/** The items of some pieces, all together. */
export function itemsOfPieces(pieces: Piece[]): Items {
  const out: Items = {};
  for (const p of pieces) {
    for (const [client, ranges] of Object.entries(p.items)) {
      const c = Number(client);
      (out[c] ??= []).push(...ranges.map((r) => [r[0], r[1]] as [number, number]));
    }
  }
  for (const ranges of Object.values(out)) ranges.sort((a, b) => a[0] - b[0]);
  return out;
}

const encode = Y.encodeRelativePosition;

/** Before an item, or with an `assoc` below nought after it. */
const at = (client: number, clock: number, assoc: number): Uint8Array =>
  encode(Y.createRelativePositionFromJSON({ item: { client, clock }, assoc }));

/** The items of a block as it stands, all of them: its signs, and what is said of them. */
const standing = (block: Y.XmlElement): Items =>
  itemsOf(orderOf(block).units.filter((unit) => unit.stands));

/** A block accepted as it stands, whole: what is written in it later, at its edges too, is new. */
export const acceptBlock = (block: Y.XmlElement, place: Place): Accepted => ({
  place,
  from: encode(Y.createRelativePositionFromTypeIndex(block, 0, -1)),
  to: encode(Y.createRelativePositionFromTypeIndex(block, block.length, 0)),
  visible: standing(block),
});

/**
 * Items of a block accepted as they stand now: those that are there, and those that are gone as gone.
 * What stands among them and is not one of them is left out, though it is deleted and not to be seen:
 * it may be of another change, which has not been looked at.
 */
export function acceptRuns(block: Y.XmlElement, place: Place, runs: Run[]): Accepted[] {
  const { units, index } = orderOf(block);
  const mine = new Set<number>();
  const out: Accepted[] = [];
  for (const [client, clock, length] of runs) {
    const known = Array.from({ length }, (_, i) => index.get(`${client}:${clock + i}`));
    if (known.every((n) => n !== undefined)) for (const n of known) mine.add(n);
    // Collected in this copy, with the text it was in; the history has it still.
    else
      out.push({
        place,
        from: at(client, clock, 0),
        to: at(client, clock + length - 1, -1),
        visible: {},
      });
  }
  const last = (n: number) => {
    while (n + 1 < units.length && units[n + 1].kind !== 'sign') n++;
    return n;
  };
  const sorted = [...mine].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length;) {
    let end = i;
    while (end + 1 < sorted.length && sorted[end + 1] <= last(sorted[end]) + 1) end++;
    // What formats the signs at the edges is taken in, as the history takes it.
    let from = sorted[i];
    while (from > 0 && units[from - 1].kind === 'format') from--;
    const all = units.slice(from, last(sorted[end]) + 1);
    const to = all.filter((unit) => unit.kind !== 'said').at(-1)!;
    out.push({
      place,
      from: at(units[from].client, units[from].clock, 0),
      to: at(to.client, to.clock, -1),
      visible: itemsOf(all.filter((unit) => unit.stands)),
    });
    i = end + 1;
  }
  return out;
}

/** The lines of text that a block has in it, itself among them, with their notes; none of one that is gone. */
export function linesOf(doc: Y.Doc, word: string): Y.XmlElement[] {
  const id = wordId(word);
  const item = id && findItem(doc, id);
  const within = (block: unknown): Y.XmlElement[] =>
    block instanceof Y.XmlElement
      ? [
          ...(['paragraph', 'title', 'footnote'].includes(block.nodeName) ? [block] : []),
          ...block.toArray().flatMap(within),
        ]
      : [];
  return item && !item.deleted && item.content instanceof Y.ContentType
    ? within(item.content.type)
    : [];
}

/** What a stretch is made of, in the block as it stands: its signs there, and what was taken out of it. */
export function runsOf(block: Y.XmlElement, stretch: Pick<Stretch, 'now' | 'pieces'>): Run[] {
  const signs = orderOf(block).units.filter((unit) => unit.stands && unit.kind === 'sign');
  const runs: Run[] = [];
  for (const { client, clock } of signs.slice(stretch.now.from, stretch.now.to)) {
    const end = runs[runs.length - 1];
    if (end && end[0] === client && end[1] + end[2] === clock) end[2]++;
    else runs.push([client, clock, 1]);
  }
  for (const piece of stretch.pieces) {
    if (piece.status === 'removed') runs.push(...piece.runs);
    if (piece.was) runs.push(...piece.was);
  }
  return runs;
}

/**
 * What is accepted of a stretch of a block as it stands. Where the block is no longer there it is
 * accepted as gone, whole; where it had nothing in it either, there is nothing to accept.
 */
export function acceptStretch(
  block: Y.XmlElement | null,
  stretch: Pick<Stretch, 'passage' | 'pieces' | 'now' | 'whole'>,
): Accepted[] {
  const { place, block: word } = stretch.passage;
  if (block)
    return stretch.whole
      ? [acceptBlock(block, place)]
      : acceptRuns(block, place, runsOf(block, stretch));
  return stretch.pieces.length ? [acceptGone(word, place)] : [];
}

/** A block that is no longer there, accepted as gone. */
export function acceptGone(word: string, place: Place): Accepted {
  const type = wordId(word);
  const edge = (assoc: number) => encode(Y.createRelativePositionFromJSON({ type, assoc }));
  return { place, from: edge(-1), to: edge(0), visible: {} };
}

/** The text of a block as it is, with each thing in it that is no text as U+FFFC: to compare with what the history said. */
export function textOf(block: Y.XmlElement): string {
  let out = '';
  for (let child = block._start; child !== null; child = child.right) {
    if (child.deleted || !(child.content instanceof Y.ContentType)) continue;
    const type = child.content.type;
    if (type instanceof Y.XmlText) {
      for (let item = type._start; item !== null; item = item.right) {
        if (item.deleted) continue;
        if (item.content instanceof Y.ContentString) out += item.content.str;
        else if (item.content instanceof Y.ContentEmbed) out += '￼';
      }
    } else out += '￼';
  }
  return out;
}

// ---- what is kept of many acceptances ----

/** A relative position as the block it is in and a place among the units of the block. */
function placeOf(
  doc: Y.Doc,
  encoded: Uint8Array,
  orders: Map<Y.XmlElement, Order>,
): { block: Y.XmlElement; index: number } | null {
  let rpos: Y.RelativePosition;
  try {
    rpos = Y.decodeRelativePosition(encoded);
  } catch {
    return null;
  }
  const order = (block: Y.XmlElement) => {
    let found = orders.get(block);
    if (!found) orders.set(block, (found = orderOf(block)));
    return found;
  };
  if (rpos.item) {
    const item = findItem(doc, rpos.item);
    const parent = item?.parent;
    const block = parent instanceof Y.XmlText ? parent.parent : parent;
    if (!(block instanceof Y.XmlElement)) return null;
    const { index, units } = order(block);
    let at = index.get(`${rpos.item.client}:${rpos.item.clock}`);
    if (at === undefined) return null;
    // After a thing in the text is after what is said of it.
    if (rpos.assoc < 0) while (units[++at]?.kind === 'said');
    return { block, index: at };
  }
  if (!rpos.type) return null;
  const item = findItem(doc, rpos.type);
  const type = item?.content instanceof Y.ContentType ? item.content.type : null;
  if (type instanceof Y.XmlText) {
    const block = type.parent;
    if (!(block instanceof Y.XmlElement)) return null;
    const [first, end] = order(block).texts.get(type) ?? [0, 0];
    return { block, index: rpos.assoc >= 0 ? end : first };
  }
  if (!(type instanceof Y.XmlElement)) return null;
  return { block: type, index: rpos.assoc >= 0 ? order(type).units.length : 0 };
}

/** Where an accepted stretch lies: its block, and from its first unit to the one after its last. */
function lying(doc: Y.Doc, a: Accepted, orders: Map<Y.XmlElement, Order>) {
  const from = placeOf(doc, a.from, orders);
  const to = placeOf(doc, a.to, orders);
  if (!from || !to || from.block !== to.block) return null;
  return { block: from.block, from: from.index, to: to.index };
}

/**
 * What is kept of the stretches a person has accepted, when they accept
 * more: the entries kept (`kept`, in the order they are kept, null for
 * what is no entry) and those added now. Without this the entries only
 * grew, one for each decision, for as long as anything was left to review.
 *
 * Of each block in which something is added: where every unit of the
 * block can be counted and the moment reviewed from is known, all the
 * entries of the block become one, from the first to the end of the last,
 * which holds to be seen what the comparison would have taken from them
 * (from the one accepted last that holds a unit, as the history reads
 * them) and, between them, what the moment saw: the comparison is the
 * same, now and later. Otherwise an entry whose stretch lies within one
 * added is replaced by it, which hides it wholly. An entry that cannot be
 * found in the text is left as it is.
 *
 * The indices of `kept` to take away, and the entries to add.
 */
export function combine(
  doc: Y.Doc,
  moment: Uint8Array | null,
  kept: (Accepted | null)[],
  added: Accepted[],
): { removed: number[]; added: Accepted[] } {
  const orders = new Map<Y.XmlElement, Order>();
  let snapshot: Y.Snapshot | null = null;
  try {
    snapshot = moment ? Y.decodeSnapshot(moment) : null;
  } catch {
    snapshot = null;
  }
  type Entry = { accepted: Accepted; kept: number | null; at: ReturnType<typeof lying> };
  const entries: Entry[] = kept.map((a, i) => ({
    accepted: a!,
    kept: i,
    at: a ? lying(doc, a, orders) : null,
  }));
  const fresh: Entry[] = added.map((a) => ({ accepted: a, kept: null, at: lying(doc, a, orders) }));
  const gone = new Set<Entry>();
  const made: Accepted[] = [];
  const blocks = new Set(fresh.map((e) => e.at?.block).filter((b) => !!b));
  for (const block of blocks) {
    const order = orders.get(block!)!;
    const all = [...entries, ...fresh].filter((e) => e.at?.block === block);
    // One alone is kept as it was accepted.
    if (all.length < 2) continue;
    if (order.whole && snapshot) {
      const lo = all.reduce((m, e) => Math.min(m, e.at!.from), Infinity);
      const hi = all.reduce((m, e) => Math.max(m, e.at!.to), -Infinity);
      const sv = snapshot.sv;
      const ds = snapshot.ds;
      const seen: { client: number; clock: number }[] = [];
      for (let i = lo; i < hi; i++) {
        const unit = order.units[i];
        let holder: Entry | undefined;
        for (let k = all.length - 1; k >= 0 && !holder; k--)
          if (i >= all[k].at!.from && i < all[k].at!.to) holder = all[k];
        const was = holder
          ? hasItem(holder.accepted.visible, unit.client, unit.clock)
          : (sv.get(unit.client) ?? 0) > unit.clock &&
            !Y.isDeleted(ds, Y.createID(unit.client, unit.clock));
        if (was) seen.push(unit);
      }
      const first = all.find((e) => e.at!.from === lo)!;
      const last = all.find((e) => e.at!.to === hi)!;
      made.push({
        place: fresh.filter((e) => e.at?.block === block).at(-1)!.accepted.place,
        from: first.accepted.from,
        to: last.accepted.to,
        visible: itemsOf(seen),
      });
      for (const e of all) gone.add(e);
      continue;
    }
    // Each added hides wholly what lies within it and was accepted before it.
    all.forEach((e, k) => {
      for (const later of all.slice(k + 1))
        if (later.kept === null && later.at!.from <= e.at!.from && e.at!.to <= later.at!.to) {
          gone.add(e);
          return;
        }
    });
  }
  return {
    removed: entries.filter((e) => gone.has(e)).map((e) => e.kept!),
    added: [...fresh.filter((e) => !gone.has(e)).map((e) => e.accepted), ...made],
  };
}

/** Whether items hold the one a copy made at a clock. */
function hasItem(items: Items, client: number, clock: number): boolean {
  return (items[client] ?? []).some(([from, to]) => clock >= from && clock < to);
}
