/**
 * What changed within an element between two moments, read from a document
 * that keeps what was deleted: the passages of it and of all under it piece
 * by piece, their figures, equations and tables, and the elements
 * themselves. See `types.ts` for what each part says.
 *
 * The tree at a moment is read as the project opens it: every
 * element then, and what had no parent to stand under, as the centres and
 * loose elements of the maps of old had none, under the project's own
 * element, which is made up where it was not there yet. So a moment before
 * the project was brought into one tree reads in the same shape as one after.
 *
 * The text of an element is ProseMirror's tree of nodes as y-prosemirror
 * keeps it: an element of XML for each node, and within a block, texts of
 * XML whose formatting is the marks. Every item is walked, those that were
 * deleted among them, and each is asked whether it was to be seen before and
 * after: so what was removed is found where it stood.
 */

import * as Y from 'yjs';
import { kindsIn } from '$lib/project/model/document-kinds';
import { captionSide, type BasedKind } from '$lib/project/model/families';
import { buildTree, viewOf, type Tree } from '$lib/project/model/tree';
import { PROJECT } from '$lib/project/model/types';
import {
  attributesAt,
  children,
  entryAt,
  findItem,
  idWord,
  keysOf,
  saidOf,
  valueAt,
  wordId,
  type At,
} from './moments';
import type {
  BranchChanges,
  Items,
  ObjectChange,
  Passage,
  Piece,
  Place,
  Run,
  TextObject,
} from './types';
import { numberingIds, numberingsChanged, turnedChanged, type ElementNumbered } from './numberings';
import { withoutRewriting, type Read } from './written-anew';

/** What stands for an object in the text of a piece. */
export const OBJECT = '￼';

/**
 * Blocks that hold other blocks, and are not changes of their own. A
 * `passage`, as texts were once written, held paragraphs, and is read as
 * what it holds; of an older shape still, it was a paragraph of a kind, and
 * is told by what it holds (`holdsBlocks`). A `rich` was a sheet of rich
 * text, which a text of now has none of.
 */
const CONTAINERS = new Set([
  'passage',
  'rich',
  'parallel',
  'parallel_side',
  'row',
  'table',
  'table_row',
  'table_cell',
  'table_header',
]);

/** Blocks that hold a line of text. */
export const LINES = new Set(['paragraph', 'title', 'footnote']);

/** Blocks that are changes of their own as wholes: they stand by themselves in the text. */
const OBJECTS: Record<string, string> = {
  figure: 'figure',
  equation: 'equation',
  tabular: 'table',
  pagebreak: 'break',
};

/** Who is who: by the copy that made an item, and by what they deleted. */
export interface Who {
  maker(client: number): string | null;
  deleter(id: Y.ID): string | null;
}

/** A stretch of a block that is compared with what was accepted there rather than with the moment. */
export interface Override {
  /** Positions in the units of the block, as `units` gives them: from the first to the one after the last. */
  from: number;
  to: number;
  visible: Items;
}

/** A part of a block, in order: some text, an object, or what formats the text after it. */
export interface Unit {
  item: Y.Item;
  kind: 'text' | 'object' | 'format';
  /** The text of XML it is in, where it is text or formats it. */
  text: Y.XmlText | null;
}

/** The parts of a block in order, deleted ones among them. */
export function units(block: Y.XmlElement): Unit[] {
  const out: Unit[] = [];
  for (const child of children(block)) {
    const content = child.content;
    if (!(content instanceof Y.ContentType)) continue;
    const type = content.type;
    if (type instanceof Y.XmlText) {
      for (const item of children(type)) {
        if (item.content instanceof Y.ContentFormat) out.push({ item, kind: 'format', text: type });
        else if (item.content instanceof Y.ContentString)
          out.push({ item, kind: 'text', text: type });
        else if (item.content instanceof Y.ContentEmbed)
          out.push({ item, kind: 'object', text: type });
      }
    } else if (type instanceof Y.XmlElement) {
      out.push({ item: child, kind: 'object', text: null });
    }
  }
  return out;
}

export function has(items: Items, id: Y.ID): boolean {
  const list = items[id.client];
  if (!list) return false;
  let low = 0;
  let high = list.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const [from, to] = list[mid];
    if (id.clock < from) high = mid - 1;
    else if (id.clock >= to) low = mid + 1;
    else return true;
  }
  return false;
}

