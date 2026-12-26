/**
 * The numbers of pages, said where they are: at the number of a page, or from
 * an element. What is said is whether they are shown, whether a page is
 * counted, the number of the first page and how they are written; what is not
 * said goes on as before it. It holds on one page, from there on, in an
 * element, in every element of a level or an other part, from where the levels
 * begin, or on all pages.
 *
 * What is said of a page or of an element is an adjustment `on: 'numbers'`,
 * with `holds` among what it says; what is said of every element of a kind,
 * of all pages and from where the levels begin is said in the design, under
 * `numbering/<id | all | levels>`. The core works out what each page comes to
 * (`crates/pages/src/set/numbered.rs`). Plain functions over the project, tested on their own.
 */

import type { NumbersHold, NumbersTold, PageNumbers, Spot } from '$lib/api/pages';
import { saidIn } from '$lib/document/design-paths';
import { designOf, sayDesignIn } from '$lib/document/designs';
import { heldAt } from '$lib/document/documents.svelte';
import { t } from '$lib/i18n';
import type { Adjusted } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade, sameWay } from '$lib/project/model/spots';

/** Where what is said holds, as it is chosen. */
export type Hold = 'page' | 'on' | 'in' | 'every' | 'levels' | 'all';

/**
 * A place where what is said of the numbers of pages is kept: of a page, by its first letter (`from`), on it alone or
 * from it on; of an element, from where it begins on or in it; in every element of a level or an other part (`key`);
 * from where the levels begin; of all pages.
 */
export interface NumbersPlace {
  hold: Hold;
  /** Of a page or an element: the element that keeps it. */
  element?: string;
  /** Of a page: its first letter; none of one that begins with what the program made of the element (`keptOnPage`). */
  from?: Omit<Spot, 'element'>;
  /** Of every element of a level or an other part: its id. */
  key?: string;
}

/** The four things that are said, in their order. */
export const SAID = ['shown', 'counted', 'from', 'written'] as const;

/** How numbers are written, by an example, each with its words; and of the writer's own. */
export const FORMS: readonly (readonly [string, string])[] = [
  ['1', 'adjust-numbers-1'],
  ['i', 'adjust-numbers-i'],
  ['I', 'adjust-numbers-roman'],
  ['a', 'adjust-numbers-a'],
  ['A', 'adjust-numbers-letters'],
];

/** Whether an example is one of the usual forms. */
export const isUsual = (written: string) => FORMS.some(([form]) => form === written);

/** What `numbering` of the design has it under, of a place that is said in the design. */
function designKey(place: NumbersPlace): string | null {
  if (place.hold === 'all' || place.hold === 'levels') return place.hold;
  return place.hold === 'every' && place.key ? place.key : null;
}

/**
 * What keeps what is said of a page, by the first letter on it (`PageMap.from`): the letter, or, where that is of what
 * the program made, as on a title page, and nothing can be kept by it, the element that begins there. Nothing where
 * neither can, as on a later page of a long contents.
 */
export function keptOnPage(
  letter: Spot | undefined,
): (Required<Pick<NumbersPlace, 'element'>> & Pick<NumbersPlace, 'from'>) | null {
  if (!letter?.element) return null;
  const { element, ...from } = letter;
  if (!isMade(from.steps)) return { element, from };
  return sameWay(from.steps, [{ made: 0 }]) && !from.at ? { element } : null;
}

/** What is kept as an adjustment holds so: `page` and `on` of a page or an element, `in` of an element. */
const holdsOf = (place: NumbersPlace): NumbersHold | null =>
  place.hold === 'page' || place.hold === 'on' || place.hold === 'in' ? place.hold : null;

/** The same place, to tell one from another. */
export function samePlace(a: NumbersPlace, b: NumbersPlace): boolean {
  return (
    a.hold === b.hold &&
    a.element === b.element &&
    a.key === b.key &&
    JSON.stringify(a.from ?? null) === JSON.stringify(b.from ?? null)
  );
}

/** The adjustment that says it of a page or an element, where there is one: of a page by its letter, of an element with none. */
export function adjustmentAt(project: Project, place: NumbersPlace): Adjusted | undefined {
  if (!place.element || !holdsOf(place)) return undefined;
  const same = (one: Adjusted) =>
    place.from
      ? JSON.stringify(one.from?.steps) === JSON.stringify(place.from.steps) &&
        one.from?.at === place.from.at
      : !one.from;
  return project
    .adjustmentsOf(place.element)
    .find((one) => one.on === 'numbers' && same(one) && holdsLike(one, place));
}

/** What is said of a page alone and what from it on are two things at the same place. */
const holdsLike = (one: Adjusted, place: NumbersPlace) =>
  (one.said.holds === 'page') === (place.hold === 'page');

/** What there is of the four in something said. */
export function numbersOf(said: Record<string, unknown> | undefined): PageNumbers {
  const out: PageNumbers = {};
  if (!said) return out;
  if (typeof said.shown === 'boolean') out.shown = said.shown;
  if (typeof said.counted === 'boolean') out.counted = said.counted;
  if (typeof said.from === 'number') out.from = said.from;
  if (typeof said.written === 'string' && said.written.trim()) out.written = said.written;
  return out;
}

