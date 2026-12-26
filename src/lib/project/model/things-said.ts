/**
 * What is said on the pages within a thing of a text, a table, an image or a
 * formula, as it is taken from one and put at another. An adjustment is kept at
 * its place as a relative position of the shared document (`spots.ts`), which
 * follows the thing only while it is the same thing there; and the binding of
 * the editor makes a new one wherever a thing is moved, so that what was kept
 * at the old no longer finds it. It is therefore taken, with its places counted
 * from the thing, and put at the thing it is now (`editor/things-moved.ts`).
 * So is what is said of its captions, which are paragraphs beside it and go
 * along with it: with them it is told how far from the thing they stand.
 *
 * What is said of the columns, the rows and the cells of a table is said by
 * what they are called (`column-2:columnWidth`) while it is taken, and marked anew on
 * the table it is put at (`table-parts.ts`), so that the marks need not go
 * with its cells through the clipboard.
 */

import * as Y from 'yjs';
import type { Spot } from '$lib/api/pages';
import { besideWay, placeIn } from './changing/captions';
import { ADJUSTED, type Adjustment } from './changing/designs';
import type { Project } from './project.svelte';
import { lengthOf, sameWay, shared, sharedBlocks, standingsOf, type Parts } from './spots';

/** What stands in a text by itself and is moved whole: an image, a table, a formula. */
export const THINGS: readonly string[] = ['figure', 'tabular', 'equation'];

/** What holds things beside the text: a row of them, two texts side by side and their sides, a table and its cells. */
const HOLDERS: readonly string[] = [
  'row',
  'parallel',
  'parallel_side',
  'tabular',
  'table',
  'table_row',
  'table_cell',
  'table_header',
];

/**
 * The things of a text in the shared document by their ids, those in a row,
 * beside another text and in the cells of a table too. The first of two that have the same id, as two that
 * someone else made at once: the editor gives the other another.
 */
export function thingsOf(text: Y.XmlFragment | Y.XmlElement): Map<string, Y.XmlElement> {
  const out = new Map<string, Y.XmlElement>();
  const within = (part: Y.XmlFragment | Y.XmlElement) => {
    for (const child of part.toArray()) {
      if (!(child instanceof Y.XmlElement)) continue;
      if (THINGS.includes(child.nodeName)) {
        const id = child.getAttribute('id') as unknown;
        if (typeof id === 'string' && id && !out.has(id)) out.set(id, child);
      }
      if (HOLDERS.includes(child.nodeName)) within(child);
    }
  };
  within(text);
  return out;
}

/** What was said within a thing: the adjustments by their ids, and the same with their places counted from the thing. */
export interface SaidWithin {
  ids: string[];
  said: { one: Adjustment; beside: number }[];
}

/** Whether a way begins with another, and what is left of it after that. */
function after(steps: Spot['steps'], begins: readonly Spot['steps'][number][]) {
  return steps.length >= begins.length && sameWay(steps.slice(0, begins.length), begins)
    ? steps.slice(begins.length)
    : null;
}

const partsOf = (p: Project, element: string): Parts => ({
  title: p.fragment(element, 'title'),
  body: p.fragment(element, 'body'),
});

/**
 * What is said within each of some things of the text of an element, by the
 * things' ids, and of its captions; nothing of those within which nothing is
 * said. Only what is all within one: a stretch from it into the text after it
 * stays. What is said of an image in a cell is that image's, and not the table's.
 */
export function saidWithin(
  p: Project,
  element: string,
  things: ReadonlyMap<string, Y.XmlElement>,
): Map<string, SaidWithin> {
  const out = new Map<string, SaidWithin>();
  const node = p.yNodes.get(element);
  // Most texts have nothing adjusted in them: then nothing is read.
  if (!node || ![...node.keys()].some((key) => key.startsWith(ADJUSTED))) return out;
  const standings = standingsOf(partsOf(p, element));
  const ways = [...things].flatMap(([id, thing]) => {
    const steps = standings(thing, 'thing')?.steps;
    if (!steps) return [];
    const captions = p.captionsAt(element, steps).map((caption) => ({
      id,
      steps: caption,
      by: placeIn(caption)! - placeIn(steps)!,
    }));
    return [{ id, steps, by: 0 }, ...captions];
  });
  if (!ways.length) return out;
  ways.sort((a, b) => b.steps.length - a.steps.length);
  for (const one of p.adjustmentsOf(element)) {
    const { id: adjustment, element: _of, from, to, ...rest } = one;
    if (!from) continue;
    for (const { id, steps, by } of ways) {
      const first = after(from.steps, steps);
      const last = to ? after(to.steps, steps) : null;
      if (!first || (to && !last)) continue;
      const said: Adjustment = {
        ...rest,
        from: { steps: first, at: from.at },
        ...(to && last ? { to: { steps: last, at: to.at } } : {}),
      };
      const within = out.get(id) ?? { ids: [], said: [] };
      within.ids.push(adjustment);
      within.said.push({ one: said, beside: by });
      out.set(id, within);
      break;
    }
  }
  return out;
}