export function addItems(items: Items, client: number, clock: number, length: number) {
  const list = (items[client] ??= []);
  const last = list[list.length - 1];
  if (last && last[1] === clock) last[1] += length;
  else list.push([clock, clock + length]);
}

/** Items made whole again: sorted, and what touches joined. */
export function tidyItems(items: Items): Items {
  const out: Items = {};
  for (const [client, list] of Object.entries(items)) {
    const sorted = [...list].sort((a, b) => a[0] - b[0]);
    const joined: [number, number][] = [];
    for (const [from, to] of sorted) {
      const last = joined[joined.length - 1];
      if (last && from <= last[1]) last[1] = Math.max(last[1], to);
      else joined.push([from, to]);
    }
    out[Number(client)] = joined;
  }
  return out;
}

/** Marks as the contract has them: by name, `true` or what the mark holds. */
function marksOf(attributes: Map<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const names = [...attributes.keys()].sort();
  for (const key of names) {
    const value = attributes.get(key);
    if (value === null || value === undefined || value === false) continue;
    const name = /^(.*)--[a-zA-Z0-9+/=]{8}$/.exec(key)?.[1] ?? key;
    out[name] =
      typeof value === 'object' && value !== null && Object.keys(value).length ? value : true;
  }
  return out;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** A stretch that was accepted takes in what formats it at its ends. */
function widened(list: Unit[], override: Override[]): Override[] {
  return override.map((o) => {
    let from = o.from;
    while (from > 0 && list[from - 1].kind === 'format') from--;
    let to = o.to;
    while (to < list.length && list[to].kind === 'format') to++;
    return { from, to, visible: o.visible };
  });
}

/**
 * What a unit of a block is compared with: what the stretch accepted last
 * that holds it has, or the moment. The last, since a later acceptance is
 * what the person decided of the text as it stood after the earlier one.
 */
function comparedWith(stretches: Override[], index: number, before: At): At {
  for (let k = stretches.length - 1; k >= 0; k--) {
    const { from, to, visible } = stretches[k];
    if (index < from || index >= to) continue;
    return {
      made: (client, clock) => has(visible, Y.createID(client, clock)),
      seen: (item) => has(visible, item.id),
      snapshot: null,
    };
  }
  return before;
}

/** The thing in the text that a unit is; nothing for letters and what formats them. */
export const thingOf = ({ item, kind }: Unit): Y.XmlElement | null =>
  kind === 'object' && item.content instanceof Y.ContentType
    ? (item.content.type as Y.XmlElement)
    : null;

/**
 * Which of the stretches accepted in a block accept nothing any more: the
 * block is compared with the same without them, every unit seen before as
 * with them, and each thing in the text saying the same, because what they
 * hold to be seen is what the moment saw.
 * They are taken away one by one, each against those left, so that two
 * that would each be needed without the other are not both taken.
 * The indices are those of `override`.
 */
export function idleStretches(block: Y.XmlElement, override: Override[], before: At): number[] {
  const list = units(block);
  const all = widened(list, override);
  const left = all.map((_, i) => i);
  const idle: number[] = [];
  for (let k = 0; k < all.length; k++) {
    const others = left.filter((i) => i !== k).map((i) => all[i]);
    const kept = left.map((i) => all[i]);
    let alike = true;
    for (let i = all[k].from; i < all[k].to && alike; i++) {
      const [a, b] = [comparedWith(kept, i, before), comparedWith(others, i, before)];
      const thing = thingOf(list[i]);
      const there = a.seen(list[i].item);
      alike = there === b.seen(list[i].item);
      if (alike && there && thing) alike = same(attributesAt(thing, a), attributesAt(thing, b));
    }
    if (alike) {
      idle.push(k);
      left.splice(left.indexOf(k), 1);
    }
  }
  return idle;
}

/**
 * Reads a block between two moments, piece by piece. Objects in it that
 * have text of their own (notes) are told to `note`, with the index each
 * has among the notes of the block.
 */
export function readPieces(
  block: Y.XmlElement,
  before: At,
  after: At,
  who: Who,
  override: Override[] = [],
  note?: (element: Y.XmlElement, index: number) => void,
  /** Only these items, where given: what formats them is read all the same. */
  only?: Items,
): Piece[] {
  const list = units(block);
  const stretches = widened(list, override);

  const reads: Read[] = [];
  let attrsBefore = new Map<string, unknown>();
  let attrsAfter = new Map<string, unknown>();
  /** Who last changed each mark, in the text being read. */
  let changedBy = new Map<string, string | null>();
  let text: Y.XmlText | null = null;
  /** What formats the text, until the next piece takes it. */
  let formats: Items = {};
  let notes = 0;

  const put = (piece: Piece) => {
    reads.push({ piece, text: piece.object ? null : text, formats });
    formats = {};
  };

  list.forEach((unit, index) => {
    const item = unit.item;
    if (unit.text !== text) {
      text = unit.text;
      attrsBefore = new Map();
      attrsAfter = new Map();
      changedBy = new Map();
    }
    const then = comparedWith(stretches, index, before);
    const [b, a] = [then.seen(item), after.seen(item)];
    if (unit.kind === 'format') {
      const format = item.content as Y.ContentFormat;
      if (b) attrsBefore.set(format.key, format.value);
      if (a) attrsAfter.set(format.key, format.value);
      if (a && !b) changedBy.set(format.key, who.maker(item.id.client));
      else if (b && !a) changedBy.set(format.key, who.deleter(item.id));
      if (a || b) addItems(formats, item.id.client, item.id.clock, item.length);
      return;
    }
    if (only && !has(only, item.id)) return;
    const { client, clock } = item.id;
    const runs: Run[] = [[client, clock, item.length]];
    if (!a && !b) {
      // Both written and deleted between the two: in neither, and read for what was written anew of it.
      if (unit.kind !== 'text' || before.made(client, clock) || !after.made(client, clock)) return;
      const piece: Piece = {
        status: 'removed',
        text: (item.content as Y.ContentString).str,
        marks: {},
        by: who.deleter(item.id),
        items: {},
        runs,
      };
      reads.push({ piece, text, formats: {}, passed: { maker: who.maker(client) } });
      return;
    }
    const status = a && b ? 'same' : a ? 'added' : 'removed';
    const by =
      status === 'added' ? who.maker(client) : status === 'removed' ? who.deleter(item.id) : null;

    if (unit.kind === 'object') {
      const element = thingOf(unit);
      const kind = element ? element.nodeName : 'embed';
      const attrsThen = element ? attributesAt(element, then) : {};
      const attrsNow = element ? attributesAt(element, after) : {};
      // What it says is counted with it, as what formats letters is.
      const at = status === 'removed' ? then : after;
      for (const { id, length } of element
        ? [...saidOf(element)].filter((one) => at.seen(one))
        : [])
        addItems(formats, id.client, id.clock, length);
      const object: TextObject = {
        kind,
        label: '',
        attrs: status === 'removed' ? attrsThen : attrsNow,
      };
      const piece: Piece = {
        status,
        text: OBJECT,
        object,
        marks: {},
        by,
        items: {},
        runs,
      };
      if (status === 'same' && !same(attrsThen, attrsNow)) {
        piece.objectBefore = { kind, label: '', attrs: attrsThen };
        piece.marksBy = changer(element!, then, after, who);
      }
      put(piece);
      // Notes are counted as they are now: one that is gone has the place it would have.
      if (element && kind === 'footnote') {
        note?.(element, notes);
        if (a) notes++;
      }
      return;
    }

    const marksNow = marksOf(attrsAfter);
    const marksThen = marksOf(attrsBefore);
    const piece: Piece = {
      status,
      text: (item.content as Y.ContentString).str,
      marks: status === 'removed' ? marksThen : marksNow,
      by,
      items: {},
      runs,
    };
    if (status === 'same' && !same(marksNow, marksThen)) {
      piece.marksBefore = marksThen;
      const keys = new Set([...Object.keys(marksNow), ...Object.keys(marksThen)]);
      let changer: string | null = null;
      for (const [key, person] of changedBy) {
        const name = /^(.*)--[a-zA-Z0-9+/=]{8}$/.exec(key)?.[1] ?? key;
        if (keys.has(name) && !same(marksNow[name], marksThen[name])) changer = person;
      }
      piece.marksBy = changer;
    }
    put(piece);
  });
  // What formats the end of the text belongs to the last piece.
  if (reads.length) addAll(reads[reads.length - 1].formats, formats);
  return joinedPieces(withoutRewriting(reads));
}

function addAll(items: Items, more: Items) {
  for (const [client, ranges] of Object.entries(more))
    for (const [from, to] of ranges) addItems(items, Number(client), from, to - from);
}

/** The pieces as they were read, those that are one after another and alike in everything as one. */
function joinedPieces(reads: Read[]): Piece[] {
  const pieces: Piece[] = [];
  const add = (runs: Run[], more: Run[]) => {
    for (const run of more) {
      const end = runs[runs.length - 1];
      if (end && end[0] === run[0] && end[1] + end[2] === run[1]) end[2] += run[2];
      else runs.push([...run]);
    }
  };
  for (const { piece, formats } of reads) {
    const last = pieces[pieces.length - 1];
    const alike =
      !piece.object &&
      last &&
      !last.object &&
      last.status === piece.status &&
      last.by === piece.by &&
      last.marksBy === piece.marksBy &&
      !last.was === !piece.was &&
      same(last.marks, piece.marks) &&
      same(last.marksBefore, piece.marksBefore);
    const into: Piece = alike ? last : { ...piece, text: '', items: {}, runs: [] };
    if (!alike) {
      if (piece.was) into.was = [];
      pieces.push(into);
    }
    into.text += piece.text;
    add(into.runs, piece.runs);
    if (piece.was) add(into.was!, piece.was);
    addAll(into.items, formats);
    for (const [client, clock, length] of piece.runs) addItems(into.items, client, clock, length);
  }
  for (const p of pieces) p.items = tidyItems(p.items);
  return pieces;
}

/** Who last changed an attribute of an element between two moments. */
function changer(element: Y.XmlElement, before: At, after: At, who: Who): string | null {
  let found: string | null = null;
  let newest = -1;
  for (const key of element._map.keys()) {
    const now = entryAt(element, key, after);
    const then = entryAt(element, key, before);
    if (now && now !== then && now.id.clock > newest) {
      newest = now.id.clock;
      found = who.maker(now.id.client);
    } else if (!now && then) found ??= who.deleter(then.id);
  }
  return found;
}

// =====================================================================
// An element in view, with all under it
// =====================================================================

/** What is read of an element in view: its changes, and what is needed to find its blocks again. */
export interface BranchReading extends BranchChanges {
  /** Every passage, in the order of the text, those that did not change among them. */
  all: Passage[];
  /** The elements in the order of the text, with whether they were there before and after. */
  order: { element: string; before: boolean; after: boolean; level: number }[];
  /** The paragraphs of the element that is read at which a numbering is started or stopped otherwise. */
  turned: ElementNumbered['turned'][number][];
}

interface ElementAt {
  id: string;
  node: Y.Map<unknown>;
  parent: string | null;
  order: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyType = Y.AbstractType<any>;

/** Every element of the project at a moment. */
function elementsAt(doc: Y.Doc, at: At): Map<string, ElementAt> {
  const nodes = doc.getMap('nodes') as unknown as AnyType;
  const out = new Map<string, ElementAt>();
  for (const id of nodes._map.keys()) {
    const node = valueAt(nodes, id, at);
    if (!(node instanceof Y.Map)) continue;
    const type = node as unknown as AnyType;
    const parent = valueAt(type, 'parent', at);
    const order = valueAt(type, 'order', at);
    out.set(id, {
      id,
      node,
      parent: typeof parent === 'string' ? parent : null,
      order: typeof order === 'string' ? order : 'a0',
    });
  }
  return out;
}

/** The whole tree of the project at a moment, the project's own element at the top. */
export function treeAt(doc: Y.Doc, at: At): Tree {
  return buildTree(elementsAt(doc, at).values());
}

/** The kinds that the document of an element had at a moment: those that its design said, and the writer's own of the project. */
type KindsAt = (element: string) => readonly BasedKind[];

function kindsOf(doc: Y.Doc, elements: Map<string, ElementAt>, tree: Tree, at: At): KindsAt {
  const kept = doc.getMap('passageKinds') as unknown as AnyType;
  const own = keysOf(kept).flatMap((id): BasedKind[] => {
    const kind = valueAt(kept, id, at);
    if (!(kind instanceof Y.Map)) return [];
    const basedOn = valueAt(kind as unknown as AnyType, 'basedOn', at);
    return [{ id, basedOn: typeof basedOn === 'string' ? basedOn : null }];
  });
  return kindsIn(own, tree, (id) => {
    const node = elements.get(id)?.node as unknown as AnyType | undefined;
    if (!node) return undefined;
    return {
      keys: () => keysOf(node).filter((key) => entryAt(node, key, at)),
      get: (key) => valueAt(node, key, at),
    };
  });
}

/**
 * An element and all under it at a moment, in the order of the text; none
 * where the element was not there then.
 */
export function branchOf(tree: Tree, id: string): string[] {
  return tree.parent.has(id) ? viewOf(tree, id).sequence : [];
}

/** The elements of both moments in one order: those that are gone where they stood. */
function merged(before: string[], after: string[]): string[] {
  const out = [...after];
  const present = new Set(after);
  let previous: string | null = null;
  const placed = new Map<string, number>();
  for (const id of before) {
    if (present.has(id)) {
      previous = id;
      continue;
    }
    // After the element before it, and after those gone that were put there already.
    let at = previous === null ? 0 : out.indexOf(previous) + 1;
    while (at < out.length && placed.has(out[at])) at++;
    out.splice(at, 0, id);
    placed.set(id, at);
    previous = id;
  }
  return out;
}

/** Of a list in two orders, those that are not where they were among the others: the fewest that moved. */
function movedIn(before: string[], after: string[]): Set<string> {
  const common = new Set(before.filter((id) => after.includes(id)));
  const a = before.filter((id) => common.has(id));
  const b = after.filter((id) => common.has(id));
  // The longest they have in common, in order; the rest moved.
  const table = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      table[i][j] =
        a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const stayed = new Set<string>();
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      stayed.add(a[i]);
      i++;
      j++;
    } else if (table[i + 1][j] >= table[i][j + 1]) i++;
    else j++;
  }
  return new Set(a.filter((id) => !stayed.has(id)));
}

