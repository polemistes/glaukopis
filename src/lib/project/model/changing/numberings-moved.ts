/**
 * The numbers of a text that comes to stand in another element, where that is parted from the one it stood in, or joined to
 * another. What the text says of its numbers it says by the ids of numberings (`numberings.ts`), and those that belonged to
 * the element that it leaves do not reach it any more.
 */

import * as Y from 'yjs';
import type { Numbering, NumberSaid } from '$lib/api/numberings';
import type { Step } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import { kindsAt } from '../document-kinds';
import { FORM, raiseForm } from '../form';
import {
  countsItself,
  countText,
  isGoneOnFrom,
  standingIn,
  unitsOf,
  type CountedTo,
  type Unit,
} from '../numberings';
import { addNumberingsTo, numberingsKept, turnedOffIn, turnNumberings } from '../numberings-kept';
import { holding, numberingsReaching, type Reached } from '../numberings-reach';
import { numberingsTurnedIn, numbersSaidIn, saysSame, withIds } from '../numberings-read';
import { turnedFor } from '../numberings-turned';
import type { Project } from '../project.svelte';
import { isWithoutText } from '../standing';
import { readBody } from '../text';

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

/** The element that has a numbering which reaches another; of one of the document type, that of the document. */
function ownerOf(p: Project, element: string, id: string): string {
  const seen = new Set<string>();
  for (let at: unknown = element; typeof at === 'string' && !seen.has(at);) {
    if (ownNow(p, at).own.some((of) => of.id === id)) return at;
    seen.add(at);
    at = p.yNodes.get(at)?.get('parent');
  }
  return p.pagesOf(element);
}

/**
 * A numbering that reaches an element, as it stands where the text of that begins: a stretch goes on from the texts before
 * it, so that one that was started there is given as one that is started at the top, and one that was stopped as one that
 * is not. An element that is not under the one that the numbering belongs to has no texts before it.
 *
 * The texts before it are those of the tree in its order, without what is left out of the text with all under it. That is the
 * order of the document but where its type has a part stand elsewhere than in the tree. The walk of a document itself
 * (`document.ts`) is not asked: it knows the names of the parts, and with them the words of the window, which what reads
 * texts in a thread of its own, as the search does, cannot have (`earlier/` brings this file there).
 */
