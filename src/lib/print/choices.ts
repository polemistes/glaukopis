/**
 * What is chosen of a file for Word or Writer, what of the pages goes into it (`Choices` of `api/documents.ts`): read as the
 * document kept it, and as a set that the writer saved under a name. A document knows its numberings by their keys, and a
 * set, which is for every document, by what they are called.
 */

import type { Beside, Choices, NumberingOffered, Offered, Way } from '$lib/api/documents';
import { t } from '$lib/i18n';
import type { ChoiceSet } from '$lib/state/settings.svelte';

/** Whether something that is chosen is known by the pages alone, which are then made for the file. */
export function asksPages(choices: Choices, offered: Offered | null): boolean {
  const ofLines = (offered?.numberings ?? []).filter(({ numbers }) => numbers === 'page-lines');
  const isIn = (way?: Way) => way === 'line' || way === 'frames';
  return (
    choices.boxes !== 'out' ||
    choices.fields === 'words' ||
    !!offered?.byPages ||
    ofLines.some(({ key }) => isIn(choices.numberings[key]?.way))
  );
}

/** What is chosen where nothing is said. */
export const AT_FIRST: Choices = {
  look: 'design',
  page: 'pages',
  edges: 'pages',
  breaks: 'pages',
  columns: 'one',
  fields: 'fields',
  notes: 'footnotes',
  boxes: 'out',
  annotations: { way: 'line' },
  numberings: {},
};

/** The words of each choice of one thing, in the order they are offered: what can be read of it. */
const EACH = {
  look: ['design', 'plain'],
  page: ['pages', 'none'],
  edges: ['pages', 'none'],
  breaks: ['pages', 'none'],
  columns: ['one', 'pages'],
  fields: ['fields', 'words'],
  notes: ['footnotes', 'frames'],
  boxes: ['out', 'near', 'text'],
} as const satisfies {
  [K in Exclude<keyof Choices, 'annotations' | 'numberings'>]: readonly Choices[K][];
};

const WAYS: readonly Way[] = ['out', 'line', 'frames', 'counted'];

/** So many spaces can be chosen between a number and the words of its line. */
export const SPACES = [1, 2, 3, 4, 6, 8] as const;

const recordOf = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

/** How something in a margin was chosen to be, read with care. */
function besideOf(kept: unknown, first: Beside): Beside {
  const k = recordOf(kept);
  const spaces = Number(k.spaces);
  return {
    way: WAYS.includes(k.way as Way) ? (k.way as Way) : first.way,
    ...(k.place === 'before' || k.place === 'after' ? { place: k.place } : {}),
    ...(spaces >= 1 && spaces <= 20 ? { spaces: Math.round(spaces) } : {}),
  };
}

/** What was kept of the choices, each as at first where it cannot be read; the numberings by the names they were kept by. */
export function choicesOf(kept: unknown): Choices {
  const k = recordOf(kept);
  const out = { ...AT_FIRST } as Record<string, unknown>;
  for (const [name, all] of Object.entries(EACH))
    if ((all as readonly unknown[]).includes(k[name])) out[name] = k[name];
  const numberings = Object.entries(recordOf(k.numberings));
  return {
    ...(out as unknown as Choices),
    annotations: besideOf(k.annotations, AT_FIRST.annotations),
    numberings: Object.fromEntries(
      numberings.map(([name, one]) => [name, besideOf(one, { way: 'out' })]),
    ),
  };
}

/** What a numbering is called: its name, or what it numbers. */
export function numberingCalled({ name, numbers }: Pick<NumberingOffered, 'name' | 'numbers'>) {
  return name?.trim() || t(`numberings-of-${numbers}`);
}

/** The lines are counted by Word or Writer: of a numbering of lines, and of one alone. */
export const canBeCounted = ({ numbers }: Pick<NumberingOffered, 'numbers'>) =>
  numbers === 'lines' || numbers === 'page-lines';

/** The choices of a document as a set has them: the numberings by what they are called. */
export function asSet(choices: Choices, { numberings }: Offered): Choices {
  const named = numberings.flatMap((of) => {
    const one = choices.numberings[of.key];
    return one ? [[numberingCalled(of), one] as const] : [];
  });
  return { ...choices, numberings: Object.fromEntries(named) };
}

/** The choices of a set for a document. A numbering that the set has nothing of is as at first. */
export function ofSet(set: unknown, { numberings }: Offered): Choices {
  const choices = choicesOf(set);
  const by = numberings.flatMap((of) => {
    const one = choices.numberings[numberingCalled(of)];
    return one ? [[of.key, one] as const] : [];
  });
  return { ...choices, numberings: Object.fromEntries(by) };
}

/** What a numbering is chosen to be, with no other that Word or Writer counts beside it. */
export function withNumbering(choices: Choices, key: string, one: Beside): Choices {
  const others = Object.entries(choices.numberings).map(([other, of]): [string, Beside] => [
    other,
    one.way === 'counted' && of.way === 'counted' ? { ...of, way: 'out' } : of,
  ]);
  return { ...choices, numberings: { ...Object.fromEntries(others), [key]: one } };
}

/** The same, whatever the order in which it was said. */
const inOrder = (value: unknown): unknown =>
  value && typeof value === 'object'
    ? Object.fromEntries(
        Object.entries(value)
          .filter(([, one]) => one !== undefined)
          .sort(([a], [b]) => (a < b ? -1 : 1))
          .map(([name, one]) => [name, inOrder(one)]),
      )
    : value;

/** Whether two are the same for a document: a numbering of which nothing is said is left out. */
export function isSame(a: Choices, b: Choices, { numberings }: Offered): boolean {
  const whole = (of: Choices) => ({
    ...of,
    numberings: Object.fromEntries(
      numberings.map(({ key }) => [key, of.numberings[key] ?? { way: 'out' }]),
    ),
  });
  return JSON.stringify(inOrder(whole(a))) === JSON.stringify(inOrder(whole(b)));
}

/** The set that has just what is chosen for a document, by its name; nothing where none has. */
export const setOf = (sets: readonly ChoiceSet[], choices: Choices, offered: Offered) =>
  sets.find(({ choices: of }) => isSame(ofSet(of, offered), choices, offered))?.name;

/** The sets with one more, in the place of one of the same name, by their names. */
export function withSet(sets: readonly ChoiceSet[], set: ChoiceSet): ChoiceSet[] {
  const others = sets.filter(({ name }) => name !== set.name);
  return [...others, set].sort((a, b) => a.name.localeCompare(b.name));
}