export interface ReadOptions {
  /** Only these elements, where given. */
  elements?: Set<string>;
  /**
   * Stretches accepted, by the block they are in (`client:clock` of its item). A block with one in it
   * was there, though the moment does not know it: it is accepted as new, and all of it with it.
   */
  overrides?: Map<string, Override[]>;
}

/** Whether a block was there in what is compared with. */
export type Was = (item: Y.Item) => boolean;

/** That, for the blocks with something accepted in them, and for what those stand in, as a row does. */
export function wasThere(
  doc: Y.Doc,
  before: At,
  overrides: Map<string, Override[]> | undefined,
): Was {
  const accepted = new Set<Y.Item>();
  for (const word of overrides?.keys() ?? []) {
    let item = findItem(doc, wordId(word)!);
    while (item && !accepted.has(item)) {
      accepted.add(item);
      item = (item.parent as AnyType)._item;
    }
  }
  return (item) => before.seen(item) || accepted.has(item);
}

/**
 * Reads what changed within an element between two moments: in it and in
 * all under it at either moment. Within a transaction in which the moments
 * are split.
 */
export function readBranch(
  doc: Y.Doc,
  at: string,
  before: At,
  after: At,
  who: Who,
  options: ReadOptions = {},
): BranchReading {
  const then = elementsAt(doc, before);
  const now = elementsAt(doc, after);
  const treeThen = buildTree(then.values());
  const treeNow = buildTree(now.values());
  const sequence = merged(branchOf(treeThen, at), branchOf(treeNow, at));
  const kindsThen = kindsOf(doc, then, treeThen, before);
  const kindsNow = kindsOf(doc, now, treeNow, after);

  const reading: BranchReading = {
    at,
    passages: [],
    objects: [],
    elements: [],
    all: [],
    order: [],
    turned: [],
  };
  const numbered: ElementNumbered[] = [];
  const nodes = doc.getMap('nodes') as unknown as AnyType;
  const was = wasThere(doc, before, options.overrides);

  // ---- the elements themselves ----
  /** The parents among whose children some changed places. */
  const reordered = new Set<string>();
  const parents = new Set([...treeThen.children.keys(), ...treeNow.children.keys()]);
  for (const parent of parents) {
    const a = (treeThen.children.get(parent) ?? []).filter(
      (id) => treeNow.parent.get(id) === parent,
    );
    const b = (treeNow.children.get(parent) ?? []).filter(
      (id) => treeThen.parent.get(id) === parent,
    );
    if (movedIn(a, b).size) reordered.add(parent);
  }
  const placeIn = (tree: Tree, id: string) => {
    const parent = tree.parent.get(id) ?? null;
    const siblings = parent !== null ? (tree.children.get(parent) ?? []) : [];
    const index = siblings.indexOf(id);
    return { parent, after: index > 0 ? siblings[index - 1] : null };
  };

  for (const id of sequence) {
    if (options.elements && !options.elements.has(id)) continue;
    const a = now.get(id);
    const b = then.get(id);
    // The project's own element is at the top of every moment, whether or
    // not it had been made by then (`treeAt`): it is never added or removed.
    const top = id === PROJECT;
    // The level is from the element in view down.
    const level = (tree: Tree) => (tree.depth.get(id) ?? 0) - (tree.depth.get(at) ?? 0);
    reading.order.push({
      element: id,
      before: top || !!b,
      after: top || !!a,
      level: a ? level(treeNow) : level(treeThen),
    });
    const record = a ?? b;
    if (!record) continue;
    const entry = entryAt(nodes, id, a ? after : before);
    if (top && !(a && b)) {
      // Made since, or not yet: its name and text are read as they are at the moment it is there.
    } else if (a && !b) {
      reading.elements.push({
        element: id,
        kind: 'added',
        after: placeIn(treeNow, id),
        by: entry ? who.maker(entry.id.client) : null,
      });
    } else if (b && !a) {
      const gone = entryAt(nodes, id, before);
      reading.elements.push({
        element: id,
        kind: 'removed',
        before: placeIn(treeThen, id),
        by: gone ? who.deleter(gone.id) : null,
      });
    } else if (a && b) {
      const node = a.node as unknown as AnyType;
      // Of two that changed places, the one that moved is the one given a new
      // place: its order is newer, and among those that were there both times
      // its neighbours are others than they were.
      const neighbours = (tree: Tree, other: Tree) => {
        const parent = tree.parent.get(id) ?? null;
        const list = (parent !== null ? (tree.children.get(parent) ?? []) : []).filter(
          (x) => x === id || (other.parent.get(x) ?? null) === parent,
        );
        const i = list.indexOf(id);
        return `${list[i - 1] ?? ''} ${list[i + 1] ?? ''}`;
      };
      const moved =
        (treeThen.parent.get(id) ?? null) !== (treeNow.parent.get(id) ?? null) ||
        (reordered.has(treeNow.parent.get(id) ?? '') &&
          entryAt(node, 'order', after) !== entryAt(node, 'order', before) &&
          neighbours(treeThen, treeNow) !== neighbours(treeNow, treeThen));
      const by = (key: string) => {
        const item = entryAt(node, key, after);
        return item && item !== entryAt(node, key, before) ? who.maker(item.id.client) : null;
      };
      if (moved)
        reading.elements.push({
          element: id,
          kind: 'moved',
          before: placeIn(treeThen, id),
          after: placeIn(treeNow, id),
          by: by('order') ?? by('parent'),
        });
      const flag = (key: string, given: boolean) => {
        const value = valueAt(node, key, after);
        const was = valueAt(node, key, before);
        return {
          now: value === undefined ? given : value === true,
          then: was === undefined ? given : was === true,
        };
      };
      const said = (v: unknown) => (typeof v === 'boolean' ? v : null);
      const printed = {
        now: said(valueAt(node, 'printed', after)),
        then: said(valueAt(node, 'printed', before)),
      };
      if (printed.now !== printed.then)
        reading.elements.push({
          element: id,
          kind: 'printed',
          was: printed.then,
          by: by('printed'),
        });
      const excluded = flag('excluded', false);
      if (excluded.now !== excluded.then)
        reading.elements.push({
          element: id,
          kind: excluded.now ? 'excluded' : 'included',
          by: by('excluded'),
        });
      const inBoxes = flag('onlyInBoxes', false);
      if (inBoxes.now !== inBoxes.then)
        reading.elements.push({
          element: id,
          kind: inBoxes.now ? 'onlyInBoxes' : 'notOnlyInBoxes',
          by: by('onlyInBoxes'),
        });
    }

    // ---- its name and text ----
    const node = record.node as unknown as AnyType;
    for (const part of ['title', 'body'] as const) {
      const fragment = valueAt(node, part, a ? after : before);
      if (!(fragment instanceof Y.XmlFragment)) continue;
      const where = { element: id, part, kindsThen, kindsNow };
      readBlocks(fragment, [], where, before, after, was, who, options, reading);
    }
    const turned = reading.turned.splice(0);
    if (a && b) numbered.push({ element: id, node, turned });
  }
  const between = { before, after, who };
  const ids = (all: Map<string, ElementAt>, moment: At) =>
    numberingIds(
      [...all.values()].map((one) => one.node as unknown as AnyType),
      moment,
    );
  const there = ids(now, after);
  const gone = new Set([...ids(then, before)].filter((id) => !there.has(id)));
  reading.elements.push(...numberingsChanged(numbered, between, gone));
  return reading;
}

