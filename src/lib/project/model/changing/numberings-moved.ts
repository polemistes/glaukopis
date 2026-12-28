/**
 * The numbers of a text that comes to stand in another element, where that is parted from the one it stood in, or joined to
 * another. What the text says of its numbers it says by the ids of numberings (`numberings.ts`), and those that belonged to
 * the element that it leaves do not reach it any more.
 */

import * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import { TABLES } from '$lib/api/numberings';
import { renamed } from '../families';
import { FORM, raiseForm } from '../form';
import { countsKind } from '../numberings';
import { addNumberingsTo, numberingsKept, turnedOffIn, turnNumberings } from '../numberings-kept';
import { numberingsHeldIn, numbersSaidIn, saysSame, withIds } from '../numberings-read';
import type { Project } from '../project.svelte';
import { hold } from './numberings';

/** What is kept of the numberings of an element, as the document has it now, within a change too. */
const ownNow = (p: Project, element: string) => ({
  own: numberingsKept(p.yNodes.get(element)),
  off: turnedOffIn(p.yNodes.get(element)),
});

/** The numberings that reach an element now by their ids, the nearest of each, but those that are turned off. */
function reachingNow(p: Project, element: string): Map<string, Numbering> {
  const over: string[] = [];
  for (let at: unknown = element; typeof at === 'string' && !over.includes(at);) {
    over.unshift(at);
    at = p.yNodes.get(at)?.get('parent');
  }
  const out = new Map<string, Numbering>();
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
