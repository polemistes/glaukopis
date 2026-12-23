/**
 * The stacks of Snippets (`docs/plans/snippets-and-stacks.md`, stage 2): a
 * name and what lies in it in order, snippets and stacks, as a branch of a
 * map has the shape of one and nothing else of one. The document keeps them
 * under `stacks`, by id, each a map of its `name`, when it was made
 * (`made`), its `box`, its place on the surface (`at`) and width, whether its
 * head was folded (`folded`), and where it lies in another stack, `in` (that
 * stack's id) and `order`. A snippet that lies in a stack keeps `in` and
 * `order` in the same way, and loses its `at`; its `box` is the stack's,
 * written whenever the stack moves, so that a device that does not know of
 * stacks shows it in the right box. `order` is a key of
 * `fractional-indexing`, among all that lie directly in one stack, snippets
 * and stacks alike; they are read snippets first, then stacks, each in its
 * order, ties by id.
 *
 * **The rules of reading**, the same on every device, however the changes of
 * two devices came together:
 *
 * 1. An `in` that names no stack there is read as none: what lay in a stack
 *    that is gone lies loose in its box.
 * 2. A ring of stacks, each in the next (made in two windows at once), is
 *    broken at the stack of the smallest id in it, which is read as lying
 *    loose.
 * 3. The box of whatever lies in a stack is the box of the stack at the top
 *    of it.
 *
 * What is here is the reading (`standingOf`, `Placing`, `recordsOf`) and the
 * changes, which are methods of `Notebook` and take it in (see there). A
 * change reads what the notebook reads now, and writes in one step of undo:
 * it is not to be called inside another change not yet ended.
 */

import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';
import * as Y from 'yjs';
import { str } from '$lib/project/model/origins';
import { newId } from '$lib/util/id';
import { CARD_HEIGHT } from '$lib/surfaces/model/layout';
import { FIRST_BOX } from './boxes';
import { linksTouching } from './links';
import type { Notebook } from './notebook.svelte';
import { CARD_GAP, pointOf, widthOf } from './places';
import type { Point, StackRecord, Went } from './types';
import { wentsOf } from './went';

/** The room the head of a stack takes in its column on the surface, in pixels, reckoned before anything is measured. */
export const STACK_HEAD = 40;
/** A stack that holds more snippets than this at every depth is drawn folded, never card by card. */
export const LONG_STACK = 24;

// =====================================================================
// The reading
// =====================================================================

/** A stack as the document holds it, before the rules of reading are put to it. */
export interface RawStack {
  id: string;
  name: string;
  made: string;
  /** None for the first box; the box it is said to lie in, which may be gone. */
  box: string | null;
  at: Point | null;
  width: number | null;
  folded: boolean;
  /** The stack it is said to lie in, which may be gone. */
  in: string | null;
  order: string;
  /** What became of it. */
  went: Went[];
}

/** A stack from what the document holds; none where it is no stack. */
export function rawStackOf(id: string, value: unknown): RawStack | null {
  if (!(value instanceof Y.Map)) return null;
  const box = value.get('box');
  const into = value.get('in');
  return {
    id,
    name: str(value.get('name')),
    made: str(value.get('made')),
    box: typeof box === 'string' && box ? box : null,
    at: pointOf(value.get('at')),
    width: widthOf(value.get('width')),
    folded: value.get('folded') === true,
    in: typeof into === 'string' && into ? into : null,
    order: str(value.get('order')),
    went: wentsOf(value.get('went')),
  };
}

/** What the rules of reading make of where a stack lies. */
export interface Standing {
  /** The stack it lies in: none where it lies loose (rule 1 and rule 2). */
  in: string | null;
  /** The stack at the top of it: itself where it lies loose. */
  top: string;
  /** Its box, which is the box of the stack at the top (rule 3); the first where that box is gone. */
  box: string;
}

/** Orders things kept under an `order` among those that lie in one stack: by it, ties by id. */
export function byOrder(
  a: { id: string; order: string },
  b: { id: string; order: string },
): number {
  return a.order === b.order ? (a.id < b.id ? -1 : 1) : a.order < b.order ? -1 : 1;
}