/** Reads the blocks of a fragment or container, and the blocks within them. */
function readBlocks(
  container: Y.XmlFragment,
  path: (number | 'note')[],
  /** With the kinds that the documents had at each of the two moments. */
  where: { element: string; part: 'title' | 'body'; kindsThen: KindsAt; kindsNow: KindsAt },
  before: At,
  after: At,
  was: Was,
  who: Who,
  options: ReadOptions,
  reading: BranchReading,
  within: 'table' | 'cell' | 'cell gone' | null = null,
) {
  let index = 0;
  for (const item of children(container)) {
    const content = item.content;
    if (!(content instanceof Y.ContentType) || !(content.type instanceof Y.XmlElement)) continue;
    const element = content.type;
    const b = was(item);
    const a = after.seen(item);
    const here = [...path, index];
    if (a) index++;
    if (!a && !b) continue;
    const name = element.nodeName;
    const place: Place = { element: where.element, part: where.part, path: here };

    if (name in OBJECTS) {
      // What is accepted of it as a whole is kept with the review, and not said here.
      const then = before.seen(item);
      const attrsNow = attributesAt(element, after);
      const attrsThen = attributesAt(element, before);
      const status: ObjectChange['status'] = a && then ? 'changed' : a ? 'added' : 'removed';
      const isTable = name === 'tabular';
      const { row, cell } = tableWas(before, after, was, options);
      const shapeNow = isTable ? tableShape(element, after.seen, after.seen, after.seen) : null;
      const shapeThen = isTable ? tableShape(element, before.seen, row, cell) : null;
      if (a !== then || !same(attrsNow, attrsThen) || !same(shapeNow, shapeThen)) {
        const people = new Set<string | null>();
        if (status === 'added') people.add(who.maker(item.id.client));
        else if (status === 'removed') people.add(who.deleter(item.id));
        else {
          if (!same(attrsNow, attrsThen)) people.add(changer(element, before, after, who));
          if (isTable)
            for (const one of tableChangers(element, row, cell, after, who)) people.add(one);
        }
        const [by, ...others] = people;
        reading.objects.push({
          place,
          block: idWord(item.id),
          kind: OBJECTS[name],
          status,
          ...(then ? { before: { ...attrsThen, ...(shapeThen ?? {}) } } : {}),
          ...(a ? { after: { ...attrsNow, ...(shapeNow ?? {}) } } : {}),
          by: by ?? null,
          ...(others.length ? { others } : {}),
        });
      }
      if (name === 'tabular')
        readBlocks(element, here, where, before, after, was, who, options, reading, 'table');
      continue;
    }
    if (CONTAINERS.has(name) && (name !== 'passage' || holdsBlocks(element))) {
      const isCell = name === 'table_cell' || name === 'table_header';
      // One that went with its row comes back with that.
      const alone = !a && after.seen(container._item!);
      const inside = isCell ? (alone ? 'cell gone' : 'cell') : within;
      readBlocks(element, here, where, before, after, was, who, options, reading, inside);
      continue;
    }
    const isCaption = () => {
      const kinds = (a ? where.kindsNow : where.kindsThen)(where.element);
      return captionSide(String(attributesAt(element, a ? after : before).kind), kinds);
    };
    const kind =
      where.part === 'title'
        ? 'name'
        : within?.startsWith('cell')
          ? 'cell'
          : isCaption()
            ? 'caption'
            : 'paragraph';
    const withTable = within === 'cell gone';
    readText(
      element,
      here,
      place,
      kind,
      withTable,
      a,
      b,
      before,
      after,
      was,
      who,
      options,
      reading,
    );
  }
}

