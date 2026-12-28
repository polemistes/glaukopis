/**
 * The engine of the history: the history of a project played into
 * a document that keeps what was deleted, and what it answers. It runs in a
 * worker (`engine.worker.ts`), so that the window never stands still; the
 * tests use it as it is.
 *
 * Each record of the history is applied in transactions of its own, and what
 * they did is noted: what was made (for each copy, the clocks from and to)
 * and what was deleted. The moment after a record is then the state vector of
 * all that was made up to it and all that was deleted: a snapshot of Yjs,
 * which every copy of the project understands alike.
 *
 * What the engine answers that would change the project it answers as edits
 * (`Edit`): what a block of text is to be made, as ProseMirror's JSON, which
 * the window makes it in the document that is worked in.
 */

import * as Y from 'yjs';
import {
  atSnapshot,
  attributesAt,
  findItem,
  idWord,
  NOW,
  split,
  splitAt,
  children,
  keysOf as keysOfMap,
  saidOf,
  valueAt,
  type At,
} from './moments';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyType = Y.AbstractType<any>;
import { isOfNumbering } from '$lib/project/model/numberings-kept';
import { saysSame } from '$lib/project/model/numberings-read';
import { PROJECT } from '$lib/project/model/types';
import {
  branchOf,
  has,
  idleStretches,
  readBranch,
  readPieces,
  thingOf,
  tidyItems,
  treeAt,
  units,
  wasThere,
  type Override,
  type Unit,
  type Who,
} from './reading';
import type { HistoryRecord, RecordKind } from './records';
import {
  blockOf,
  itemsIn,
  marksJSON,
  takingBack,
  takingObjectBack,
  type Compared,
} from './taking-back';
import type {
  Accepted,
  BranchChanges,
  Items,
  Moment,
  Named,
  ObjectChange,
  Person,
  Reference,
  Run,
  Session,
  Taken,
  Version,
} from './types';

type DeleteSet = ReturnType<typeof Y.createDeleteSet>;

/** What applying some changes did. */
interface Effect {
  /** For each copy, the clocks of what was made: from, and to. */
  made: Map<number, [number, number]>;
  deleted: DeleteSet[];
}

/** A record of the history, with what it did. */
export interface Kept {
  kind: RecordKind;
  here: boolean;
  time: number;
  until: number;
  made: Map<number, [number, number]>;
  deleted: DeleteSet;
  added: number;
  removed: number;
  /**
   * Whether all it made and deleted is in the chat, in who has read it or in
   * the reactions to it, or among who deleted what:
   * no change to the work, and no session of its own.
   */
  aside: boolean;
  /** Where it is in the store on disk; nothing for what was written while it was looked at. */
  stored: boolean;
  /** The change itself, of what is in the store: to be merged with others. */
  update?: Uint8Array;
}

/** ProseMirror's JSON of a node. */
export interface NodeJSON {
  type: string;
  attrs?: Record<string, unknown>;
  content?: NodeJSON[];
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
}

/**
 * What becomes of a part of a line, its parts one after another in the order they are read: a stretch
 * that stands is left, goes, or has other marks or says something else; and what is made is put in
 * between them, for what was there and is gone (`was`).
 */
export type Put =
  | { kind: 'keep'; runs: Run[] }
  | { kind: 'drop'; runs: Run[] }
  | {
      kind: 'say';
      runs: Run[];
      marks?: Record<string, unknown>;
      attrs?: Record<string, unknown>;
    }
  | { kind: 'make'; node: NodeJSON; was: Run[] };

/**
 * What is to be done to the document that is worked in. A block is known by
 * its item (`client:clock`). A block that is gone is made anew where it
 * stood: in its container (a block, or the name or text of an element),
 * before what stood after it.
 */
export type Edit =
  /** With `attrs`, what is said of the block as well, each as given, or nothing; without `puts` that alone. */
  | { kind: 'line'; block: string; puts: Put[]; attrs?: Record<string, unknown> }
  | {
      kind: 'insert';
      container: { block: string } | { element: string; part: 'title' | 'body' };
      /** The item of the block that is gone, which still stands in the list where it stood. */
      at: string;
      node: NodeJSON;
    }
  | { kind: 'delete'; block: string }
  /** The name or the text of an element made what `node` (a document) says. */
  | { kind: 'fragment'; element: string; part: 'title' | 'body'; node: NodeJSON }
  /** An element that is gone made anew, under its own id, with what it held. */
  | {
      kind: 'element';
      element: string;
      values: Record<string, unknown>;
      title: NodeJSON;
      body: NodeJSON;
    }
  /** An element put back under what it stood under, where it stood. */
  | { kind: 'place'; element: string; parent: string; order: string }
  /** What is said of an element that stands, under some keys: each as given, or nothing. */
  | { kind: 'said'; element: string; values: Record<string, unknown> }
  /** An element that was not there, taken away. */
  | { kind: 'remove'; element: string };

/** What taking a change back is: what is to be done, and the lines of text that are made anew by it, each as `client:clock`. */
export interface TakenBack {
  edits: Edit[];
  gone: string[];
}

/** A moment as the window names it: after a record of the history, or a snapshot. */
export type When = number | Uint8Array;

/** A session is a person's until they pause this long, in milliseconds. */
export const PAUSE = 10 * 60 * 1000;

const OVERRIDE_NONE = new Map();

/** A position that names an item this copy has not yet got. */
const UNKNOWN = Symbol('unknown');
type Unknown = typeof UNKNOWN;