/** Where each of the stacks stands once the rules of reading are put to what the document says. */
export function standingOf(
  raw: ReadonlyMap<string, RawStack>,
  hasBox: (id: string) => boolean,
): Map<string, Standing> {
  // Rule 1: a stack that is not there is no stack to lie in.
  const parent = new Map<string, string | null>();
  for (const s of raw.values()) parent.set(s.id, s.in !== null && raw.has(s.in) ? s.in : null);

  // Rule 2: each ring is broken at the stack of the smallest id in it.
  const met = new Map<string, 'on the way' | 'done'>();
  for (const start of raw.keys()) {
    if (met.has(start)) continue;
    const path: string[] = [];
    let at: string | null = start;
    while (at !== null && !met.has(at)) {
      met.set(at, 'on the way');
      path.push(at);
      at = parent.get(at) ?? null;
    }
    if (at !== null && met.get(at) === 'on the way') {
      const ring = path.slice(path.indexOf(at));
      parent.set(
        ring.reduce((a, b) => (b < a ? b : a)),
        null,
      );
    }
    for (const id of path) met.set(id, 'done');
  }

  // Rule 3: the top of each, and its box.
  const tops = new Map<string, string>();
  const topOf = (id: string): string => {
    const path: string[] = [];
    let at = id;
    let top = tops.get(at);
    while (top === undefined) {
      const up = parent.get(at) ?? null;
      if (up === null) {
        top = at;
        break;
      }
      path.push(at);
      at = up;
      top = tops.get(at);
    }
    for (const p of path) tops.set(p, top);
    tops.set(at, top);
    return top;
  };
  const standing = new Map<string, Standing>();
  for (const id of raw.keys()) {
    const top = topOf(id);
    const box = raw.get(top)?.box ?? null;
    standing.set(id, {
      in: parent.get(id) ?? null,
      top,
      box: box !== null && (box === FIRST_BOX || hasBox(box)) ? box : FIRST_BOX,
    });
  }
  return standing;
}

/**
 * Where the snippets lie, as the document says: for each stack the snippets
 * said to lie in it, in their order. A snippet is told of when it is read,
 * and this is told what it said, so that what lies in a stack is known
 * without looking through every snippet.
 */
export class Placing {
  /** For each snippet that is said to lie in a stack, which and in what order. */
  #of = new Map<string, { stack: string; order: string }>();
  /** For each stack, the snippets said to lie in it, with their orders. */
  #by = new Map<string, Map<string, string>>();
  /** The snippets of a stack in their order, kept until one of them comes, goes or moves. */
  #sorted = new Map<string, string[]>();

  clear() {
    this.#of.clear();
    this.#by.clear();
    this.#sorted.clear();
  }

  /**
   * Notes where a snippet lies now (none for a snippet that lies loose, or is
   * gone). Gives the stacks that have more or fewer snippets, or the same in
   * another order, from now.
   */
  set(snippet: string, stack: string | null, order: string): string[] {
    const before = this.#of.get(snippet);
    if (!before && stack === null) return [];
    if (before && stack !== null && before.stack === stack && before.order === order) return [];
    const changed = new Set<string>();
    if (before) {
      const members = this.#by.get(before.stack);
      members?.delete(snippet);
      if (members && !members.size) this.#by.delete(before.stack);
      this.#sorted.delete(before.stack);
      changed.add(before.stack);
    }
    if (stack === null) this.#of.delete(snippet);
    else {
      this.#of.set(snippet, { stack, order });
      let members = this.#by.get(stack);
      if (!members) this.#by.set(stack, (members = new Map()));
      members.set(snippet, order);
      this.#sorted.delete(stack);
      changed.add(stack);
    }
    return [...changed];
  }

  /** The snippets said to lie in a stack, in their order: not to be changed by the one who reads them. */
  members(stack: string): readonly string[] {
    const known = this.#sorted.get(stack);
    if (known) return known;
    const members = this.#by.get(stack);
    const list = members
      ? [...members]
          .map(([id, order]) => ({ id, order }))
          .sort(byOrder)
          .map((m) => m.id)
      : [];
    this.#sorted.set(stack, list);
    return list;
  }

  /** How many snippets are said to lie directly in a stack. */
  size(stack: string): number {
    return this.#by.get(stack)?.size ?? 0;
  }