/** Whether a passage of before holds paragraphs, rather than text, as one of an older shape did. */
function holdsBlocks(element: Y.XmlElement): boolean {
  for (const item of children(element))
    if (item.content instanceof Y.ContentType && item.content.type instanceof Y.XmlElement)
      if ((item.content.type as Y.XmlElement).nodeName === 'paragraph') return true;
  return false;
}

/** How many rows and columns a table has, and cells: fewer than those make, where some went over several. */
function tableShape(tabular: Y.XmlElement, table: Was, row: Was, cell: Was) {
  let rows = 0;
  let columns = 0;
  let cells = 0;
  for (const part of elementsIn(tabular)) {
    if (part.nodeName !== 'table' || !table(part._item!)) continue;
    for (const one of elementsIn(part)) {
      if (!row(one._item!)) continue;
      rows++;
      const own = [...elementsIn(one)].filter((each) => cell(each._item!));
      columns = Math.max(columns, own.length);
      cells += own.length;
    }
  }
  return { rows, columns, cells };
}

/** Who put rows and cells into a table that stands, and who took them out. */
function* tableChangers(tabular: Y.XmlElement, row: Was, cell: Was, after: At, who: Who) {
  const changer = (item: Y.Item) =>
    after.seen(item) ? who.maker(item.id.client) : who.deleter(item.id);
  for (const table of elementsIn(tabular))
    for (const { _item: one } of elementsIn(table)) {
      if (row(one!) !== after.seen(one!)) yield changer(one!);
      else if (after.seen(one!))
        for (const { _item: each } of elementsIn(
          (one!.content as Y.ContentType).type as Y.XmlElement,
        ))
          if (cell(each!) !== after.seen(each!)) yield changer(each!);
    }
}

