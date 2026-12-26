/**
 * Two texts kept in step all through, as the window reads, writes and tells it.
 * Two elements are in step by a tie with no place, said as two halves, one in
 * each element, the same `tie` in both, each naming the other by `with` and
 * saying the `ways` that were chosen (`Adjustment.said` in
 * `project/model/changing/designs.ts`; the engine reads them in
 * `crates/pages/src/set/ties.rs`). None is on until it is chosen; where the
 * last is taken off, both halves go. What each way finds in two elements is the
 * core's (`pagesInStep`): nothing is counted here. Plain functions over the
 * project, tested on their own.
 */

import type { InStepFound, PageMap } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { Adjusted } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { newId } from '$lib/util/id';
import type { About } from '../told';

/** The ways in which two texts are kept in step, in the order they are offered and said. */
export const WAYS = ['numbers', 'paragraphs', 'evenly'] as const;
export type Way = (typeof WAYS)[number];

/** An element in step with another, as one of the two has it. */
export interface InStep {
  /** The other element. */
  with: string;
  /** What tells the two halves of this tie from those of another. */
  tie: string;
  /** The ways that are chosen, in their order: those of either half, as the engine reads them. */
  ways: Way[];
  /** The halves, by the ids of the adjustments: the one in this element, then the one in the other. */
  halves: [string, string];
}

/** Whether an adjustment is half of two texts kept in step all through: a tie with no place. */
export const isInStep = (one: Pick<Adjusted, 'on' | 'from'>) => one.on === 'tie' && !one.from;

const text = (value: unknown) => (typeof value === 'string' && value ? value : null);

/** The ways a half says, in their order. */
const waysOf = (said: Adjusted['said']): Way[] => {
  const ways = Array.isArray(said.ways) ? said.ways : [];
  return WAYS.filter((way) => ways.includes(way));
};

/** The halves in an element that keep it in step with another, by what they name. */
function halvesOf(project: Project, element: string): Adjusted[] {
  return project
    .adjustedIn(element)
    .filter((one) => isInStep(one) && text(one.said.tie) && text(one.said.with));
}

/**
 * The elements that an element is in step with, each once, the first in the
 * order of the document. A half whose other half is not there does nothing,
 * as in the engine, and is not told.
 */
export function inStepOf(project: Project, at: string, element: string): InStep[] {
  const out = new Map<string, InStep>();
  for (const one of halvesOf(project, element)) {
    const other = one.said.with as string;
    if (out.has(other)) continue;
    const there = halvesOf(project, other).find(
      (half) => half.said.tie === one.said.tie && half.said.with === element,
    );
    if (!there) continue;
    const ways = new Set([...waysOf(one.said), ...waysOf(there.said)]);
    out.set(other, {
      with: other,
      tie: one.said.tie as string,
      ways: WAYS.filter((way) => ways.has(way)),
      halves: [one.id, there.id],
    });
  }
  const order = project.tree(at).sequence;
  return [...out.values()].sort((a, b) => order.indexOf(a.with) - order.indexOf(b.with));
}

/**
 * Keeps two elements in step by the ways given, as part of a change of the
 * writer's: both halves are written, or let go where no way is left. What
 * else ties them all through, as halves that two writers made at once, or
 * one whose other half is gone, goes.
 */
export function keepInStep(
  project: Project,
  at: string,
  a: string,
  b: string,
  ways: readonly Way[],
) {
  const now = inStepOf(project, at, a).find((one) => one.with === b);
  const chosen = WAYS.filter((way) => ways.includes(way));
  // What is no longer to be: all halves of the two that name each other, but for those that are written anew.
  letGoBetween(project, a, b, chosen.length ? now?.halves : []);
  if (!chosen.length) return;
  const tie = now?.tie ?? newId();
  const said = (id: string | undefined, element: string, other: string) => {
    const before = id ? project.adjustedIn(element).find((one) => one.id === id)?.said : undefined;
    return { ...before, tie, with: other, ways: [...chosen] };
  };
  project.adjust(a, { on: 'tie', said: said(now?.halves[0], a, b) }, now?.halves[0]);
  project.adjust(b, { on: 'tie', said: said(now?.halves[1], b, a) }, now?.halves[1]);
}

