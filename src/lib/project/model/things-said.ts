/**
 * What is said on the pages within a thing of a text, a table, an image or a
 * formula, as it is taken from one and put at another. An adjustment is kept at
 * its place as a relative position of the shared document (`spots.ts`), which
 * follows the thing only while it is the same thing there; and the binding of
 * the editor makes a new one wherever a thing is moved, so that what was kept
 * at the old no longer finds it. It is therefore taken, with its places counted
 * from the thing, and put at the thing it is now (`project/things-moved.ts`).
 *
 * What is said of the columns, the rows and the cells of a table is said by
 * what they are called (`column-2:width`) while it is taken, and marked anew on
 * the table it is put at (`table-parts.ts`), so that the marks need not go
 * with its cells through the clipboard.
 */

import * as Y from 'yjs';
import type { Spot } from '$lib/api/pages';
import { ADJUSTED, type Adjustment } from './changing/designs';
import type { Project } from './project.svelte';
import { sameWay, standingsOf, type Parts } from './spots';

/** What stands in a text by itself and is moved whole: an image, a table, a formula. */
export const THINGS: readonly string[] = ['figure', 'tabular', 'equation'];

/** What holds things beside the text: a row of them, two texts side by side and their sides. */
const HOLDERS: readonly string[] = ['row', 'parallel', 'parallel_side'];

/**
 * The things of a text in the shared document by their ids, those in a row and
 * beside another text too. The first of two that have the same id, as two that
 * someone else made at once: the editor gives the other another.
 */
export function thingsOf(text: Y.XmlFragment | Y.XmlElement): Map<string, Y.XmlElement> {
  const out = new Map<string, Y.XmlElement>();
  const within = (part: Y.XmlFragment | Y.XmlElement) => {
    for (const child of part.toArray()) {
      if (!(child instanceof Y.XmlElement)) continue;
      if (HOLDERS.includes(child.nodeName)) within(child);
      else if (THINGS.includes(child.nodeName)) {
        const id = child.getAttribute('id') as unknown;
        if (typeof id === 'string' && id && !out.has(id)) out.set(id, child);
      }
    }
  };
  within(text);
  return out;
}

/** What was said within a thing: the adjustments by their ids, and the same with their places counted from the thing. */
export interface SaidWithin {
  ids: string[];
  said: Adjustment[];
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
 * things' ids; nothing of those within which nothing is said. Only what is
 * all within one thing: a stretch from it into the text after it stays.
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
    return steps ? [{ id, steps }] : [];
  });
  if (!ways.length) return out;
  for (const one of p.adjustmentsOf(element)) {
    const { id: adjustment, element: _of, from, to, ...rest } = one;
    if (!from) continue;
    for (const { id, steps } of ways) {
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
      within.said.push(said);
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
  said: Adjustment[],
): boolean {
  const steps = standingsOf(partsOf(p, element))(thing, 'thing')?.steps;
  if (!steps) return false;
  const at = (spot: Adjustment['from']) =>
    spot && { steps: [...steps, ...spot.steps], at: spot.at };
  p.transact(() => {
    for (const one of said) {
      const { from, to, ...rest } = one;
      p.adjust(element, {
        ...rest,
        ...(from ? { from: at(from) } : {}),
        ...(to ? { to: at(to) } : {}),
      });
    }
  });
  return true;
}