export class Engine {
  readonly doc = new Y.Doc({ gc: false });
  readonly records: Kept[] = [];
  readonly #users: Y.Map<Y.Map<unknown>>;
  readonly #pud: Y.PermanentUserData;
  /** The person who works here. */
  me: string | null = null;
  #capture: Effect | null = null;
  /** Changes followed as they were made, until the batch they are in is written. */
  #following: { effect: Effect; here: boolean }[] = [];
  /**
   * Snapshots of moments, by the record they follow, once they have been
   * made. Records are only ever added after the last, so a moment once made
   * stands for as long as the engine does.
   */
  #snapshots = new Map<number, Y.Snapshot>();
  /**
   * Why the history cannot be read, where a record of it could not be
   * applied: every question is answered with it. What came after
   * that record would be played over a document that lacks it, and show text
   * that never was; so the history is not shown at all rather than shown
   * wrong, and the panel says why.
   */
  damaged: string | null = null;

  constructor() {
    this.#users = this.doc.getMap('users');
    this.#pud = new Y.PermanentUserData(this.doc, this.#users);
    this.doc.on('afterTransaction', (transaction: Y.Transaction) => {
      // Yjs tidies the formatting of text that came from elsewhere by
      // deleting what it finds twice, as changes of this document's own.
      // Here nothing is to be changed that was not changed in the project.
      (transaction as unknown as { _needFormattingCleanup: boolean })._needFormattingCleanup =
        false;
      const effect = this.#capture;
      if (!effect) return;
      for (const [client, clock] of transaction.afterState) {
        const before = transaction.beforeState.get(client) ?? 0;
        if (clock <= before) continue;
        const range = effect.made.get(client);
        if (range) range[1] = Math.max(range[1], clock);
        else effect.made.set(client, [before, clock]);
      }
      if (transaction.deleteSet.clients.size) effect.deleted.push(transaction.deleteSet);
    });
  }

