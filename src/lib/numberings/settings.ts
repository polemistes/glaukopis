/**
 * What can be said of a numbering, as its settings show it (`NumberingSettings.svelte`): which of them there are for what it
 * numbers, what each can be, and what is changed with another. What has nothing to say is not there. What is said is said
 * no more where it is what holds without it, so that a numbering follows what it numbers.
 */

import type { OwnKind } from '$lib/api/documents';
import {
  HEADINGS,
  NOTES,
  NUMBER_FORMS,
  NUMBER_POSITIONS,
  TABLES,
  type Numbering,
  type NumberPosition,
  type Numbers,
  type NumbersAgain,
} from '$lib/api/numberings';
import { kindName } from '$lib/editor/base/kinds';
import type { NumberingDraft } from '$lib/project/model/changing/numberings';
import { isDraft, PARAGRAPH_KINDS, renamed, type BasedKind } from '$lib/project/model/families';
import {
  countsKind,
  everyOf,
  formOf,
  positionOf,
  readNumber,
  writeNumber,
} from '$lib/project/model/numberings';
import type { Project } from '$lib/project/model/project.svelte';
import { t } from '$lib/i18n';
import { numberIn } from '$lib/util/number-forms';

/** What of a numbering is changed: what is nothing (`undefined`) is said no more. */
export type Change = Partial<NumberingDraft>;

// ---- what there is to say ----

const MARGINS = ['left', 'right', 'inner', 'outer'] as const satisfies readonly NumberPosition[];
export const isMargin = (position: NumberPosition): boolean =>
  (MARGINS as readonly string[]).includes(position);

/** Where the numbers can stand. Those of the lines of the page would change these lines in the text and above. */
export const positionsFor = (numbers: Numbers): readonly NumberPosition[] =>
  numbers === 'page-lines' ? MARGINS : NUMBER_POSITIONS;

/** Whether it has what is said of the paragraphs that are counted. A number at a place is where the writer put it. */
export const isOfParagraphs = ({ numbers }: Pick<Numbering, 'numbers'>): boolean =>
  numbers !== 'places';

/** Whether the names of elements can be counted among the kinds: none is of a stretch that is numbered as one. */
export const hasHeadings = ({ numbers }: Pick<Numbering, 'numbers'>): boolean =>
  numbers !== 'passages';

/** Those whose number another can have in its own, or begin again at. The lines of the page are told to no other. */
export const canBeNamed = (all: readonly Numbering[], id: string): Numbering[] =>
  all.filter((of) => of.id !== id && of.numbers !== 'page-lines');

/** Those that a numbering can begin again at: none that itself begins again at it, however far round. */
export function canBeginAt(all: readonly Numbering[], id: string): Numbering[] {
  const atOf = (one: string) => {
    const again = all.find((of) => of.id === one)?.again;
    return typeof again === 'object' ? again.at : null;
  };
  const leansOnIt = (one: string) => {
    const seen = new Set<string>();
    for (let at = atOf(one); at && !seen.has(at); at = atOf(at)) {
      if (at === id) return true;
      seen.add(at);
    }
    return false;
  };
  return canBeNamed(all, id).filter((of) => !leansOnIt(of.id));
}

// ---- where the count begins again, as a list has it ----

const AT = 'at:';
export const againKey = (again: NumbersAgain | undefined): string =>
  typeof again === 'object' ? AT + again.at : (again ?? 'never');
export const againOf = (key: string): NumbersAgain | undefined =>
  key.startsWith(AT)
    ? { at: key.slice(AT.length) }
    : key === 'never'
      ? undefined
      : (key as NumbersAgain);

