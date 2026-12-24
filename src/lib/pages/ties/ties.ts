/**
 * Texts that are tied by hand: a word of one text that is to stand on the same
 * page as a word of another, or on the two pages that face each other. A tie is
 * two adjustments, `on: 'tie'`, one in each of the two elements, which say the
 * same tie and the element of the other (`said.tie`, `said.with`; the form is
 * in `project/model/changing/designs.ts`, and what the engine makes of it in
 * `crates/pages/src/set/ties.rs`). They are made and let go together, in one
 * step of undo. A half whose other half is gone ties nothing.
 *
 * Plain functions over adjustments and the project, tested on their own;
 * what is tied and taken while the pages are shown is `tying.svelte.ts`.
 */

import type { Spot, Untied } from '$lib/api/pages';
import type { Adjusted, Adjustment } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade, sameWay } from '$lib/project/model/spots';
import { newId } from '$lib/util/id';
import { targetOf } from '../adjusting';
import { given, type Under } from '../under';
import type { Way } from '../ways';

/** A word of the writer's text: its element, and from its first letter to the place after its last. */
export interface Word {
  element: string;
  from: Omit<Spot, 'element'>;
  to: Omit<Spot, 'element'>;
}

/** Where the two words of a tie are to stand. */
export type Holds = 'same' | 'facing';

/** A tie, by what tells its halves from those of others, with the halves there are of it. */
export interface Tie {
  id: string;
  /** Of a whole tie two, each in its own element; one where the other is gone. */
  halves: readonly Adjusted[];
  holds: Holds;
}

const text = (value: unknown): string | null => (typeof value === 'string' && value ? value : null);

/** Whether an adjustment is half of a tie made at a word. */
export const isHalf = (one: Adjusted): boolean =>
  one.on === 'tie' && !!text(one.said.tie) && !!text(one.said.with) && !!one.from && !!one.to;

/** The tie a half is of. */
export const tieOf = (one: Pick<Adjusted, 'said'>): string => String(one.said.tie);

/** Whether a tie has both its halves, each in the element the other names. */
export function isWhole({ halves }: Tie): boolean {
  if (halves.length !== 2) return false;
  const [a, b] = halves;
  return a.element !== b.element && a.said.with === b.element && b.said.with === a.element;
}

/** The ties of some adjustments, in the order of their first halves; those of other kinds are passed over. */
export function tiesOf(all: Iterable<Adjusted>): Tie[] {
  const by = new Map<string, Adjusted[]>();
  for (const one of all) {
    if (!isHalf(one)) continue;
    const id = tieOf(one);
    by.set(id, [...(by.get(id) ?? []), one]);
  }
  return [...by].map(([id, halves]) => ({
    id,
    halves,
    holds: halves.some((half) => half.said.pages === 'same') ? 'same' : 'facing',
  }));
}

/** Why a tie does not hold, by what the pages tell of its halves; nothing where it holds. */
export function unheldOf(
  tie: Pick<Tie, 'halves'>,
  untied: ReadonlyMap<string, Untied['why']>,
): Untied['why'] | null {
  for (const half of tie.halves) {
    const why = untied.get(half.id);
    if (why) return why;
  }
  return null;
}

/** The word that a way leads to, where it is one of the writer's that can be tied: not of a citation's note, nor what the program made. */
export function wordOf(way: Way | null): Word | null {
  if (!way?.word || !way.thing || way.space) return null;
  const target = targetOf({ way });
  if (target?.on !== 'words' || !target.from || !target.to) return null;
  if (isMade(target.from.steps)) return null;
  return { element: target.element, from: target.from, to: target.to };
}

/** The word that lies under a point of a page, where it is one that can be tied. */
export const wordUnder = (way: Under | null): Word | null =>
  way?.word && way.thing && !given(way.word) && way.thing.kind !== 'note'
    ? wordOf({
        page: 0,
        thing: way.thing,
        word: { from: way.word[2], to: way.word[3] },
      })
    : null;

/** Whether a half of a tie is at some of the letters of a word. */
export function isAt(half: Adjusted, word: Word): boolean {
  if (half.element !== word.element || !half.from || !half.to) return false;
  if (!sameWay(half.from.steps, word.from.steps)) return false;
  return half.from.at < word.to.at && word.from.at < half.to.at;
}

/** The ties that a word has a half of. */
export const tiesAt = (ties: readonly Tie[], word: Word): Tie[] =>
  ties.filter((tie) => tie.halves.some((half) => isAt(half, word)));

/** The ties that have a half in one of some elements. */
export const tiesIn = (ties: readonly Tie[], elements: ReadonlySet<string>): Tie[] =>
  ties.filter((tie) => tie.halves.some((half) => elements.has(half.element)));

/** The two halves of a new tie between two words, as they are kept. */
export function halvesOf(a: Word, b: Word, tie: string): [Adjustment, Adjustment] {
  const half = (word: Word, other: Word): Adjustment => ({
    on: 'tie',
    from: word.from,
    to: word.to,
    said: { tie, with: other.element },
  });
  return [half(a, b), half(b, a)];
}

/** Ties two words of two elements, as part of a change: the id of the tie; nothing where a word is no longer there. */
export function tie(project: Project, a: Word, b: Word): string | null {
  if (a.element === b.element) return null;
  const id = newId();
  const [one, other] = halvesOf(a, b, id);
  return project.transact(() => {
    const made = project.adjust(a.element, one);
    if (!made) return null;
    if (project.adjust(b.element, other)) return id;
    project.letAdjustmentGo(a.element, made);
    return null;
  });
}

/** The halves of a tie as the document has them now, of the elements it is in. */
export function halvesNow(project: Project, of: Tie): Adjusted[] {
  const elements = new Set(of.halves.flatMap((half) => [half.element, String(half.said.with)]));
  return [...elements].flatMap((element) =>
    project.adjustmentsOf(element).filter((one) => isHalf(one) && tieOf(one) === of.id),
  );
}

/** The tie whose half an adjustment is, with its other half as the document has it. */
export function tieWith(project: Project, half: Adjusted): Tie {
  const other = project
    .adjustedIn(String(half.said.with))
    .filter((one) => isHalf(one) && tieOf(one) === tieOf(half) && one.id !== half.id);
  return tiesOf([half, ...other])[0] ?? { id: tieOf(half), halves: [half], holds: 'facing' };
}

/** Says where the two words of a tie are to stand, in both halves, as part of a change. */
export function sayHolds(project: Project, of: Tie, holds: Holds) {
  project.transact(() => {
    for (const half of halvesNow(project, of)) {
      const { pages: _, ...said } = half.said;
      const { on, from, to } = half;
      const now = holds === 'same' ? { ...said, pages: 'same' } : said;
      project.adjust(half.element, { on, from, to, said: now }, half.id);
    }
  });
}

/** Lets a tie go, both halves, as part of a change. */
export function untie(project: Project, of: Tie) {
  project.transact(() => {
    for (const half of halvesNow(project, of)) project.letAdjustmentGo(half.element, half.id);
  });
}