/** What the design of the document of `at` says under `numbering/<key>`, what the writer said laid over what the type has. */
function designSaidAt(project: Project, at: string, key: string): PageNumbers {
  const { design, changes } = designOf(project, at);
  const path = `numbering/${key}`;
  let value: unknown = (design?.numbering as Record<string, unknown> | undefined)?.[key];
  for (const said of changes ?? []) {
    const now = saidIn(said, path);
    if (now === undefined) continue;
    value =
      now && typeof now === 'object' && value && typeof value === 'object'
        ? { ...(value as object), ...(now as object) }
        : now;
  }
  return numbersOf(value && typeof value === 'object' ? (value as Record<string, unknown>) : {});
}

/** What is said at a place now. */
export function saidAt(project: Project, at: string, place: NumbersPlace): PageNumbers {
  const key = designKey(place);
  if (key) return designSaidAt(project, at, key);
  return numbersOf(adjustmentAt(project, place)?.said);
}

/**
 * Says at a place what is given, in place of what was said there; nothing that is said lets it go. Of the design,
 * what the type says and the writer says no more is said to be nothing. One step of undo.
 */
export function sayAt(project: Project, at: string, place: NumbersPlace, said: PageNumbers) {
  project.checkpoint();
  project.transact(() => write(project, at, place, said));
  project.checkpoint();
}

/**
 * Moves what is said from one place to another: it is let go of there and said here, one step of undo. What is said
 * at the other place already is laid under it.
 */
export function moveTo(
  project: Project,
  at: string,
  from: NumbersPlace,
  to: NumbersPlace,
  said: PageNumbers,
) {
  if (samePlace(from, to)) return;
  project.checkpoint();
  project.transact(() => {
    write(project, at, from, {});
    write(project, at, to, { ...saidAt(project, at, to), ...said });
  });
  project.checkpoint();
}

function write(project: Project, at: string, place: NumbersPlace, said: PageNumbers) {
  const given = numbersOf(said as Record<string, unknown>);
  const key = designKey(place);
  if (key) {
    const all = heldAt(project, at)?.design?.numbering as Record<string, unknown> | undefined;
    const typed = all?.[key];
    const ofType = numbersOf(typed && typeof typed === 'object' ? (typed as never) : {});
    const changes: Record<string, unknown> = { [`numbering/${key}`]: undefined };
    for (const name of SAID)
      changes[`numbering/${key}/${name}`] =
        given[name] ?? (ofType[name] === undefined ? undefined : null);
    sayDesignIn(project, at, changes);
    return;
  }
  const holds = holdsOf(place);
  if (!place.element || !holds) return;
  const before = adjustmentAt(project, place);
  if (!Object.keys(given).length) {
    if (before) project.letAdjustmentGo(place.element, before.id);
    return;
  }
  const from = place.from ? { from: place.from } : {};
  project.adjust(place.element, { on: 'numbers', ...from, said: { ...given, holds } }, before?.id);
}

/** A number written by an example, as the core writes it (`numbered::written`): its last number is the one, and what stands before that stays (`A-1`: `A-7`). */
export function written(example: string, n: number): string {
  const chars = [...example];
  const alnum = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);
  const alone = (i: number) => !alnum(chars[i - 1]) && !alnum(chars[i + 1]);
  let last = -1;
  for (let i = chars.length - 1; i >= 0; i--)
    if ('1aAiI'.includes(chars[i]) && alone(i)) {
      last = i;
      break;
    }
  if (last < 0) return example;
  return chars.slice(0, last).join('') + form(chars[last], n) + chars.slice(last + 1).join('');
}

/** A number in a form: `1`, `i`, `I`, `a`, `A`. */
function form(of: string, n: number): string {
  if (of === 'i' || of === 'I') {
    const roman = romanOf(n);
    return of === 'I' ? roman.toUpperCase() : roman;
  }
  if ((of === 'a' || of === 'A') && n > 0) {
    const letter = String.fromCharCode(of.charCodeAt(0) + ((n - 1) % 26));
    return letter.repeat(Math.floor((n - 1) / 26) + 1);
  }
  return String(n);
}

function romanOf(n: number): string {
  if (n <= 0) return String(n);
  const marks: [number, string][] = [
    [1000, 'm'],
    [900, 'cm'],
    [500, 'd'],
    [400, 'cd'],
    [100, 'c'],
    [90, 'xc'],
    [50, 'l'],
    [40, 'xl'],
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];
  let out = '';
  for (const [value, mark] of marks)
    while (n >= value) {
      out += mark;
      n -= value;
    }
  return out;
}

/** What is said in a few words, as the list of what is said has it: *not shown*, *i, ii, iii, from 1*. */
export function toldOf(told: Pick<NumbersTold, 'said' | 'shows'>): string {
  const { said, shows } = told;
  if (said.counted === false) return t('pages-numbers-not-counted');
  if (said.shown === false) return t('pages-numbers-not-shown');
  return said.from === undefined
    ? shows
    : t('pages-numbers-shows-from', { shows, from: said.from });
}