/** Where it can begin again, with the names of the others that it can do so at. */
export function againChoices(
  of: Numbering,
  others: readonly Numbering[],
  names: ReadonlyMap<string, string>,
): { value: string; label: string }[] {
  // Where the stretches themselves are numbered, each start is one of them.
  const plain = ['never', 'page', 'element', 'start'].filter(
    (one) => one !== 'start' || of.numbers !== 'passages',
  );
  const ids = canBeginAt([...others, of], of.id).map(({ id }) => id);
  // One that is gone is shown until another is chosen.
  if (typeof of.again === 'object' && !ids.includes(of.again.at)) ids.push(of.again.at);
  return [
    ...plain.map((one) => ({ value: one, label: t(`numberings-again-${one}`) })),
    ...ids.map((id) => ({
      value: AT + id,
      label: t('numberings-again-at', { name: names.get(id) ?? '?' }),
    })),
  ];
}

// ---- forms ----

/** A form by its first numbers: `a, b, c`. */
export const formTold = (form: string): string =>
  [1, 2, 3].map((n) => numberIn(form, n)).join(', ');
export const formChoices = (of: Numbering): { value: string; label: string }[] =>
  [...new Set([...NUMBER_FORMS, formOf(of)])].map((form) => ({
    value: form,
    label: formTold(form),
  }));

/** What the count begins with where nothing is said: the first of its form. */
export const firstOf = (of: Numbering): string => numberIn(formOf(of), 1);

// ---- what is changed with what ----

/** It is to number something else: what that cannot have is said no more. */
export function numbersChanged(of: Numbering, numbers: Numbers): Change {
  const next: Numbering = { ...of, numbers };
  return {
    numbers,
    ...(of.position && !positionsFor(numbers).includes(of.position) ? { position: undefined } : {}),
    ...(numbers === 'passages' && of.again === 'start' ? { again: undefined } : {}),
    ...(of.every === everyOf({ ...next, every: undefined }) ? { every: undefined } : {}),
  };
}

export const everyChanged = (of: Numbering, every: number | undefined): Change => ({
  every: every === everyOf({ ...of, every: undefined }) ? undefined : every,
});

export const positionChanged = (of: Numbering, position: NumberPosition): Change => ({
  position: position === positionOf({ ...of, position: undefined }) ? undefined : position,
});

/** What the count is to begin with, as it was typed; nothing where there is no number in it. */
export function beginChanged(of: Numbering, typed: string): Change | null {
  const begin = typed.trim();
  if (!begin || begin === firstOf(of)) return { begin: undefined };
  return readNumber(begin, of) ? { begin } : null;
}

/**
 * Its numbers are to be written in another form: what it begins with is the same number in that. Where more than a number is said
 * there, as a word before it or a range, it stays as it was typed.
 */
export function formChanged(of: Numbering, form: string): Change {
  const change = { form: form === '1' ? undefined : form };
  const read = of.begin ? readNumber(of.begin, of) : null;
  if (!read || read.before) return change;
  const as = [writeNumber(read).toLowerCase(), String(read.n)];
  const isNumber = as.includes(of.begin!.trim().toLowerCase());
  return isNumber
    ? { ...change, ...beginChanged({ ...of, form }, numberIn(form, read.n)) }
    : change;
}

// ---- the kinds of paragraph ----

/** A kind that can be ticked. */
export interface KindTick {
  id: string;
  label: string;
}

/**
 * The kinds of paragraph that a numbering can count, `own` being those of the document of its element: those that the texts
 * use first, then the others that come with the program and the others of the document; and the names of elements and what
 * is in tables, which are of no kind. A draft note is nowhere, and is not among them.
 */
export function kindTicks(project: Project, of: Numbering, own: readonly OwnKind[]): KindTick[] {
  const ofParagraphs = own.filter(({ family }) => family === 'paragraph').map(({ id }) => id);
  // A document can say itself what a kind is that comes with the program: each is there once.
  const all = [...new Set([...PARAGRAPH_KINDS, ...ofParagraphs])].filter((id) => !isDraft(id, own));
  const used = new Set<string>();
  for (const node of project.nodes.values()) for (const id of node.uses) used.add(renamed(id));
  return [
    ...[...all.filter((id) => used.has(id)), ...all.filter((id) => !used.has(id))].map((id) => ({
      id,
      label: kindName(id, own),
    })),
    ...(hasHeadings(of) ? [{ id: HEADINGS, label: t('numberings-headings') }] : []),
    { id: TABLES, label: t('numberings-tables') },
    ...(of.numbers === 'page-lines' ? [{ id: NOTES, label: t('numberings-notes') }] : []),
  ];
}