/** The blocks that stand in another, or stood. */
export function* elementsIn(container: Y.XmlFragment): Generator<Y.XmlElement> {
  for (const { content } of children(container))
    if (content instanceof Y.ContentType && content.type instanceof Y.XmlElement)
      yield content.type;
}

/**
 * Whether a block was taken out and that was accepted: something in it was, and none of its words are
 * left in what is compared with.
 */
export function goneBefore(block: Y.XmlElement, before: At, options: ReadOptions): boolean {
  let accepted = false;
  const holds = (one: Y.XmlElement): boolean => {
    const stretches = options.overrides?.get(idWord(one._item!.id));
    accepted ||= !!stretches;
    const list = LINES.has(one.nodeName) ? units(one) : [];
    const wide = widened(list, stretches ?? []);
    const words = list.some(
      (unit, i) => unit.kind !== 'format' && comparedWith(wide, i, before).seen(unit.item),
    );
    return words || [...elementsIn(one)].some(holds);
  };
  return !holds(block) && accepted;
}

/**
 * The rows and the cells a table had in what is compared with. A row is accepted with its words, put in
 * or taken out; a cell of a row that stood goes with the table, whatever was decided of its words.
 */
export function tableWas(before: At, after: At, was: Was, options: ReadOptions) {
  const row: Was = (item) =>
    was(item) &&
    (after.seen(item) ||
      !goneBefore((item.content as Y.ContentType).type as Y.XmlElement, before, options));
  const cell: Was = (item) =>
    before.seen((item.parent as Y.XmlElement)._item!) ? before.seen(item) : after.seen(item);
  return { row, cell };
}

