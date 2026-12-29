/** A number of a document, wherever it is shown: which numbering it is of, and what stands before it. */

import { TABLES } from '$lib/api/numberings';
import type { Step } from '$lib/api/pages';
import type { SpotAt } from '$lib/project/model/changing/numberings';
import { kindsOn } from '$lib/project/model/document-kinds';
import {
  compareSpots,
  isOfPages,
  positionOf,
  unitsOf,
  type NumberAt,
  type Unit,
  type Usually,
} from '$lib/project/model/numberings';
import type { Reached } from '$lib/project/model/numberings-reach';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade, sameWay } from '$lib/project/model/spots';
import { countedBefore, numbersOfTexts, unitsOfText, type NumberedText } from './counted.svelte';
import { allTicked } from './settings';

/** A number, or a line that has none, and the element whose text it is in. */
export interface NumberIn {
  element: string;
  number: NumberAt;
}

export const spotOf = ({ element, number }: NumberIn): SpotAt => ({ element, ...number.spot });

/** The numbering that a number is of; nothing where it holds there no more. */
export const numberingOf = (
  project: Project,
  at: string,
  { n }: Pick<NumberAt, 'n'>,
): Reached | undefined => numbersOfTexts(project, at).numberings[n];

/** Whether it is of the name of an element. */
export const isOfName = ({ spot }: Pick<NumberAt, 'spot'>): boolean => spot.steps[0] === 'name';

/**
 * Whether nothing can be said of it by hand: that of the name of an element; and, on the pages, that of a line of a note, or of
 * what the program makes.
 */
export const isFixed = (number: Pick<NumberAt, 'spot'>): boolean =>
  isOfName(number) ||
  isMade(number.spot.steps) ||
  number.spot.steps.some((step) => typeof step === 'object' && 'note' in step);

/** Which of the three texts it is counted in: the text itself, or one of the two that stand side by side. */
export function laneOf({ spot }: Pick<NumberAt, 'spot'>): number {
  for (const step of spot.steps)
    if (typeof step === 'object' && 'side' in step) return step.side + 1;
  return 0;
}

/** All that a numbering counts in the same of the three texts as a number, or may count, in the order of the document. */
export function alongWith(project: Project, at: string, number: NumberAt): NumberIn[] {
  const lane = laneOf(number);
  return [...numbersOfTexts(project, at).texts].flatMap(([element, { numbers }]) =>
    numbers.flatMap((one) =>
      one.n === number.n && laneOf(one) === lane && !isFixed(one) ? [{ element, number: one }] : [],
    ),
  );
}

export const isSameNumber = (a: NumberIn, b: NumberIn): boolean =>
  a.element === b.element &&
  a.number.n === b.number.n &&
  a.number.spot.at === b.number.spot.at &&
  sameWay(a.number.spot.steps, b.number.spot.steps);

/** Whether nothing is counted before it, so that it can be part of nothing, and the count begins at it whatever is said. */
export function comesFirst(project: Project, at: string, number: NumberIn): boolean {
  const { n, spot } = number.number;
  const lane = laneOf(number.number);
  const { numberings, texts } = numbersOfTexts(project, at);
  const all = numberings.map(({ of }) => of);
  // A line of a kind that is not counted is not among the numbers. What the pages alone count is not all among them either.
  const isKnown = !!all[n] && !isOfPages(all[n], all);
  for (const [element, { numbers }] of texts) {
    const isHere = isKnown && element === number.element;
    for (const one of numbers) {
      if (one.n !== n || laneOf(one) !== lane) continue;
      if (isSameNumber({ element, number: one }, number)) return true;
      if (isHere && compareSpots(one.spot, spot) > 0) return true;
      if (one.label !== null) return false;
    }
    if (isHere) return true;
  }
  return false;
}