  /** Applies a change, and tells what it did; what cannot be applied throws. */
  #apply(update: Uint8Array): Effect {
    const effect: Effect = { made: new Map(), deleted: [] };
    this.#capture = effect;
    try {
      Y.applyUpdate(this.doc, update);
    } finally {
      this.#capture = null;
    }
    return effect;
  }

  /** Fails a question where the history could not be read. */
  #sound() {
    if (this.damaged) throw new Error(this.damaged);
  }

  #keep(effects: Effect[], record: Omit<Kept, 'made' | 'deleted' | 'added' | 'removed' | 'aside'>) {
    const made = new Map<number, [number, number]>();
    const deleted: DeleteSet[] = [];
    for (const e of effects) {
      for (const [client, [from, to]] of e.made) {
        const range = made.get(client);
        if (range) {
          range[0] = Math.min(range[0], from);
          range[1] = Math.max(range[1], to);
        } else made.set(client, [from, to]);
      }
      deleted.push(...e.deleted);
    }
    const ds = deleted.length === 1 ? deleted[0] : Y.mergeDeleteSets(deleted);
    const kept: Kept = { ...record, made, deleted: ds, added: 0, removed: 0, aside: false };
    kept.added = this.#signsMade(made);
    kept.removed = this.#signsDeleted(ds);
    kept.aside = this.#aside(made, ds);
    this.records.push(kept);
    return kept;
  }

  /**
   * Reads the history as it is on disk. A record that cannot be applied ends
   * the reading, and the engine is `damaged`: see there.
   */
  load(records: HistoryRecord[]) {
    for (const [i, r] of records.entries()) {
      let effect: Effect;
      try {
        effect = this.#apply(r.update);
      } catch (error) {
        const when = r.time > 0 ? `, written ${new Date(r.time).toISOString()},` : '';
        const cause = error instanceof Error ? error.message : String(error);
        this.damaged = `change ${i + 1} of ${records.length} of the history${when} could not be applied: ${cause}`;
        console.error(this.damaged, error);
        return;
      }
      this.#keep([effect], {
        kind: r.kind,
        here: r.here,
        time: r.time,
        until: r.until,
        stored: true,
        update: r.update,
      });
    }
  }

  /** A change made in the project since it was read, as it is made. */
  change(update: Uint8Array, here: boolean) {
    // A change the project itself has applied is not refused here unless
    // something is very wrong; if it is, the history is not to be trusted
    // from then on, and says so.
    let effect: Effect;
    try {
      effect = this.#apply(update);
    } catch (error) {
      const cause = error instanceof Error ? error.message : String(error);
      this.damaged ??= `a change made while the history was followed could not be applied: ${cause}`;
      console.error(this.damaged, error);
      effect = { made: new Map(), deleted: [] };
    }
    this.#following.push({ effect, here });
  }

  /** A batch of the changes followed has been written: it is a record of the history. */
  written(time: number, here: boolean, changes: number) {
    const taken = this.#following.splice(0, changes).map((f) => f.effect);
    // Changes that were read with the history already did nothing again.
    if (taken.every((e) => !e.made.size && !e.deleted.length)) return;
    this.#keep(taken, { kind: 'change', here, time, until: time, stored: false });
  }

  // =====================================================================
  // Who is who
  // =====================================================================

  readonly who: Who = {
    maker: (client) => this.#pud.getUserByClientId(client) ?? null,
    deleter: (id) => this.#pud.getUserByDeletedId(id) ?? null,
  };

  people(): Person[] {
    this.#sound();
    const out: Person[] = [];
    for (const [id, user] of this.#users) {
      const name = user instanceof Y.Map ? user.get('name') : null;
      out.push({ id, name: typeof name === 'string' ? name : '' });
    }
    return out;
  }

  /** Whose a record is: this person's, where it was made here; otherwise, who made most of it, or deleted in it. */
  personOf(record: Kept): string | null {
    if (record.here && this.me && record.kind === 'change') return this.me;
    let most = 0;
    let person: string | null = null;
    for (const [client, [from, to]] of record.made) {
      const who = this.who.maker(client);
      if (who && to - from > most) {
        most = to - from;
        person = who;
      }
    }
    if (person) return person;
    for (const [client, list] of record.deleted.clients) {
      const first = list[0];
      if (first) return this.who.deleter(Y.createID(client, first.clock));
    }
    return record.here ? this.me : null;
  }

  // =====================================================================
  // Moments
  // =====================================================================

  /**
   * The snapshot of the moment after a record: made from the nearest moment
   * before it that is known, so that asking for the moments one after
   * another (the sessions of the review, the versions of a stretch) costs
   * each only the records between.
   */
  snapshot(record: number): Y.Snapshot {
    this.#sound();
    if (!this.records.length) return Y.createSnapshot(Y.createDeleteSet(), new Map());
    const index = Math.max(0, Math.min(record, this.records.length - 1));
    const known = this.#snapshots.get(index);
    if (known) return known;
    let from = -1;
    for (const i of this.#snapshots.keys()) if (i < index && i > from) from = i;
    const base = this.#snapshots.get(from);
    const sv = new Map<number, number>(base?.sv ?? []);
    const deleted: DeleteSet[] = base ? [base.ds] : [];
    for (let i = from + 1; i <= index; i++) {
      const r = this.records[i];
      for (const [client, [, to]] of r.made) sv.set(client, Math.max(sv.get(client) ?? 0, to));
      if (r.deleted.clients.size) deleted.push(r.deleted);
    }
    const snapshot = Y.createSnapshot(Y.mergeDeleteSets(deleted), sv);
    this.#snapshots.set(index, snapshot);
    return snapshot;
  }

  moment(record: number): Moment {
    this.#sound();
    const r = this.records[Math.max(0, Math.min(record, this.records.length - 1))];
    return { snapshot: Y.encodeSnapshot(this.snapshot(record)), time: r?.until ?? Date.now() };
  }

  now(): Moment {
    this.#sound();
    return { snapshot: Y.encodeSnapshot(Y.snapshot(this.doc)), time: Date.now() };
  }

  begins(): Moment {
    this.#sound();
    return this.moment(0);
  }

  sessions(): Session[] {
    this.#sound();
    const out: Session[] = [];
    this.records.forEach((r, i) => {
      if (r.kind !== 'start' && ((!r.made.size && !r.deleted.clients.size) || r.aside)) return;
      const person = r.kind === 'start' ? null : this.personOf(r);
      const last = out[out.length - 1];
      if (
        last &&
        r.kind !== 'start' &&
        this.records[last.first].kind !== 'start' &&
        last.person === person &&
        r.time - last.until < PAUSE
      ) {
        last.last = i;
        last.until = r.until;
        last.added += r.added;
        last.removed += r.removed;
        last.merged ||= r.kind === 'merged';
        return;
      }
      out.push({
        first: i,
        last: i,
        person,
        time: r.time,
        until: r.until,
        added: r.added,
        removed: r.removed,
        merged: r.kind === 'merged',
      });
    });
    return out;
  }

  named(): Named[] {
    this.#sound();
    const out: Named[] = [];
    for (const [id, value] of this.doc.getMap('moments')) {
      const v = value as { name?: unknown; time?: unknown; by?: unknown; snapshot?: unknown };
      if (!(v.snapshot instanceof Uint8Array) || typeof v.name !== 'string') continue;
      out.push({
        id,
        name: v.name,
        moment: { snapshot: v.snapshot, time: typeof v.time === 'number' ? v.time : 0 },
        by: typeof v.by === 'string' ? v.by : null,
      });
    }
    return out.sort((a, b) => a.moment.time - b.moment.time);
  }

  /**
   * After which record a moment comes, as one that was given a name: the last of those from the beginning on that are
   * all in it. Nothing, where the history begins after it, so that it cannot be looked at.
   */
  recordOf(moment: Uint8Array): number | null {
    this.#sound();
    const { sv, ds } = Y.decodeSnapshot(moment);
    const inIt = (r: Kept) =>
      [...r.made].every(([client, [, to]]) => to <= (sv.get(client) ?? 0)) &&
      [...r.deleted.clients].every(([client, ranges]) =>
        ranges.every(({ clock }) => Y.isDeleted(ds, Y.createID(client, clock))),
      );
    const after = this.records.findIndex((r) => !inIt(r));
    const last = (after < 0 ? this.records.length : after) - 1;
    return last < 0 ? null : last;
  }

  // =====================================================================
  // Comparing
  // =====================================================================

  /**
   * What was accepted, by the block it is in, as positions among its units;
   * and, given the moment compared with, which of the entries accept
   * nothing any more (their indices in `accepted`): those whose text is as
   * the moment had it, and those that stand for nowhere, which change
   * nothing in any comparison. An entry that names what this copy has not
   * yet got is neither.
   */
  #overrides(accepted: Accepted[], transaction: Y.Transaction, before?: At) {
    for (const a of accepted) splitAt(transaction, a.visible);
    // Every split first: a split made for one position would move the
    // places found before it for another.
    const decoded = accepted.map(
      (a) => [this.#split(a.from, transaction), this.#split(a.to, transaction)] as const,
    );
    const lists = new Map<Y.XmlElement, Unit[]>();
    const blocks = new Map<string, { block: Y.XmlElement; list: Override[]; entries: number[] }>();
    const idle: number[] = [];
    let unknown = false;
    decoded.forEach(([f, t], i) => {
      if (f === UNKNOWN || t === UNKNOWN) {
        unknown = true;
        return;
      }
      const from = f && this.#locate(f, lists);
      const to = t && this.#locate(t, lists);
      if (!from || !to || from.block !== to.block) {
        idle.push(i);
        return;
      }
      const word = idWord(from.block._item!.id);
      const kept = blocks.get(word) ?? { block: from.block, list: [], entries: [] };
      kept.list.push({ from: from.index, to: to.index, visible: accepted[i].visible });
      kept.entries.push(i);
      blocks.set(word, kept);
    });
    // Which accept nothing is told against all the others: not while one
    // of them cannot be placed yet, which may be in the same block.
    if (before && !unknown)
      for (const { block, list, entries } of blocks.values()) {
        // That a new block is accepted is said by there being something accepted in it.
        const item = block._item!;
        if (!item.deleted && !before.seen(item)) continue;
        for (const k of idleStretches(block, list, before)) idle.push(entries[k]);
      }
    return {
      overrides: new Map([...blocks].map(([word, { list }]) => [word, list])),
      idle: idle.sort((x, y) => x - y),
    };
  }

  /**
   * A relative position decoded, with the items split where it falls, so
   * that a unit begins there (and ends there, of one after it). Nothing
   * where it does not decode (an empty one, which an earlier version could
   * store: it stands for nowhere, and fails no working-out); UNKNOWN where
   * it names an item this copy has not yet got.
   */
  #split(encoded: Uint8Array, transaction: Y.Transaction): Y.RelativePosition | null | Unknown {
    let rpos: Y.RelativePosition;
    try {
      rpos = Y.decodeRelativePosition(encoded);
    } catch {
      return null;
    }
    const named = rpos.item ?? rpos.type;
    if (named && Y.getState(this.doc.store, named.client) <= named.clock) return UNKNOWN;
    if (rpos.item) {
      const { client, clock } = rpos.item;
      Y.getItemCleanStart(transaction, Y.createID(client, clock));
      if (rpos.assoc < 0 && clock + 1 < Y.getState(this.doc.store, client))
        Y.getItemCleanStart(transaction, Y.createID(client, clock + 1));
    }
    return rpos;
  }

  /** Where a decoded position stands among the units of its block, the lists of units kept in `lists`. */
  #locate(
    rpos: Y.RelativePosition,
    lists: Map<Y.XmlElement, Unit[]>,
  ): { block: Y.XmlElement; index: number; units: Unit[] } | null {
    let type: Y.AbstractType<unknown> | null = null;
    let target: Y.Item | null = null;
    if (rpos.item) {
      target = findItem(this.doc, rpos.item);
      type = (target?.parent as Y.AbstractType<unknown>) ?? null;
    } else if (rpos.type) {
      const item = findItem(this.doc, rpos.type);
      type = item?.content instanceof Y.ContentType ? item.content.type : null;
    }
    if (!type) return null;
    const block = (type instanceof Y.XmlText ? type.parent : type) as Y.XmlElement | null;
    if (!(block instanceof Y.XmlElement)) return null;
    let list = lists.get(block);
    if (!list) {
      list = units(block);
      lists.set(block, list);
    }
    let index: number;
    if (target) {
      const at = list.findIndex((u) => u.item === target);
      if (at < 0) return null;
      index = at + (rpos.assoc < 0 ? 1 : 0);
    } else if (type instanceof Y.XmlText) {
      const own = list.map((u, i) => [u, i] as const).filter(([u]) => u.text === type);
      if (rpos.assoc >= 0) index = own.length ? own[own.length - 1][1] + 1 : 0;
      else index = own.length ? own[0][1] : 0;
    } else index = rpos.assoc >= 0 ? list.length : 0;
    return { block, index, units: list };
  }

  /** What changed within an element, in it and in all under it, since a moment. */
  compare(at: string, reference: Reference, elements?: string[]): BranchChanges {
    this.#sound();
    const before = atSnapshot(Y.decodeSnapshot(reference.moment));
    let result!: BranchChanges;
    this.doc.transact((transaction) => {
      split(transaction, before);
      const { overrides, idle } = this.#overrides(reference.accepted, transaction, before);
      const reading = readBranch(this.doc, at, before, NOW, this.who, {
        elements: elements ? new Set(elements) : undefined,
        overrides,
      });
      result = {
        at,
        passages: reading.passages,
        objects: reading.objects,
        elements: reading.elements,
        idle,
      };
    });
    return result;
  }

  #at(when: When): At {
    return atSnapshot(typeof when === 'number' ? this.snapshot(when) : Y.decodeSnapshot(when));
  }

  /**
   * What taking out the history before the moment after a record would take:
   * the records, their times, and how many of the moments given (named,
   * reviewed) are before it and could no longer be looked at. Nothing,
   * where the record is not yet in the store on disk.
   */
  cut(record: number, kept: Uint8Array[]) {
    this.#sound();
    const r = this.records[record];
    if (!r || !r.stored || record < 1) return null;
    const before = kept.filter((moment) => {
      const at = this.recordOf(moment);
      return at !== null && at < record;
    }).length;
    return { count: record + 1, time: this.records[0].time, until: r.until, before };
  }

  /**
   * The project at a moment as a history begins with it: what was deleted
   * by then is not kept, as a project that is worked in does not keep it.
   */
  startAt(when: When): Uint8Array {
    this.#sound();
    const lean = new Y.Doc();
    Y.applyUpdate(lean, this.stateAt(when));
    return Y.encodeStateAsUpdate(lean);
  }

  /** The whole project as it was at a moment, as one update: to be opened as a project of its own. */
  stateAt(when: When): Uint8Array {
    this.#sound();
    const snapshot = typeof when === 'number' ? this.snapshot(when) : Y.decodeSnapshot(when);
    return Y.encodeStateAsUpdate(Y.createDocFromSnapshot(this.doc, snapshot));
  }

  /**
   * Brings an element back as it was at a moment: its name and its text,
   * and where it was gone, the element itself. Without an element, all
   * that stood under the element in view `at` then: every element as it
   * was, where it was, and those that were not there taken away. The
   * project's own element is never taken away. Of a moment at which the project
   * was as an earlier version wrote it, the window gives the project as it was then
   * in the shape of this one (`shaped`), and it is brought back so.
   */
  bringBack(at: string, element: string | null, when: When, shaped?: Uint8Array): Edit[] {
    this.#sound();
    const from = shaped ? new Y.Doc() : this.doc;
    if (shaped) Y.applyUpdate(from, shaped);
    const then = shaped ? NOW : this.#at(when);
    const edits: Edit[] = [];
    this.doc.transact((transaction) => {
      if (!shaped) split(transaction, then);
      const nodes = this.doc.getMap('nodes') as unknown as AnyType;
      const nodesThen = from.getMap('nodes') as unknown as AnyType;
      const treeThen = treeAt(from, then);
      const treeNow = treeAt(this.doc, NOW);
      const wasWithin = new Set(branchOf(treeThen, at));
      const isWithin = new Set(branchOf(treeNow, at));
      const ids = element ? [element] : keysOfBoth(nodes, nodesThen);
      for (const id of ids) {
        const was = valueAt(nodesThen, id, then);
        const is = valueAt(nodes, id, NOW);
        const wasHere = was instanceof Y.Map && wasWithin.has(id);
        const isHere = is instanceof Y.Map && isWithin.has(id);
        if (!wasHere) {
          if (isHere && !element && id !== PROJECT) edits.push({ kind: 'remove', element: id });
          continue;
        }
        const node = was as unknown as AnyType;
        const now = is as unknown as AnyType;
        const fragments = {} as Record<'title' | 'body', NodeJSON>;
        for (const part of ['title', 'body'] as const) {
          const fragment = valueAt(node, part, then);
          fragments[part] =
            fragment instanceof Y.XmlFragment ? fragmentJSON(fragment, then) : { type: 'doc' };
        }
        // Under what it stood then, as the tree of then has it: the project
        // itself, for what had no parent before the project was one tree.
        const parent = id === PROJECT ? null : (treeThen.parent.get(id) ?? PROJECT);
        if (!isHere || !isSame(is, was)) {
          const values: Record<string, unknown> = {};
          for (const key of keysOfMap(node)) {
            // What was said of a map of old is not said again.
            if (key === 'title' || key === 'body' || key === 'map' || key === 'side') continue;
            const value = valueAt(node, key, then);
            if (value !== undefined) values[key] = value;
          }
          values.parent = parent;
          edits.push({ kind: 'element', element: id, values, ...fragments });
          continue;
        }
        for (const part of ['title', 'body'] as const)
          edits.push({ kind: 'fragment', element: id, part, node: fragments[part] });
        // The numberings that it had, which its text names.
        const values = Object.fromEntries(
          keysOfBoth(now, node)
            .filter((key) => isOfNumbering(key) || key === 'numberingsOff')
            .map((key) => [key, valueAt(node, key, then) ?? null] as const)
            .filter(([key, value]) => !saysSame(value, valueAt(now, key, NOW) ?? null)),
        );
        if (Object.keys(values).length) edits.push({ kind: 'said', element: id, values });
        if (!element && parent !== null) {
          const order = valueAt(node, 'order', then);
          const parentNow = treeNow.parent.get(id) ?? PROJECT;
          if (parent !== parentNow || order !== valueAt(now, 'order', NOW))
            edits.push({
              kind: 'place',
              element: id,
              parent,
              order: typeof order === 'string' ? order : 'a0',
            });
        }
      }
    });
    return edits;
  }

  /**
   * An element and all under it at one moment, compared with another: for
   * looking at the history.
   */
  branchAt(at: string, when: When, since: When | null) {
    this.#sound();
    const after = this.#at(when);
    const before = since === null ? after : this.#at(since);
    let result!: ReturnType<typeof readBranch>;
    this.doc.transact((transaction) => {
      split(transaction, after);
      split(transaction, before);
      result = readBranch(this.doc, at, before, after, this.who, { overrides: OVERRIDE_NONE });
    });
    return result;
  }

  versions(stretch: Taken, reference: Reference): Version[] {
    this.#sound();
    const out: Version[] = [];
    this.doc.transact((transaction) => {
      const refAt = atSnapshot(Y.decodeSnapshot(reference.moment));
      split(transaction, refAt);
      const block = blockOf(this.doc, stretch.passage.block);
      if (!block) return;
      const mine = this.#within(block, stretch, transaction);
      // The records that made or deleted something in the stretch, after the reference.
      const touched: number[] = [];
      const span = units(block)
        .filter((unit) => has(mine, unit.item.id))
        .flatMap((unit) => [unit.item, ...(thingOf(unit) ? saidOf(thingOf(unit)!) : [])]);
      this.records.forEach((r, i) => {
        const hit = span.some((item) => {
          const { client, clock } = item.id;
          const made = r.made.get(client);
          if (
            made &&
            clock + item.length > made[0] &&
            clock < made[1] &&
            !refAt.made(client, clock)
          )
            return true;
          return Y.isDeleted(r.deleted, item.id) && refAt.seen(item);
        });
        if (hit) touched.push(i);
      });
      for (const i of touched) split(transaction, atSnapshot(this.snapshot(i)));
      // What was accepted is placed after every split, which would move its
      // places among the units; the stretch itself is found by its items.
      const overrides = this.#overrides(reference.accepted, transaction).overrides.get(
        idWord(block._item!.id),
      );
      const piecesOf = (before: At, after: At, first: boolean) =>
        readPieces(block, before, after, this.who, first ? (overrides ?? []) : [], undefined, mine);
      out.push({
        moment: { snapshot: reference.moment, time: 0 },
        by: [],
        pieces: piecesOf(refAt, refAt, true).map((p) => ({ ...p, status: 'same' as const })),
      });
      let previous: At = refAt;
      let first = true;
      const push = (at: At, moment: Moment) => {
        const pieces = piecesOf(previous, at, first);
        if (!pieces.some((p) => p.status !== 'same' || p.marksBefore || p.objectBefore)) return;
        const by = new Set<string>();
        for (const p of pieces) {
          if (p.by) by.add(p.by);
          if (p.marksBy) by.add(p.marksBy);
        }
        out.push({ moment, by: [...by], pieces });
        previous = at;
        first = false;
      };
      for (const i of touched) push(atSnapshot(this.snapshot(i)), this.moment(i));
      push(NOW, this.now());
    });
    return out;
  }

  // =====================================================================
  // Changing: worked out here, done in the window
  // =====================================================================

  /** Takes back a change: what was added goes, what was removed comes back. See `taking-back.ts`. */
  revert(stretches: Taken[], reference: Reference): TakenBack {
    const mine = itemsIn(stretches.flatMap((one) => one.pieces));
    return this.#taken(reference, mine, (compared) => takingBack(compared, stretches));
  }

  /** Takes back what was done with an image, an equation, a table or a break as a whole. */
  revertObject(object: ObjectChange, reference: Reference): TakenBack {
    return this.#taken(reference, {}, (compared) => takingObjectBack(compared, object));
  }

  /** Makes a stretch as it was at a moment. */
  restore(stretch: Taken, moment: Uint8Array): TakenBack {
    this.#sound();
    const block = blockOf(this.doc, stretch.passage.block);
    if (!block) return { edits: [], gone: [] };
    // All of it that is there now or was then, whether or not it is a change to what is compared with.
    const mine = this.doc.transact((transaction) => this.#within(block, stretch, transaction));
    const runs = Object.entries(mine).flatMap(([client, ranges]) =>
      ranges.map(([from, to]): Run => [Number(client), from, to - from]),
    );
    const all = [{ passage: stretch.passage, pieces: [{ ...stretch.pieces[0], runs }] }];
    return this.#taken({ moment, accepted: [] }, mine, (compared) => takingBack(compared, all));
  }

  /** Works out a taking back, with what is compared with, split where the items of what is taken back begin and end. */
  #taken(
    { moment, accepted }: Reference,
    mine: Items,
    work: (compared: Compared) => TakenBack,
  ): TakenBack {
    this.#sound();
    return this.doc.transact((transaction) => {
      const then = atSnapshot(Y.decodeSnapshot(moment));
      split(transaction, then);
      splitAt(transaction, mine);
      const { overrides } = this.#overrides(accepted, transaction);
      return work({
        doc: this.doc,
        then,
        overrides,
        was: wasThere(this.doc, then, overrides),
        who: this.who,
        justBefore: (item) => this.#justBefore(item),
      });
    });
  }

  /** The moment just before an item was deleted: that before the record that deleted it. */
  #justBefore(item: Y.Item): At {
    const index = this.records.findIndex((r) => Y.isDeleted(r.deleted, item.id));
    return index > 0 ? atSnapshot(this.snapshot(index - 1)) : NOW;
  }

  /**
   * The items of a stretch: those of its pieces, and what was written and deleted again among them or
   * beside them, which is in no piece. They are split where the stretch begins and ends.
   */
  #within(block: Y.XmlElement, stretch: Taken, transaction: Y.Transaction): Items {
    const all = itemsIn(stretch.passage.pieces);
    const mine = itemsIn(stretch.pieces);
    splitAt(transaction, all);
    splitAt(transaction, mine);
    let passed: Y.Item[] = [];
    let last = false;
    const out = { ...mine };
    const add = () => {
      for (const { id, length } of passed)
        out[id.client] = [...(out[id.client] ?? []), [id.clock, id.clock + length]];
    };
    for (const { item } of units(block)) {
      if (!has(all, item.id)) {
        passed.push(item);
        continue;
      }
      const is = has(mine, item.id);
      if (is || last) add();
      passed = [];
      last = is;
    }
    if (last || !stretch.passage.pieces.length) add();
    return tidyItems(out);
  }

  // =====================================================================
  // Keeping older history less finely
  // =====================================================================

  /**
   * Works out how older history is kept less finely: the records of each
   * hour older than `hourly` weeks merged into one, and those of each day
   * older than `daily` months. A merged record holds what was made in its
   * stretch and what was deleted; what was made and deleted within it is
   * not kept, unless a moment that is kept (`kept`: named, reviewed) shows
   * it. No stretch is merged across a kept moment. The stretches are given
   * the last first, so that they can be replaced one after another.
   */
  thin(
    now: number,
    hourly: number,
    daily: number,
    kept: Uint8Array[],
    visible: Items[] = [],
  ): { first: number; count: number; time: number; until: number; record: HistoryRecord }[] {
    this.#sound();
    const HOUR = 3_600_000;
    const DAY = 24 * HOUR;
    const hourBefore = now - hourly * 7 * DAY;
    const dayBefore = now - daily * 30 * DAY;
    const snapshots = kept.map((k) => Y.decodeSnapshot(k));
    // After which records a kept moment falls: no stretch is merged across it.
    const walls = new Set<number>();
    const sv = new Map<number, number>();
    this.records.forEach((r, i) => {
      for (const [client, [, to]] of r.made) sv.set(client, Math.max(sv.get(client) ?? 0, to));
      const next = this.records[i + 1];
      for (const s of snapshots) {
        const within = [...sv].every(([client, clock]) => clock <= (s.sv.get(client) ?? 0));
        // The next record is within the moment too where all it made and deleted is.
        const nextWithin =
          !!next &&
          [...next.made].every(([client, [, to]]) => to <= (s.sv.get(client) ?? 0)) &&
          [...next.deleted.clients].every(([client, list]) =>
            list.every(
              (d) =>
                Y.isDeleted(s.ds, Y.createID(client, d.clock)) &&
                Y.isDeleted(s.ds, Y.createID(client, d.clock + d.len - 1)),
            ),
          );
        if (within && !nextWithin) walls.add(i);
      }
    });

    const bucket = (r: Kept): number | null =>
      r.until < dayBefore
        ? -Math.floor(r.time / DAY) - 1
        : r.until < hourBefore
          ? Math.floor(r.time / HOUR)
          : null;
    const stretches: [number, number][] = [];
    let start = -1;
    let key: number | null = null;
    const close = (end: number) => {
      if (start >= 0 && end - start >= 1) stretches.push([start, end]);
      start = -1;
      key = null;
    };
    this.records.forEach((r, i) => {
      const k = r.stored && r.kind !== 'start' && r.update ? bucket(r) : null;
      if (k === null || k !== key) {
        close(i - 1);
        if (k !== null) {
          start = i;
          key = k;
        }
      }
      if (walls.has(i)) close(i);
    });
    close(this.records.length - 1);

    const keep = (item: Y.Item) =>
      snapshots.some(
        (s) => (s.sv.get(item.id.client) ?? 0) > item.id.clock && !Y.isDeleted(s.ds, item.id),
      ) || visible.some((v) => has(v, item.id));

    const out: {
      first: number;
      count: number;
      time: number;
      until: number;
      record: HistoryRecord;
    }[] = [];
    for (const [first, last] of stretches.reverse()) {
      const records = this.records.slice(first, last + 1);
      // What was there before the stretch, as if nothing had been deleted:
      // the stretch deletes what it deletes, and nothing else is written.
      const before = this.snapshot(first - 1);
      const merged = new Y.Doc({ gc: true, gcFilter: (item) => !keep(item) });
      merged.on('afterTransaction', (transaction: Y.Transaction) => {
        (transaction as unknown as { _needFormattingCleanup: boolean })._needFormattingCleanup =
          false;
      });
      Y.createDocFromSnapshot(this.doc, Y.createSnapshot(Y.createDeleteSet(), before.sv), merged);
      for (const r of records) Y.applyUpdate(merged, r.update!);
      const update = Y.encodeStateAsUpdate(merged, Y.encodeStateVector(before.sv));
      out.push({
        first,
        count: records.length,
        time: records[0].time,
        until: records[records.length - 1].until,
        record: {
          kind: 'merged',
          here: records.every((r) => r.here),
          time: records[0].time,
          until: records[records.length - 1].until,
          update,
        },
      });
    }
    return out;
  }

  // =====================================================================
  // Sizes
  // =====================================================================

  #signsMade(made: Map<number, [number, number]>): number {
    let n = 0;
    for (const [client, [from, to]] of made) n += this.#signs(client, from, to);
    return n;
  }

  #signsDeleted(ds: DeleteSet): number {
    let n = 0;
    for (const [client, list] of ds.clients)
      for (const d of list) n += this.#signs(client, d.clock, d.clock + d.len);
    return n;
  }

  /**
   * Whether all that was made and deleted is in the chat, in who has read
   * it, in the reactions to it, or among who deleted what: a message said,
   * changed or taken back, a mark of how far someone has read, an emoji
   * given, and who took what back, which are no change to the work.
   * A mark of who has read is written each time someone
   * reads, and would else be a session each time. Who deleted what is
   * written in a batch after the deleting, so it is a record of its own;
   * the deleting itself, of text, is the change, and its session. Asks no
   * more than the first item of a change to the text.
   */
  #aside(made: Map<number, [number, number]>, ds: DeleteSet): boolean {
    const chat = new Set(
      ['chat', 'chatRead', 'chatReactions'].map((name) => this.doc.share.get(name)).filter(Boolean),
    );
    if (!chat.size) return false;
    const users = this.doc.share.get('users');
    const within = (client: number, from: number, to: number): boolean => {
      const structs = this.doc.store.clients.get(client);
      if (!structs || from >= to) return true;
      for (
        let i = Y.findIndexSS(structs, Math.min(from, Y.getState(this.doc.store, client) - 1));
        i < structs.length;
        i++
      ) {
        const s = structs[i];
        if (s.id.clock >= to) break;
        if (!(s instanceof Y.Item)) continue;
        let type = s.parent as AnyType;
        while (type._item) type = type._item.parent as AnyType;
        if (!chat.has(type) && type !== users) return false;
      }
      return true;
    };
    for (const [client, [from, to]] of made) if (!within(client, from, to)) return false;
    for (const [client, list] of ds.clients)
      for (const d of list) if (!within(client, d.clock, d.clock + d.len)) return false;
    return true;
  }

  /** The signs of text among the items a copy made between two clocks. */
  #signs(client: number, from: number, to: number): number {
    const structs = this.doc.store.clients.get(client);
    if (!structs || from >= to) return 0;
    let n = 0;
    for (
      let i = Y.findIndexSS(structs, Math.min(from, Y.getState(this.doc.store, client) - 1));
      i < structs.length;
      i++
    ) {
      const s = structs[i];
      if (s.id.clock >= to) break;
      if (s instanceof Y.Item && s.content instanceof Y.ContentString)
        n += Math.min(to, s.id.clock + s.length) - Math.max(from, s.id.clock);
    }
    return n;
  }
}

