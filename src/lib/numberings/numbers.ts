/** A number of a document, wherever it is shown: which numbering it is of, and what stands before it. */

import type { Step } from '$lib/api/pages';
import type { SpotAt } from '$lib/project/model/changing/numberings';
import type { NumberAt } from '$lib/project/model/numberings';
import type { Reached } from '$lib/project/model/numberings-reach';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade, sameWay } from '$lib/project/model/spots';
import { numbersOfTexts, type NumberedText } from './counted.svelte';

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
  const lane = laneOf(number.number);
  for (const [element, { numbers }] of numbersOfTexts(project, at).texts)
    for (const one of numbers) {
      if (one.n !== number.number.n || laneOf(one) !== lane) continue;
      if (isSameNumber({ element, number: one }, number)) return true;
      if (one.label !== null) return false;
    }
  return false;
}

/** The numbers of the lines of a paragraph from one letter to another: of the lines, of the paragraph and its passage, and those that stand among the words `among` is about. */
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