/** Lets go of the halves in two elements that keep them in step with each other, but for those given. */
function letGoBetween(project: Project, a: string, b: string, but: readonly string[] = []) {
  for (const [here, there] of [
    [a, b],
    [b, a],
  ])
    for (const half of halvesOf(project, here))
      if (half.said.with === there && !but.includes(half.id))
        project.letAdjustmentGo(here, half.id);
}

/** Lets two texts be in step no more, by half of it: both halves go, as part of a change of the writer's. */
export function letInStepGo(project: Project, half: Adjusted) {
  const other = text(half.said.with);
  if (other) letGoBetween(project, half.element, other);
  else project.letAdjustmentGo(half.element, half.id);
}

/** Whether one element stands under another, or is it. */
function related(project: Project, a: string, b: string): boolean {
  const { parent } = project.tree();
  const over = (low: string, high: string) => {
    for (let at: string | null | undefined = low; at; at = parent.get(at))
      if (at === high) return true;
    return false;
  };
  return over(a, b) || over(b, a);
}

/**
 * The texts that an element can be kept in step with: the elements that other
 * boxes of the document contain, and the elements of the running text on the
 * page; those it is in step with among them, whatever boxes they have. Not
 * itself, nor one over it or under it, nor the top of the document. In the
 * order of the document.
 */
export function inStepCandidates(
  about: Pick<About, 'project' | 'at' | 'boxed'>,
  element: string,
  map: PageMap | null | undefined,
): string[] {
  const { project, at } = about;
  const tree = project.tree(at);
  const found = new Set<string>(Object.keys(about.boxed ?? {}));
  for (const box of map?.boxes ?? [])
    if (box.carries === 'text')
      for (const thing of box.things) if (thing.place.element) found.add(thing.place.element);
  for (const one of inStepOf(project, at, element)) found.add(one.with);
  // One that is not printed in the text is there for the box that shows it.
  return tree.sequence.filter((id) => id !== at && found.has(id) && !related(project, id, element));
}

// ---- in words ----

/** What each way is called where it is chosen, and in a few words where it is told. */
const NAMES: Readonly<Record<Way, [string, string]>> = {
  numbers: ['pages-in-step-numbers', 'pages-in-step-short-numbers'],
  paragraphs: ['pages-in-step-paragraphs', 'pages-in-step-short-paragraphs'],
  evenly: ['pages-in-step-evenly', 'pages-in-step-short-evenly'],
};

/** What a way is called where it is chosen. */
export const wayName = (way: Way) => t(NAMES[way][0]);

/** What a way found in two elements, the one of the box first. */
export function foundTold(way: Way, found: InStepFound): string {
  switch (way) {
    case 'numbers':
      return t('pages-in-step-found-numbers', { count: found.numbers });
    case 'paragraphs':
      return t('pages-in-step-found-paragraphs', {
        one: found.paragraphs[0],
        other: found.paragraphs[1],
      });
    case 'evenly':
      return t('pages-in-step-found-by-hand', { count: found.byHand });
  }
}

/** The ways that two elements are in step by, in a few words. */
export const waysTold = (ways: readonly Way[]) => ways.map((way) => t(NAMES[way][1])).join(', ');

// ---- on a page ----

/** Two elements in step, as told of a page: the half of the one whose box comes first there. */
export interface InStepHere extends InStep {
  element: string;
}

/** All texts of a document that are kept in step all through, each pair once, told of the first in its order. */
export function inStepIn(project: Project, at: string): InStepHere[] {
  const seen = new Set<string>();
  const saying = new Set(project.elementsOfPages());
  const elements = saying.size ? project.tree(at).sequence.filter((id) => saying.has(id)) : [];
  return elements.flatMap((element) =>
    inStepOf(project, at, element).flatMap((one) => {
      if (seen.has(one.tie)) return [];
      seen.add(one.tie);
      return [{ ...one, element }];
    }),
  );
}

/**
 * The texts kept in step all through that have a box on a page, each pair
 * once: told of the element whose box comes first on the page, as in step
 * with the other.
 */
export function inStepOn(project: Project, at: string, map: PageMap | null | undefined) {
  const out: InStepHere[] = [];
  const seen = new Set<string>();
  for (const box of map?.boxes ?? []) {
    if (box.carries !== 'element' || !box.said) continue;
    for (const one of inStepOf(project, at, box.said)) {
      if (seen.has(one.tie)) continue;
      seen.add(one.tie);
      out.push({ ...one, element: box.said });
    }
  }
  return out;
}