/** The numbers of the lines of a paragraph from one letter to another: of the lines, of the paragraph and its stretch, and those that stand among the words `among` is about. */
export function numbersOfLines(
  { numbers, reaching }: Pick<NumberedText, 'numbers' | 'reaching'>,
  steps: readonly Step[],
  lines: { from: number; to: number },
  among: { from: number; to: number } | null = null,
): NumberAt[] {
  const kinds = new Map(reaching.map(({ n, of }) => [n, of.numbers]));
  return numbers.filter(({ n, spot }) => {
    if (!sameWay(spot.steps, steps)) return false;
    const kind = kinds.get(n);
    if (kind === 'places') return !!among && spot.at >= among.from && spot.at < among.to;
    return kind !== 'lines' || (spot.at >= lines.from && spot.at <= lines.to);
  });
}

/** Of something in a text that a numbering is on for and does not count: a number that is none, which can be given it by hand. */
export const noNumber = (
  one: Pick<NumberAt, 'n' | 'spot' | 'position'>,
): NumberAt & { usually: Usually } => ({
  ...{ ...one, label: null, printed: null, refers: '', set: false, joined: false },
  usually: { counted: false, shown: false, begins: false },
});

/**
 * What in the text of an element a numbering is on for and does not count, as its kind is not ticked, or as it stands in a
 * table where that is not. It is asked for where a menu is opened, by the rule itself with all kinds ticked, and is among the
 * numbers nowhere else: no room is kept beside such lines, and no number is dragged to them.
 */
function uncountedIn(project: Project, at: string, element: string): NumberAt[] {
  const { reaching = [] } = numbersOfTexts(project, at).texts.get(element) ?? {};
  if (!reaching.length) return [];
  const own = kindsOn(project, at, element);
  const ticked = reaching.map(({ n, of }) => {
    const kinds = { ...allTicked(of, true, own).kinds, [TABLES]: true };
    return { n, of: { ...of, kinds } };
  });
  const byNumber = new Map(reaching.map(({ n, of }) => [n, of]));
  const keyOf = ({ n, spot }: Pick<Unit, 'n' | 'spot'>) => JSON.stringify([n, spot.steps, spot.at]);
  // What is counted, or has something said of it by hand, is told by its number.
  const told = unitsOfText(project, at, element).filter(
    ({ holds, said }) => holds || Object.keys(said).length,
  );
  const keys = new Set(told.map(keyOf));
  /** A stretch is one that is counted also where that begins further down in it, after a paragraph of another kind. */
  const isTold = (unit: Unit) =>
    keys.has(keyOf(unit)) ||
    (!!unit.upto &&
      told.some(
        ({ n, spot }) =>
          n === unit.n &&
          compareSpots(spot, unit.spot) >= 0 &&
          compareSpots({ ...spot, at: 0 }, { steps: unit.upto!, at: 0 }) <= 0,
      ));
  const before = countedBefore(project, at, element);
  return unitsOf(project.blocksOf(element), false, ticked, own, before).units.flatMap((unit) => {
    const of = byNumber.get(unit.n)!;
    if (!unit.holds || of.numbers === 'places' || isTold(unit)) return [];
    return [noNumber({ n: unit.n, spot: unit.spot, position: positionOf(of) })];
  });
}

/**
 * The numbers that the menu of some lines of a text is about: those that `taken` takes of all numbers there, `more` of them being
 * known by the pages alone. Where a numbering has none for any of the lines, though it is on there, they are lines of kinds that
 * it does not count, and those are what is meant: each is there with no number, to be given one. Among others that are counted
 * they are passed over, as a speaker among the lines of a verse.
 */
export function numbersMeant(
  project: Project,
  at: string,
  element: string,
  taken: (all: Pick<NumberedText, 'numbers' | 'reaching'>) => NumberAt[],
  more: readonly NumberAt[] = [],
): NumberAt[] {
  const text = numbersOfTexts(project, at).texts.get(element);
  if (!text) return [];
  const { reaching } = text;
  const numbers = taken({ reaching, numbers: [...text.numbers, ...more] });
  const has = new Set(numbers.map(({ n }) => n));
  const others = taken({ reaching, numbers: uncountedIn(project, at, element) });
  return [...numbers, ...others.filter(({ n }) => !has.has(n))];
}
