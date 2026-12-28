/**
 * The numbers of a text that comes to stand in another element, where that is parted from the one it stood in, or joined to
 * another. What the text says of its numbers it says by the ids of numberings (`numberings.ts`), and those that belonged to
 * the element that it leaves do not reach it any more.
 */

import * as Y from 'yjs';
import type { Numbering, NumberSaid } from '$lib/api/numberings';
import { TABLES } from '$lib/api/numberings';
import type { Step } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import { renamed } from '../families';
import { FORM, raiseForm } from '../form';
import { countsItself, countsKind, isGoneOnFrom, unitsOf, type Unit } from '../numberings';
import { addNumberingsTo, numberingsKept, turnedOffIn, turnNumberings } from '../numberings-kept';
import { holding, type Reached } from '../numberings-reach';
import { numberingsHeldIn, numbersSaidIn, saysSame, withIds } from '../numberings-read';
import type { Project } from '../project.svelte';
import { readBody } from '../text';
import { hold } from './numberings';

/** What is kept of the numberings of an element, as the document has it now, within a change too. */
const ownNow = (p: Project, element: string) => ({
  own: numberingsKept(p.yNodes.get(element)),
  off: turnedOffIn(p.yNodes.get(element)),
});

/** The numberings that reach an element now by their ids, the nearest of each, but those that are turned off. `ofType` are those of the document type. */
function reachingNow(
  p: Project,
  element: string,
  ofType: readonly Numbering[] = [],
): Map<string, Numbering> {
  const over: string[] = [];
  for (let at: unknown = element; typeof at === 'string' && !over.includes(at);) {
    over.unshift(at);
    at = p.yNodes.get(at)?.get('parent');
  }
  const out = new Map(ofType.map((of) => [of.id, of]));
  for (const at of over) {
    const { own, off } = ownNow(p, at);
    for (const of of own) out.set(of.id, of);
    for (const id of off) out.delete(id);
  }
  return out;
}

/** Gives an element numberings of its own, last among those that it has. */
function give(p: Project, element: string, numberings: readonly Numbering[]) {
  const node = p.yNodes.get(element);
  if (!node || !numberings.length) return;
  raiseForm(p.doc, FORM);
  addNumberingsTo(node, numberings);
}

/** An element divided: the part that is made an element of its own is numbered as the whole, where it does not stand under that. */
export function shareNumberings(p: Project, from: string, to: string) {
  if (p.yNodes.get(to)?.get('parent') === from) return;
  const { own, off } = ownNow(p, from);
  p.transact(() => {
    give(p, to, own);
    const node = p.yNodes.get(to);
    if (!off.length || !node) return;
    raiseForm(p.doc, FORM);
    turnNumberings(node, off, false);
  });
}

/**
 * What some numberings number in a text, that of each by itself. The lines of the page are told by those that the writer
 * broke: a count of them begins again in the same passages.
 */
function unitsIn(p: Project, blocks: readonly Block[], numberings: readonly Numbering[]) {
  const all = numberings.map((of, n) => ({
    n,
    of: of.numbers === 'page-lines' ? { ...of, numbers: 'lines' as const } : of,
  }));
  const units = unitsOf(blocks, false, all, p.passageKinds);
  return numberings.map((_, n) => units.filter((unit) => unit.n === n));
}

/**
 * What is said by hand in the second part of a text that is divided, so that the numbers there are what they were: `whole`
 * is all that a numbering has in the text as it was, and the other two what it has in the parts.
 */
function saidInRest(
  of: Numbering,
  whole: readonly Unit[],
  first: readonly Unit[],
  rest: readonly Unit[],
): { at: Unit; say: Partial<NumberSaid> }[] {
  if (!rest.length) return [];
  const goesOn = (unit: Unit) => isGoneOnFrom(of, unit);
  /** What each of the second part was in the whole. */
  const were = whole.slice(-rest.length);
  const at = rest[0];
  const counted = countsItself(of, at);
  // One that is in both parts, as a passage, or a line whose midst is the name now, is one still.
  const isInBoth = first.length + rest.length > whole.length && of.numbers !== 'page-lines';
  const isJoined = isInBoth && goesOn(were[0]) && goesOn(first.at(-1)!);
  let wanted = isInBoth ? {} : were[0].said;
  if (isJoined) wanted = { joined: true, ...(counted ? {} : { counted: true }) };
  else if (isInBoth && counted && !goesOn(were[0])) wanted = { counted: false };
  const said: { at: Unit; say: Partial<NumberSaid> }[] = [];
  if (!saysSame(at.said, wanted)) {
    // What was said by hand in the midst of a passage or a paragraph said nothing there, and does not now.
    const nothing = Object.fromEntries(Object.keys(at.said).map((key) => [key, undefined]));
    said.push({ at, say: { ...nothing, ...wanted } });
  }
  if (isJoined || of.again !== 'passage') return said;
  const last = whole.slice(0, first.length).findLast(goesOn);
  const next = were.findIndex(goesOn);
  if (next < 0 || were[next].run !== last?.run) return said;
  const { again, joined, number } = were[next].said;
  if (again === undefined && !joined && !number)
    said.push({ at: rest[next], say: { again: false } });
  return said;
}