  /** The snippets said to lie in a stack, in no order, to be read again. */
  among(stack: string): string[] {
    return [...(this.#by.get(stack)?.keys() ?? [])];
  }
}

/** Whether two records of a stack say the same. */
function sameStack(a: StackRecord, b: StackRecord, snippets: readonly string[]): boolean {
  const same = (x: readonly string[], y: readonly string[]) =>
    x.length === y.length && x.every((id, i) => id === y[i]);
  return (
    a.name === b.name &&
    a.made === b.made &&
    a.box === b.box &&
    a.at?.x === b.at?.x &&
    a.at?.y === b.at?.y &&
    a.width === b.width &&
    a.folded === b.folded &&
    a.in === b.in &&
    a.count === b.count &&
    a.went.length === b.went.length &&
    a.went.every((w, i) => w.when === b.went[i].when && w.what === b.went[i].what) &&
    same(a.snippets, snippets) &&
    same(a.stacks, b.stacks)
  );
}

/**
 * The records of the stacks asked for (all, with none asked for), read from
 * what the document says, where each stands and what lies in each. Those
 * that were `before` and say the same are not made anew: they are not given.
 */
export function recordsOf(
  raw: ReadonlyMap<string, RawStack>,
  standing: ReadonlyMap<string, Standing>,
  placing: Placing,
  only: Iterable<string> | null,
  before: ReadonlyMap<string, StackRecord>,
): Map<string, StackRecord> {
  // The stacks that lie in a stack, in the order they are kept in, under it.
  const kids = new Map<string, string[]>();
  const inStacks = [...raw.values()].filter((s) => standing.get(s.id)?.in).sort(byOrder);
  for (const s of inStacks) {
    const up = standing.get(s.id)!.in!;
    const list = kids.get(up);
    if (list) list.push(s.id);
    else kids.set(up, [s.id]);
  }
  const counts = new Map<string, number>();
  const count = (id: string): number => {
    const known = counts.get(id);
    if (known !== undefined) return known;
    let n = placing.size(id);
    for (const kid of kids.get(id) ?? []) n += count(kid);
    counts.set(id, n);
    return n;
  };
  const made = new Map<string, StackRecord>();
  for (const id of only ?? standing.keys()) {
    const s = raw.get(id);
    const stands = standing.get(id);
    if (!s || !stands) continue;
    const snippets = placing.members(id);
    const record: StackRecord = {
      id,
      name: s.name,
      made: s.made,
      box: stands.box,
      at: stands.in === null ? s.at : null,
      width: s.width,
      folded: s.folded,
      in: stands.in,
      snippets: [],
      stacks: kids.get(id) ?? [],
      count: count(id),
      went: s.went,
    };
    const was = before.get(id);
    if (was && sameStack(was, record, snippets)) continue;
    record.snippets = [...snippets];
    made.set(id, record);
  }
  return made;
}

// =====================================================================
// The changes
// =====================================================================

/** A part of the document, a snippet's or a stack's, by its id. */
function yOf(nb: Notebook, id: string): Y.Map<unknown> | undefined {
  return nb.ySnippets.get(id) ?? nb.yStacks.get(id);
}

/** Whether there is a snippet or a stack of this id. */
function isThere(nb: Notebook, id: string): boolean {
  return nb.snippets.has(id) || nb.stacks.has(id);
}

/** The stack a snippet or a stack lies in, as the notebook reads it; none where it lies loose. */
function inOf(nb: Notebook, id: string): string | null {
  return nb.snippets.get(id)?.in ?? nb.stacks.get(id)?.in ?? null;
}

/** The box of a snippet or a stack, as the notebook reads it. */
function boxOf(nb: Notebook, id: string): string {
  return nb.snippets.get(id)?.box ?? nb.stacks.get(id)?.box ?? FIRST_BOX;
}

/** Whether `id` lies in the stack `stack` at any depth. */
function liesUnder(nb: Notebook, id: string, stack: string): boolean {
  const seen = new Set<string>();
  for (let at = inOf(nb, id); at !== null && !seen.has(at); at = inOf(nb, at)) {
    if (at === stack) return true;
    seen.add(at);
  }
  return false;
}

/**
 * The snippets and stacks asked for that are there, each once, in the order
 * given, without any that lies in another of them: it goes with the one it
 * lies in.
 */
function wholes(nb: Notebook, ids: readonly string[]): string[] {
  const given = [...new Set(ids)].filter((id) => isThere(nb, id));
  const set = new Set(given);
  return given.filter((id) => {
    const seen = new Set<string>();
    for (let at = inOf(nb, id); at !== null && !seen.has(at); at = inOf(nb, at)) {
      if (set.has(at)) return false;
      seen.add(at);
    }
    return true;
  });
}

/** The stacks given and every stack in them, with every snippet in any of them, at every depth. */
function holding(
  nb: Notebook,
  stacks: readonly string[],
): { stacks: string[]; snippets: string[] } {
  const out = { stacks: [] as string[], snippets: [] as string[] };
  const seen = new Set<string>();
  const work = [...stacks];
  while (work.length) {
    const id = work.pop()!;
    const stack = nb.stacks.get(id);
    if (!stack || seen.has(id)) continue;
    seen.add(id);
    out.stacks.push(id);
    for (const snippet of stack.snippets) out.snippets.push(snippet);
    for (const inner of stack.stacks) work.push(inner);
  }
  return out;
}

/** The order a snippet or a stack is kept in among those that lie in its stack. */
function orderOf(nb: Notebook, id: string): string {
  return str(yOf(nb, id)?.get('order'));
}

/** What lies directly in a stack, snippets and stacks alike, in the order it is kept in. */
function sequenceOf(nb: Notebook, stack: StackRecord): { id: string; order: string }[] {
  return [...stack.snippets, ...stack.stacks]
    .map((id) => ({ id, order: orderOf(nb, id) }))
    .sort(byOrder);
}

/**
 * The place just after a snippet in the stack it lies in, before the next
 * of what lies there: where a snippet made from it is to lie. None where it
 * lies loose.
 */
export function placeAfter(nb: Notebook, id: string): { in: string; order: string } | null {
  const inStack = nb.snippets.get(id)?.in;
  const stack = inStack ? nb.stacks.get(inStack) : undefined;
  if (!stack) return null;
  const all = sequenceOf(nb, stack);
  const at = all.findIndex((x) => x.id === id);
  const lo = at < 0 ? (all[all.length - 1]?.order ?? null) : all[at].order || null;
  const hi = at < 0 ? null : (all[at + 1]?.order ?? null);
  // Two of one order, made at once in two windows: after the last of all, then.
  const order =
    keysBetween(lo, hi, 1)?.[0] ??
    keysBetween(all[all.length - 1]?.order || null, null, 1)?.[0] ??
    generateKeyBetween(null, null);
  return { in: stack.id, order };
}

/** Keys of the order between two, or none where there are none to go between (two of one order, made at once in two windows). */
function keysBetween(lo: string | null, hi: string | null, n: number): string[] | null {
  try {
    return generateNKeysBetween(lo, hi, n);
  } catch {
    return null;
  }
}

/** Keeps the box of a snippet or a stack as given: none for the first; written only where it says otherwise. */
function keepBox(part: Y.Map<unknown> | undefined, box: string) {
  if (!part) return;
  const now = part.get('box');
  if ((typeof now === 'string' && now ? now : FIRST_BOX) === box) return;
  if (box === FIRST_BOX) part.delete('box');
  else part.set('box', box);
}

/** The box written on a snippet or a stack, and on everything in it at every depth. */
function setBoxDeep(nb: Notebook, id: string, box: string) {
  keepBox(yOf(nb, id), box);
  if (!nb.stacks.has(id)) return;
  const held = holding(nb, [id]);
  for (const s of held.stacks) keepBox(nb.yStacks.get(s), box);
  for (const s of held.snippets) keepBox(nb.ySnippets.get(s), box);
}

/** How high a card is reckoned to stand on the surface where it is not measured: its height where it has one, else the usual. */
function reckonedHeight(nb: Notebook, id: string): number {
  const stack = nb.stacks.get(id);
  if (!stack) return nb.snippets.get(id)?.height ?? CARD_HEIGHT;
  if (stack.folded || stack.count > LONG_STACK) return STACK_HEAD;
  let height = STACK_HEAD;
  for (const s of stack.snippets) height += CARD_GAP + reckonedHeight(nb, s);
  for (const s of stack.stacks) height += CARD_GAP + reckonedHeight(nb, s);
  return height;
}

/** Where things lie that are put on the ground from a point, one under another in their order: each as high as it is reckoned, a gap between. */
function laidUnder(nb: Notebook, at: Point, ids: readonly string[]): Point[] {
  const x = Math.round(at.x);
  let y = Math.round(at.y);
  return ids.map((id) => {
    const place = { x, y };
    y += Math.round(reckonedHeight(nb, id) + CARD_GAP);
    return place;
  });
}

/** Puts a snippet or a stack into a stack at a place in its order, with the box of that stack on all of it. It has no place on the ground any more. */
function putInto(nb: Notebook, id: string, stack: string, order: string, box: string) {
  const part = yOf(nb, id);
  if (!part) return;
  part.set('in', stack);
  part.set('order', order);
  part.delete('at');
  setBoxDeep(nb, id, box);
}

/** Makes each change one step of undo of its own, whatever came before and follows. */
function oneStep<T>(nb: Notebook, change: () => T): T {
  nb.checkpoint();
  const done = nb.transact(change);
  nb.checkpoint();
  return done;
}

export const stackChanges = {
  /** The stacks that lie loose in a box, the newest first. */
  stacksIn(this: Notebook, box: string): StackRecord[] {
    return [...this.stacks.values()]
      .filter((s) => s.box === box && s.in === null)
      .sort((a, b) => (a.made === b.made ? (a.id < b.id ? 1 : -1) : a.made < b.made ? 1 : -1));
  },

  /**
   * Makes a stack of the snippets and stacks given, in the order given (the
   * caller gives it as the page reads them: on a surface as they are
   * read, in a list as it is listed), and gives its id; none where none of
   * them is there. One that lies in another of them goes with it. The stack
   * lies where the first of them lay: on the surface at its place, or in the
   * stack the first lay in at its place there, or not placed; in its box.
   * Everything in it has that box.
   */
  stack(this: Notebook, ids: readonly string[]): string | null {
    const given = wholes(this, ids);
    if (!given.length) return null;
    const first = given[0];
    const into = inOf(this, first);
    const box = boxOf(this, first);
    const at = into === null ? (this.snippets.get(first)?.at ?? this.stacks.get(first)?.at) : null;
    const order = into === null ? '' : orderOf(this, first);
    const id = newId();
    return oneStep(this, () => {
      const stack = new Y.Map<unknown>();
      stack.set('made', new Date().toISOString());
      if (box !== FIRST_BOX) stack.set('box', box);
      if (at) stack.set('at', { x: Math.round(at.x), y: Math.round(at.y) });
      if (into !== null) {
        stack.set('in', into);
        stack.set('order', order || generateKeyBetween(null, null));
      }
      this.yStacks.set(id, stack);
      const keys = generateNKeysBetween(null, null, given.length);
      given.forEach((g, i) => putInto(this, g, id, keys[i], box));
      return id;
    });
  },

  /**
   * Puts snippets and stacks into a stack before the one given of those in
   * it, or with none at the end, in the order given. A stack is never put
   * into itself or into one under it: those are left out. What was in
   * another place is out of it, and has no place on the ground; everything
   * in what is put has the box of the stack.
   */
  putInStack(this: Notebook, ids: readonly string[], stack: string, before: string | null = null) {
    const target = this.stacks.get(stack);
    if (!target) return;
    const moving = wholes(this, ids).filter((id) => id !== stack && !liesUnder(this, stack, id));
    if (!moving.length) return;
    const going = new Set(moving);
    const all = sequenceOf(this, target);
    // Before one that is itself put: before the next that is not.
    let to = before;
    if (to !== null && going.has(to)) {
      const at = all.findIndex((x) => x.id === to);
      to = all.slice(at + 1).find((x) => !going.has(x.id))?.id ?? null;
    }
    const rest = all.filter((x) => !going.has(x.id));
    const at = to === null ? rest.length : rest.findIndex((x) => x.id === to);
    const place = at < 0 ? rest.length : at;
    const keys = keysBetween(
      rest[place - 1]?.order ?? null,
      rest[place]?.order ?? null,
      moving.length,
    );
    oneStep(this, () => {
      if (keys) {
        moving.forEach((id, i) => putInto(this, id, stack, keys[i], target.box));
        return;
      }
      // Two of one order: all that lie in the stack are ordered anew, as they are to stand.
      const standing = [
        ...rest.slice(0, place),
        ...moving.map((id) => ({ id })),
        ...rest.slice(place),
      ];
      const orders = generateNKeysBetween(null, null, standing.length);
      standing.forEach(({ id }, i) => {
        if (going.has(id)) putInto(this, id, stack, orders[i], target.box);
        else yOf(this, id)?.set('order', orders[i]);
      });
    });
  },

  /**
   * Takes snippets and stacks out of the stack they lie in, loose in its
   * box: placed one under another in the order given, the first at `at`, or
   * not placed where `at` is none. Whatever lies in none is placed at `at`
   * too, and left where it lies where `at` is none.
   */
  takeOut(this: Notebook, ids: readonly string[], at: Point | null) {
    const moving = wholes(this, ids).filter((id) => at !== null || inOf(this, id) !== null);
    if (!moving.length) return;
    const places = at ? laidUnder(this, at, moving) : null;
    oneStep(this, () => {
      moving.forEach((id, i) => {
        const part = yOf(this, id);
        if (!part) return;
        part.delete('in');
        part.delete('order');
        keepBox(part, boxOf(this, id));
        if (places) part.set('at', places[i]);
        else part.delete('at');
      });
    });
  },

  /**
   * Takes a stack apart: what lay directly in it lies where it was, in the
   * order it was in: in the stack it lay in, at its place there; or on the
   * surface where it lay, one under another; or not placed. The stack goes,
   * and the links that ended at it.
   */
  takeApart(this: Notebook, stack: string) {
    const was = this.stacks.get(stack);
    if (!was) return;
    const lying = [...was.snippets, ...was.stacks];
    const up = was.in === null ? null : (this.stacks.get(was.in) ?? null);
    const all = up ? sequenceOf(this, up) : [];
    const here = all.findIndex((x) => x.id === stack);
    const keys = up
      ? keysBetween(all[here - 1]?.order ?? null, all[here + 1]?.order ?? null, lying.length)
      : null;
    const places = !up && was.at ? laidUnder(this, was.at, lying) : null;
    oneStep(this, () => {
      if (up && keys) {
        lying.forEach((id, i) => {
          const part = yOf(this, id);
          part?.set('in', up.id);
          part?.set('order', keys[i]);
        });
      } else if (up) {
        // Two of one order: all that lie in the stack are ordered anew, as they are to stand.
        const standing = [
          ...all.slice(0, here),
          ...lying.map((id) => ({ id })),
          ...all.slice(here + 1),
        ];
        const orders = generateNKeysBetween(null, null, standing.length);
        const moved = new Set(lying);
        standing.forEach(({ id }, i) => {
          const part = yOf(this, id);
          if (moved.has(id)) part?.set('in', up.id);
          part?.set('order', orders[i]);
        });
      } else {
        lying.forEach((id, i) => {
          const part = yOf(this, id);
          if (!part) return;
          part.delete('in');
          part.delete('order');
          if (places) part.set('at', places[i]);
        });
      }
      for (const id of lying) keepBox(yOf(this, id), was.box);
      for (const link of linksTouching(this.yLinks, new Set([stack]))) this.yLinks.delete(link);
      this.yStacks.delete(stack);
    });
  },

  /**
   * Deletes stacks, with all that lies in them at every depth, and the links
   * that end at any of it. Snippets given with them are deleted in the same
   * step, so that what is selected is deleted and undone as one.
   */
  deleteStacks(this: Notebook, ids: readonly string[]) {
    const given = [...new Set(ids)].filter((id) => isThere(this, id));
    if (!given.length) return;
    const held = holding(
      this,
      given.filter((id) => this.stacks.has(id)),
    );
    const snippets = new Set([...held.snippets, ...given.filter((id) => this.snippets.has(id))]);
    oneStep(this, () => {
      for (const link of linksTouching(this.yLinks, new Set([...held.stacks, ...snippets])))
        this.yLinks.delete(link);
      for (const id of snippets) this.ySnippets.delete(id);
      for (const id of held.stacks) this.yStacks.delete(id);
    });
  },

  /** Names a stack; with nothing it has no name, and the interface says what a stack without one is. */
  renameStack(this: Notebook, id: string, name: string) {
    const stack = this.yStacks.get(id);
    if (!stack) return;
    const given = name.replace(/\s+/g, ' ').trim();
    if (given === str(stack.get('name'))) return;
    oneStep(this, () => {
      if (given) stack.set('name', given);
      else stack.delete('name');
    });
  },

  /** Folds the head of a stack on the surface, or opens it. */
  foldStack(this: Notebook, id: string, folded: boolean) {
    const stack = this.yStacks.get(id);
    if (!stack || (stack.get('folded') === true) === folded) return;
    oneStep(this, () => {
      if (folded) stack.set('folded', true);
      else stack.delete('folded');
    });
  },

  /**
   * Moves snippets and stacks to a box, a stack with all it holds: what lay
   * in a stack is out of it, and what is moved is not put anywhere in the
   * box. What lies in another of those given goes with it.
   */
  moveToBox(this: Notebook, ids: readonly string[], box: string) {
    if (box !== FIRST_BOX && !this.yBoxes.has(box)) return;
    const moving = wholes(this, ids).filter((id) => {
      const here = this.snippets.get(id) ?? this.stacks.get(id);
      return here && (here.box !== box || here.in !== null);
    });
    if (!moving.length) return;
    oneStep(this, () => {
      for (const id of moving) {
        const part = yOf(this, id);
        if (!part) continue;
        part.delete('in');
        part.delete('order');
        part.delete('at');
        setBoxDeep(this, id, box);
      }
    });
  },
};