/** How a unit is to stand in what a block is made: as it is at a moment, with marks or attributes as given. */
export interface Choice {
  at: At;
  marks?: Record<string, unknown>;
  attrs?: Record<string, unknown>;
}

function marksFrom(attributes: Map<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of attributes) {
    if (value === null || value === undefined || value === false) continue;
    const name = /^(.*)--[a-zA-Z0-9+/=]{8}$/.exec(key)?.[1] ?? key;
    out[name] =
      typeof value === 'object' && value !== null && Object.keys(value).length ? value : true;
  }
  return out;
}

/**
 * A block as ProseMirror's JSON, of its units as they are chosen: each as it
 * is at a moment, or not at all. The block keeps its attributes as they are
 * at `own`.
 */
export function blockJSON(
  block: Y.XmlElement,
  choose: (unit: Unit) => Choice | null,
  own: At,
): NodeJSON {
  const list = units(block);
  const choices = list.map((u) => (u.kind === 'format' ? null : choose(u)));
  const moments = new Set<At>(choices.filter((c): c is Choice => !!c).map((c) => c.at));
  const attrs = new Map<At, Map<string, unknown>>();
  let text: Y.XmlText | null = null;
  const content: NodeJSON[] = [];
  list.forEach((unit, i) => {
    if (unit.text !== text) {
      text = unit.text;
      for (const at of moments) attrs.set(at, new Map());
    }
    if (unit.kind === 'format') {
      const format = unit.item.content as Y.ContentFormat;
      for (const at of moments)
        if (at.seen(unit.item)) attrs.get(at)!.set(format.key, format.value);
      return;
    }
    const choice = choices[i];
    if (!choice) return;
    if (unit.kind === 'text') {
      const marks = choice.marks ?? marksFrom(attrs.get(choice.at) ?? new Map());
      const str = (unit.item.content as Y.ContentString).str;
      const last = content[content.length - 1];
      const m = marksJSON(marks);
      if (last && last.type === 'text' && JSON.stringify(last.marks) === JSON.stringify(m))
        last.text += str;
      else content.push({ type: 'text', text: str, ...(m ? { marks: m } : {}) });
      return;
    }
    const content_ = unit.item.content;
    if (!(content_ instanceof Y.ContentType) || !(content_.type instanceof Y.XmlElement)) return;
    const element = content_.type;
    const a = choice.attrs ?? attributesAt(element, choice.at);
    const node: NodeJSON = { type: element.nodeName, attrs: a };
    if (element.nodeName === 'footnote') {
      const inner = blockJSON(
        element,
        (u) => (choice.at.seen(u.item) ? { at: choice.at } : null),
        choice.at,
      );
      if (inner.content?.length) node.content = inner.content;
    }
    content.push(node);
  });
  return {
    type: block.nodeName,
    attrs: attributesAt(block, own),
    ...(content.length ? { content } : {}),
  };
}