/**
 * The same division, once both parts stand as they are to be: where it fell within a passage, the first line of the second
 * part says of each numbering what keeps its numbers as they were, that the count does not begin again there, or that the
 * passage is a part of the one before. `whole` is the text as it was, and `reached` the numberings that reached it. Nothing
 * is said of one that begins again in each element, nor of one that the second part has as its own from now on.
 */
export function goOnInRest(
  p: Project,
  from: string,
  to: string,
  whole: readonly Block[],
  reached: readonly Reached[],
) {
  const isUnder = p.yNodes.get(to)?.get('parent') === from;
  const numberings = holding(reached)
    .filter(({ of, at }) => of.again !== 'element' && (isUnder || at !== from))
    .map(({ of }) => of);
  if (!numberings.length) return;
  const [all, first, rest] = [whole, p.blocksOf(from), p.blocksOf(to)].map((blocks) =>
    unitsIn(p, blocks, numberings),
  );
  const said = numberings.flatMap((of, n) =>
    saidInRest(of, all[n], first[n], rest[n]).map((one) => ({ ...one, of })),
  );
  if (!said.length) return;
  // From the end, since what is put in at the beginning of a line moves what comes after it.
  const isLine = (of: Numbering) => Number(of.numbers !== 'places' && of.numbers !== 'page-lines');
  said.sort((a, b) => b.at.spot.at - a.at.spot.at || isLine(a.of) - isLine(b.of));
  p.transact(() => {
    for (const { at, of, say } of said) p.sayNumber({ element: to, ...at.spot }, of, say);
  });
}

const blockOf = ([step]: readonly Step[]): number =>
  typeof step === 'object' && 'block' in step ? step.block : 0;

/**
 * A text has been joined to that of another element, in which it stands from a block on. What its first numbers said only so
 * that the count went on, or so that the passage was one with that before it, is said no more where that is so by itself.
 */
export function settleJoined(
  p: Project,
  into: string,
  block: number,
  ofType: readonly Numbering[] = [],
) {
  const numberings = [...reachingNow(p, into, ofType).values()];
  const text = p.fragment(into, 'body');
  if (!numberings.length || !text) return;
  const units = unitsIn(p, readBody(text, p.passageKinds), numberings);
  const isBefore = (unit: Unit) => blockOf(unit.spot.steps) < block;
  p.transact(() => {
    for (const [n, of] of numberings.entries()) {
      /** Has something said no more of the first of some places that says it. */
      const settle = (
        spots: readonly Pick<Unit['spot'], 'steps' | 'at'>[],
        is: (said: NumberSaid) => boolean,
        change: Partial<NumberSaid>,
      ) => {
        const spot = spots
          .map((one) => ({ element: into, ...one }))
          .find((one) => is(p.numberSaid(one, of) ?? {}));
        if (spot) p.sayNumber(spot, of, change);
      };
      if (of.numbers === 'passages') {
        const over = units[n].find((unit) => isBefore(unit) && blockOf(unit.upto ?? []) >= block);
        const more = over ? blockOf(over.upto!) + 1 - block : 0;
        settle(
          Array.from({ length: more }, (_, k) => ({ steps: [{ block: block + k }], at: 0 })),
          (said) => !!said.joined,
          { joined: undefined },
        );
        continue;
      }
      if (of.again === 'page' || typeof of.again === 'object') continue;
      const last = units[n].findLast((unit) => isBefore(unit) && isGoneOnFrom(of, unit));
      const next = units[n].find((unit) => !isBefore(unit) && isGoneOnFrom(of, unit));
      if (!last || !next || (of.again === 'passage' && last.run !== next.run)) continue;
      // What is said of a line of the page stands after the mark of the line.
      const { steps, at } = next.spot;
      const spots = of.numbers === 'page-lines' ? [next.spot, { steps, at: at + 1 }] : [next.spot];
      settle(spots, (said) => said.again === false, { again: undefined });
    }
  });
}