function differs(passage: Passage): boolean {
  return (
    passage.before !== passage.after ||
    passage.pieces.some((p) => p.status !== 'same' || p.marksBefore || p.objectBefore)
  );
}

function readText(
  element: Y.XmlElement,
  path: (number | 'note')[],
  place: Place,
  kind: string,
  withTable: boolean,
  a: boolean,
  b: boolean,
  before: At,
  after: At,
  was: Was,
  who: Who,
  options: ReadOptions,
  reading: BranchReading,
) {
  const block = idWord(element._item!.id);
  const notes: { element: Y.XmlElement; index: number }[] = [];
  const pieces = readPieces(
    element,
    before,
    after,
    who,
    options.overrides?.get(block),
    (note, index) => notes.push({ element: note, index }),
  );
  const passage: Passage = {
    place: { ...place, path },
    block,
    kind,
    before: b,
    after: a,
    ...(withTable ? { withTable } : {}),
    pieces,
  };
  reading.all.push(passage);
  reading.turned.push(...turnedChanged(element, { before, after, who }));
  if (differs(passage)) reading.passages.push(passage);
  for (const n of notes) {
    const item = n.element._item!;
    const notePath = [...path, 'note' as const, n.index];
    const noteBlock = idWord(item.id);
    const notePieces = readPieces(n.element, before, after, who, options.overrides?.get(noteBlock));
    const note: Passage = {
      place: { ...place, path: notePath },
      block: noteBlock,
      kind: 'note',
      before: b && was(item),
      after: a && after.seen(item),
      pieces: notePieces,
    };
    reading.all.push(note);
    if (differs(note)) reading.passages.push(note);
  }
}