function asItBegins(p: Project, element: string, of: Numbering): Numbering {
  const owner = ownerOf(p, element, of.id);
  const tree = p.tree(owner);
  if (!tree.sequence.includes(element)) return of;
  let on = !of.chosen;
  const out = new Set<string>();
  for (const id of tree.sequence) {
    if (id === element) break;
    const over = tree.parent.get(id);
    if ((!!over && out.has(over)) || (id !== owner && isWithoutText(p.node(id)))) {
      out.add(id);
      continue;
    }
    const its = numberingsReaching(p, id, [of]).find((one) => one.of.id === of.id);
    if (!its || its.off || (its.at ?? owner) !== owner) continue;
    for (const one of standingIn(p.blocksOf(id), of, on)) if (!one.text) on = one.after;
  }
  return on === !!of.chosen ? { ...of, chosen: on ? undefined : true } : of;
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
 * What some numberings number in the text of an element, that of each by itself, and how far the count has come after it. The lines of the
 * page are told by those that the writer broke: a count of them begins again at the same starts. `before` is how far the
 * count had come before the text: with nothing, each numbering is on or not as it says itself (`asItBegins`).
 */
function unitsIn(
  p: Project,
  element: string,
  blocks: readonly Block[],
  numberings: readonly Numbering[],
  before?: CountedTo,
) {
  const all = numberings.map((of, n) => ({
    n,
    of: of.numbers === 'page-lines' ? { ...of, numbers: 'lines' as const } : of,
  }));
  const found = unitsOf(blocks, false, all, kindsAt(p, element), before);
  return {
    units: numberings.map((_, n) => found.units.filter((unit) => unit.n === n)),
    after: countText(found, all, before).after,
  };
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
  // One that is in both parts, as a line whose midst is the name now, is one still.
  const isInBoth = first.length + rest.length > whole.length && of.numbers !== 'page-lines';
  const isJoined = isInBoth && goesOn(were[0]) && goesOn(first.at(-1)!);
  let wanted = isInBoth ? {} : were[0].said;
  if (isJoined) wanted = { joined: true, ...(counted ? {} : { counted: true }) };
  else if (isInBoth && counted && !goesOn(were[0])) wanted = { counted: false };
  const said: { at: Unit; say: Partial<NumberSaid> }[] = [];
  if (!saysSame(at.said, wanted)) {
    // What was said by hand in the midst of a paragraph said nothing there, and does not now.
    const nothing = Object.fromEntries(Object.keys(at.said).map((key) => [key, undefined]));
    said.push({ at, say: { ...nothing, ...wanted } });
  }
  return said;
}

/**
 * The same division, once both parts stand as they are to be: the first line of the second part says of each numbering what
 * keeps its numbers as they were. A stretch goes on from the first part into the second by itself, and the count with it.
 * `whole` is the text as it was, and `reached` the numberings that reached it. Nothing is said of one that begins again in
 * each element, nor of one that the second part has as its own from now on.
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
  const begun = numberings.map((of) => asItBegins(p, from, of));
  const [all, first] = [whole, p.blocksOf(from)].map((blocks) => unitsIn(p, from, blocks, begun));
  const rest = unitsIn(p, to, p.blocksOf(to), begun, first.after);
  const said = numberings.flatMap((of, n) =>
    saidInRest(of, all.units[n], first.units[n], rest.units[n]).map((one) => ({ ...one, of })),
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
 * that the count went on, or so that the stretch was one with that before it, is said no more where that is so by itself.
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
  const begun = numberings.map((of) => asItBegins(p, into, of));
  const { units } = unitsIn(p, into, readBody(text), begun);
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
      if (!last || !next || (of.again === 'start' && last.run !== next.run)) continue;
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
    const [numbers, turned] = [
      numbersSaidIn(el.getAttribute('numbers')),
      numberingsTurnedIn(el.getAttribute('numberings')),
    ];
    if (numbers) set(el, 'numbers', anew(numbers));
    if (turned) set(el, 'numberings', anew(turned));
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
 * The text of an element has been joined to that of another, `moved` in it from a block on, and the element it was of goes.
 * Its numbers stay as they are, and no other text is given any: a numbering of the one that goes is the other's from then
 * on, started where the text that came begins and stopped after it, and one that was turned off for it is stopped for these
 * paragraphs. Where the other has one that says the same, that is the one that numbers them.
 */
export function joinNumberings(
  p: Project,
  from: string,
  into: string,
  moved: readonly unknown[],
  block: number,
) {
  const { own, off } = ownNow(p, from);
  const reaching = reachingNow(p, into);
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
    const text = p.fragment(into, 'body');
    const blocks = text ? readBody(text) : [];
    const isMoved = ({ steps }: { steps: readonly Step[] }) => blockOf(steps) >= block;
    for (const of of left) {
      // The numbers of places stand wherever they were put.
      if (of.numbers === 'places') continue;
      // It is the other's from now on, and on only where it is started: in the text itself, where it was on as that began.
      const came = [...standingIn(blocks, of, false)].filter((one) => isMoved(one) && !one.text);
      const [first, last] = [came.at(0), came.at(-1)];
      if (!first || !last) continue;
      const starts = !of.chosen && first.p.numberings?.[of.id]?.from === undefined;
      if (starts) p.turnNumberingAt(into, of.id, [{ steps: first.steps, from: true }]);
      let on = !of.chosen;
      for (const { p: paragraph } of came) {
        const said = paragraph.numberings?.[of.id];
        on = said?.after ?? said?.from ?? on;
      }
      // What comes after the text, as the elements under the other, it is not to reach.
      if (on) p.turnNumberingAt(into, of.id, [{ steps: last.steps, after: false }]);
    }
    for (const id of wasOff) {
      const of = reaching.get(id)!;
      const ways = [...standingIn(blocks, of, false)].filter(isMoved).map(({ steps }) => steps);
      const isOn = !asItBegins(p, into, of).chosen;
      p.turnNumberingAt(into, id, turnedFor(blocks, of, isOn, ways, false, true));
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