/** The keys that two maps have ever had, each once: of one map, or of the same in two readings of a project. */
const keysOfBoth = (one: AnyType, other: AnyType): string[] => [
  ...new Set([...keysOfMap(one), ...keysOfMap(other)]),
];

/** Whether two are the same element, made at the same moment: also where each is of a reading of its own. */
function isSame(one: unknown, other: unknown): boolean {
  const [a, b] = [one, other].map((n) => (n instanceof Y.Map ? n._item?.id : undefined));
  return !!a && !!b && Y.compareIDs(a, b);
}

/** Blocks whose content is text, and not other blocks. */
const TEXTBLOCKS = new Set(['paragraph', 'title']);

/** A name or a text as it was at a moment, as ProseMirror's JSON of a document. */
export function fragmentJSON(fragment: Y.XmlFragment, at: At): NodeJSON {
  return { type: 'doc', content: childrenJSON(fragment, at) };
}

function childrenJSON(container: Y.XmlFragment, at: At): NodeJSON[] {
  const out: NodeJSON[] = [];
  for (const item of children(container)) {
    if (!at.seen(item) || !(item.content instanceof Y.ContentType)) continue;
    const element = item.content.type;
    if (!(element instanceof Y.XmlElement)) continue;
    const name = element.nodeName;
    if (TEXTBLOCKS.has(name)) {
      out.push(blockJSON(element, (u) => (at.seen(u.item) ? { at } : null), at));
      continue;
    }
    const content = childrenJSON(element, at);
    out.push({
      type: name,
      attrs: attributesAt(element, at),
      ...(content.length ? { content } : {}),
    });
  }
  return out;
}