/** Whether any of some adjustments of an element can be read, which is so where what it was made at is in the text. */
export function standsIn(p: Project, element: string, ids: readonly string[]): boolean {
  if (!p.yNodes.get(element)) return false;
  return p.adjustmentsOf(element).some((one) => ids.includes(one.id));
}

/** Lets some adjustments of an element go whole, as part of the change that moves what they were made at. */
export function letGo(p: Project, element: string, ids: readonly string[]) {
  const node = p.yNodes.get(element);
  if (!node) return;
  p.transact(() => {
    for (const id of ids) node.delete(ADJUSTED + id);
  });
}

/**
 * Has a thing in the text of an element said of it what was said within another: as part of the change
 * that put it there. Whether it could be, which it cannot where the thing is not counted in the text, as a
 * table with no rows.
 */
export function putWithin(
  p: Project,
  element: string,
  thing: Y.XmlElement,
  said: SaidWithin['said'],
): boolean {
  const steps = standingsOf(partsOf(p, element))(thing, 'thing')?.steps;
  if (!steps) return false;
  const captions = p.captionsAt(element, steps);
  p.transact(() => {
    for (const { one, beside: by } of said) {
      const place = besideWay(steps, by);
      // The captions that it had and has no longer are no place for what was said of them.
      if (by && !captions.some((caption) => sameWay(caption, place))) continue;
      const { from, to, ...rest } = one;
      const at = (spot: Omit<Spot, 'element'>) => ({
        steps: [...place, ...spot.steps],
        at: spot.at,
      });
      p.adjust(element, {
        ...rest,
        ...(from ? { from: at(from) } : {}),
        ...(to ? { to: at(to) } : {}),
      });
    }
  });
  return true;
}

// ---- a text, or the rest of one, that is moved to another element ----

/** What was said within a text that is moved: the adjustments by their ids, and the same with their blocks counted from the first that is. */
export interface SaidInText {
  ids: string[];
  said: Adjustment[];
}

type Step = Spot['steps'][number];

const blockOf = (step: Step | undefined): number | null =>
  typeof step === 'object' && 'block' in step ? step.block : null;

/**
 * What is said within the text of an element from one of its blocks on, that is
 * to stand in another. Of that block itself, where it is parted, only what is said of its letters
 * from `letters` on: they are counted from there.
 */
export function saidInText(p: Project, element: string, block = 0, letters = 0): SaidInText {
  const out: SaidInText = { ids: [], said: [] };
  for (const one of p.adjustmentsOf(element)) {
    const { id, element: _of, from, to, ...rest } = one;
    const first = blockOf(from?.steps[0]);
    if (!from || first === null || first < block) continue;
    const isParted = letters > 0 && first === block;
    if (isParted && (from.steps.length > 1 || from.at < letters)) continue;
    const at = (spot: Omit<Spot, 'element'>) => {
      const n = blockOf(spot.steps[0]) ?? block;
      const less = letters > 0 && n === block ? letters : 0;
      return { steps: [{ block: n - block }, ...spot.steps.slice(1)], at: spot.at - less };
    };
    out.ids.push(id);
    out.said.push({ ...rest, from: at(from), ...(to ? { to: at(to) } : {}) });
  }
  return out;
}

/**
 * Has the text of an element said of it what was said of it where it stood, once it stands in this one from a block
 * on, and lets go of it there. What it was tied to is tied to this.
 */
export function moveSaid(
  p: Project,
  from: string,
  into: string,
  { ids, said }: SaidInText,
  block = 0,
) {
  if (!ids.length) return;
  p.transact(() => {
    letGo(p, from, ids);
    const at = (spot: Omit<Spot, 'element'>) => ({
      steps: [{ block: blockOf(spot.steps[0])! + block }, ...spot.steps.slice(1)],
      at: spot.at,
    });
    said.forEach((one, n) =>
      p.adjust(
        into,
        {
          ...one,
          ...(one.from ? { from: at(one.from) } : {}),
          ...(one.to ? { to: at(one.to) } : {}),
        },
        ids[n],
      ),
    );
    const ties = new Set(said.flatMap((one) => (one.on === 'tie' ? [one.said.tie] : [])));
    if (!ties.size) return;
    for (const node of p.nodes.keys())
      for (const { id, element: _of, ...one } of p.adjustmentsOf(node))
        if (one.on === 'tie' && one.said.with === from && ties.has(one.said.tie))
          p.adjust(node, { ...one, said: { ...one.said, with: into } }, id);
  });
}

/**
 * The same of the rest of a text, which is to be an element of its own and has been written there, before it is
 * taken out of the one it was in: which of its blocks it begins at, and at which letter of that, is told by what is
 * left of it in the other, since it is the same from there to the end.
 */
export function moveSaidOfRest(p: Project, from: string, into: string) {
  const [source, target] = [p.fragment(from, 'body'), p.fragment(into, 'body')];
  if (!source || !target) return;
  const [all, rest] = [sharedBlocks(source), sharedBlocks(target)];
  const first = all.length - rest.length;
  if (!rest.length || first < 0) return;
  const letters = lengthOf(shared, all[first]) - lengthOf(shared, rest[0]);
  moveSaid(p, from, into, saidInText(p, from, first, Math.max(0, letters)));
}