const OF_NO_KIND = [HEADINGS, TABLES, NOTES];
const isOfNoKind = (id: string) => OF_NO_KIND.includes(id);

export const isTicked = (of: Numbering, id: string, own: readonly BasedKind[]): boolean =>
  isOfNoKind(id) ? !!of.kinds?.[id] : countsKind(of, id, own);

/**
 * What is said of the kinds where each is ticked or not as is asked: as little as that takes. A kind that nothing is said of
 * is ticked, but a caption, and one of the writer's own is as what it is based on (`countsKind`): so nothing is said of one
 * that is ticked again. What is said of a kind that is not known here stays.
 */
export function kindsSaid(
  of: Pick<Numbering, 'kinds' | 'numbers'>,
  isWanted: (id: string) => boolean,
  own: readonly BasedKind[],
): Record<string, boolean> | undefined {
  const known = new Set([...PARAGRAPH_KINDS, ...own.map(({ id }) => id), ...OF_NO_KIND]);
  const out: Record<string, boolean> = {};
  for (const [id, on] of Object.entries(of.kinds ?? {})) if (!known.has(id)) out[id] = on;
  for (const id of OF_NO_KIND) if (isWanted(id)) out[id] = true;
  // What is not printed is never counted, whatever is said of it: nothing is said of such a kind.
  const canBe = (id: string) => !isDraft(id, own);
  for (const id of PARAGRAPH_KINDS.filter(canBe))
    if (isWanted(id) !== countsKind({ id: '', numbers: of.numbers }, id, own))
      out[id] = isWanted(id);
  const comesTo = (id: string) => countsKind({ id: '', numbers: of.numbers, kinds: out }, id, own);
  // One may be based on another that comes after it: what is said of that is then seen the next time.
  for (let differs = true; differs;) {
    differs = false;
    for (const { id } of own.filter(({ id }) => canBe(id)))
      if (comesTo(id) !== isWanted(id)) {
        out[id] = isWanted(id);
        differs = true;
      }
  }
  return Object.keys(out).length ? out : undefined;
}

/** A kind ticked or not: the others stay as they are, also those that are based on it. */
export const kindTicked = (
  of: Numbering,
  id: string,
  on: boolean,
  own: readonly BasedKind[],
): Change => ({
  kinds: kindsSaid(of, (one) => (one === id ? on : isTicked(of, one, own)), own),
});

/** All kinds of paragraph ticked, or none. What is of no kind, as the names of elements, stays as it is. */
export const allTicked = (of: Numbering, on: boolean, own: readonly BasedKind[]): Change => ({
  kinds: kindsSaid(
    of,
    (id) => (isOfNoKind(id) ? isTicked(of, id, own) : on && !isDraft(id, own)),
    own,
  ),
});

/**
 * Where the count of a new numbering begins again as long as the writer has not said it: at each start where it is started in
 * the text, and nowhere where it is started at the top of its element. Where the stretches themselves are numbered, each
 * start is one of them.
 */
export const againOfNew = (of: Pick<Numbering, 'numbers' | 'chosen'>): NumbersAgain | undefined =>
  of.chosen && of.numbers !== 'passages' ? 'start' : undefined;

/** What a new numbering is that is started in the text: `inTable` where that is in a table, which it then counts. */
export const startedDraft = (inTable: boolean): NumberingDraft => {
  const started = { numbers: 'lines', chosen: true } as const;
  return {
    ...started,
    again: againOfNew(started),
    ...(inTable ? { kinds: { [TABLES]: true } } : {}),
  };
};