/** The paragraphs among some parts of a text, each with whether it stands in a table, and what else stands in their lines. */
function* within(
  parts: readonly unknown[],
  inTable = false,
): Generator<{ el: Y.XmlElement; inTable: boolean }> {
  for (const el of parts) {
    if (!(el instanceof Y.XmlElement)) continue;
    yield { el, inTable };
    yield* within(el.toArray(), inTable || el.nodeName === 'tabular');
  }
}

const set = (el: Y.XmlElement, name: string, value: unknown) =>
  el.setAttribute(name, value as string);

/** Has what a text says of some numberings be said of others, by their ids. */
function renameIn(parts: readonly unknown[], ids: ReadonlyMap<string, string>) {
  const anew = <T>(said: Record<string, T>) =>
    Object.fromEntries(Object.entries(said).map(([id, one]) => [ids.get(id) ?? id, one]));
  for (const { el } of within(parts)) {
    const name = el.nodeName;
    const by = name === 'place' && ids.get(el.getAttribute('numbering') ?? '');
    if (by) set(el, 'numbering', by);
    const [numbers, held] = [
      numbersSaidIn(el.getAttribute('numbers')),
      numberingsHeldIn(el.getAttribute('numberings')),
    ];
    if (numbers) set(el, 'numbers', anew(numbers));
    if (held) set(el, 'numberings', anew(held));
  }
}

/** Has what points to words of a text, by the number that they have in one of some numberings, point to it by the other. */
function pointersRenamed(p: Project, text: string, ids: ReadonlyMap<string, string>) {
  const targets = new Set(p.node(text)?.targets.map(({ id }) => id));
  if (!targets.size) return;
  for (const node of p.yNodes.values()) {
    const body = node.get('body');
    for (const { el } of within(body instanceof Y.XmlFragment ? body.toArray() : [])) {
      if (el.nodeName !== 'crossref' || !targets.has(el.getAttribute('target') ?? '')) continue;
      const by = ids.get(el.getAttribute('numbering') ?? '');
      if (by) set(el, 'numbering', by);
    }
  }
}

/**
 * The text of an element has been joined to that of another, `moved` in it, and the element it was of goes. Its numbers stay
 * as they are, and no other text is given any: a numbering of the one that goes is the other's from then on, turned on for
 * these paragraphs alone, and one that was turned off for it is turned off for these. Where the other has one that says the
 * same, that is the one that numbers them.
 */
export function joinNumberings(p: Project, from: string, into: string, moved: readonly unknown[]) {
  const { own, off } = ownNow(p, from);
  const reaching = reachingNow(p, into);
  const kinds = p.passageKinds;
  const ids = new Map<string, string>();
  const now = (id: string) => ids.get(id) ?? id;
  let left = own.filter((of) => !reaching.has(of.id) && !off.includes(of.id));
  for (let found = true; found;) {
    found = false;
    // One that begins again at another is as the other's where what it begins at is.
    for (const of of left) {
      const [said, others] = [withIds(of, now), [...reaching.values()]];
      const same = others.find((one) => saysSame({ ...one, id: '' }, { ...said, id: '' }));
      if (!same) continue;
      ids.set(of.id, same.id);
      found = true;
    }
    left = left.filter((of) => !ids.has(of.id));
  }
  const wasOff = off.filter((id) => reaching.has(id));
  if (!left.length && !ids.size && !wasOff.length) return;
  p.transact(() => {
    if (ids.size) {
      renameIn(moved, ids);
      pointersRenamed(p, from, ids);
    }
    const paragraphs = [...within(moved)].filter(({ el }) => el.nodeName === 'paragraph');
    for (const { el, inTable } of paragraphs) {
      const kind = renamed(String((el.getAttribute('kind') as unknown) || 'text'));
      const held = numberingsHeldIn(el.getAttribute('numberings')) ?? {};
      for (const of of left) {
        if (of.numbers === 'places' || of.chosen || held[of.id] !== undefined) continue;
        if ((!inTable || of.kinds?.[TABLES]) && countsKind(of, kind, kinds)) hold(el, of.id, true);
      }
      for (const id of wasOff) hold(el, id, false);
    }
    give(
      p,
      into,
      left
        .map((of) => withIds(of, now))
        .map((of) => (of.numbers === 'places' ? of : { ...of, chosen: true as const })),
    );
  });
}
