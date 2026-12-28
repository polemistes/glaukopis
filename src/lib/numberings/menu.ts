/**
 * What is done with a number where it stands, and with the numbers of all that is selected; and which numberings hold for some
 * paragraphs. The menus are the same from an editor, a text that is drawn without one, and the pages: all is said in the shared
 * document, by where the numbers stand.
 */

import Hash from '@lucide/svelte/icons/hash';
import ListOrdered from '@lucide/svelte/icons/list-ordered';
import { NUMBER_POSITIONS, TABLES, type NumberSaid } from '$lib/api/numberings';
import type { Step } from '$lib/api/pages';
import { t } from '$lib/i18n';
import { countedKind } from '$lib/project/model/families';
import {
  countsKind,
  isOnFor,
  paragraphsOf,
  positionOf,
  type NumberAt,
  type ParagraphIn,
} from '$lib/project/model/numberings';
import { keyOf, numberingsReaching, type Reached } from '$lib/project/model/numberings-reach';
import type { Project } from '$lib/project/model/project.svelte';
import { sameWay } from '$lib/project/model/spots';
import { PROJECT } from '$lib/project/model/types';
import { aboutDocumentUi } from '$lib/sides/about-document.svelte';
import { viewing } from '$lib/sides/viewing.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { askNewNumbering, askNumbering } from './asking.svelte';
import { namesAt } from './changing';
import { numbersOfTexts } from './counted.svelte';
import { nameOf, namesOf } from './names';
import { comesFirst, isFixed, numberingOf, spotOf, type NumberIn } from './numbers';

/** Something that is asked about in a document. */
interface In {
  project: Project;
  /** The element whose document it is. */
  at: string;
}

/** Does something with the project as one step of undo. */
function asOne(project: Project, change: () => void) {
  project.checkpoint();
  project.transact(change);
  project.checkpoint();
}

/** Has something said of each of some numbers, as one step; from the end, since what is put in moves what comes after it. */
function sayOf(
  project: Project,
  { of }: Reached,
  numbers: readonly NumberIn[],
  said: (one: NumberIn) => Partial<NumberSaid> | null,
) {
  asOne(project, () => {
    for (const one of [...numbers].reverse()) project.sayNumber(spotOf(one), of, said(one));
  });
}

/** What to say so that something is as it is wanted: nothing, where it is so already when nothing is said. */
const asWanted = (wanted: boolean, usually: boolean | undefined): boolean | undefined =>
  wanted === usually ? undefined : wanted;

/** What can be done with some numbers of one numbering. */
function itemsOf({ project, at }: In, reached: Reached, numbers: readonly NumberIn[]): MenuItem[] {
  const { of } = reached;
  const all = (is: (number: NumberAt) => boolean) => numbers.every((one) => is(one.number));
  const say = (said: (one: NumberIn) => Partial<NumberSaid> | null) => () =>
    sayOf(project, reached, numbers, said);

  const joined = all((one) => one.joined);
  const counted = all((one) => one.label !== null);
  const shown = all((one) => one.printed !== null);
  const begins = numbers.every(
    (one) => one.number.begins ?? project.numberSaid(spotOf(one), of)?.again === true,
  );
  const isFirst = numbers.some((one) => comesFirst(project, at, one));
  const [usual, position] = [positionOf(of), numbers[0].number.position];
  // Lines of the page would be others if a number stood among their words, or took a line of its own.
  const inText = of.numbers !== 'page-lines';

  const items: MenuItem[] = [];
  if (inText)
    items.push({
      label: t('number-joined'),
      checked: joined,
      disabled: isFirst,
      action: say((one) =>
        joined
          ? { joined: undefined }
          : {
              joined: true,
              number: undefined,
              // What is not counted by itself is a part of nothing until it is.
              counted: asWanted(true, one.number.usually?.counted ?? true),
            },
      ),
    });
  items.push(
    of.numbers === 'places'
      ? {
          label: t('number-remove'),
          action: () =>
            asOne(project, () => {
              for (const one of [...numbers].reverse()) project.takePlace(spotOf(one), of.id);
            }),
        }
      : {
          label: t('number-counted'),
          checked: counted,
          action: say((one) => ({
            counted: asWanted(!counted, one.number.usually?.counted ?? true),
          })),
        },
    {
      label: t('number-shown'),
      checked: shown,
      disabled: !counted,
      action: say((one) => ({ shown: asWanted(!shown, one.number.usually?.shown) })),
    },
    {
      kind: 'submenu',
      label: t('number-position'),
      items: NUMBER_POSITIONS.filter((one) => inText || (one !== 'text' && one !== 'above')).map(
        (one) => ({
          label: t(`number-position-${one}`),
          checked: position === one && all((other) => other.position === one),
          action: say(() => ({ position: one === usual ? undefined : one })),
        }),
      ),
    },
    {
      label: t('number-begins'),
      checked: begins,
      disabled: isFirst || !counted || numbers.some((one) => one.number.joined),
      action: say((one) => ({ again: asWanted(!begins, one.number.usually?.begins ?? false) })),
    },
    {
      label: t('number-as-counted'),
      disabled: !numbers.some((one) => one.number.set),
      action: say(() => null),
    },
    { kind: 'separator' },
    settingsOf({ project, at }, reached, numbers[0].element),
  );
  return items;
}

const settingsOf = (
  { project, at }: In,
  { of, at: owner }: Reached,
  element: string,
): MenuItem => ({
  label: t('number-settings'),
  action: () => askNumbering({ project, at, element: owner ?? element, id: of.id }),
});

/**
 * The menu of a number, or of the numbers of all that is selected: with those of several numberings among them, a menu within it
 * for each. The numbers of one numbering are given in the order of the text.
 */
export function numberMenu({
  project,
  at,
  numbers,
}: In & { numbers: readonly NumberIn[] }): MenuItem[] {
  const byNumbering = new Map<number, NumberIn[]>();
  for (const one of numbers) {
    const others = byNumbering.get(one.number.n);
    if (others) others.push(one);
    else byNumbering.set(one.number.n, [one]);
  }
  const menus = [...byNumbering]
    .sort(([a], [b]) => a - b)
    .flatMap(([, some]) => {
      const reached = numberingOf(project, at, some[0].number);
      if (!reached) return [];
      const changed = some.filter((one) => !isFixed(one.number));
      const items = changed.length
        ? itemsOf({ project, at }, reached, changed)
        : [settingsOf({ project, at }, reached, some[0].element)];
      const names = namesAt(project, at, some[0].element);
      return [{ label: names.get(reached.of.id) ?? nameOf(reached.of), items }];
    });
  if (menus.length === 1) return menus[0].items;
  return menus.map((one) => ({ kind: 'submenu', ...one }));
}

/** The same as an item of another menu; nothing where there are no numbers. */
export function numberItem(ask: In & { numbers: readonly NumberIn[] }): MenuItem | null {
  const items = numberMenu(ask);
  const label = t('number-this', { count: ask.numbers.length });
  return items.length ? { kind: 'submenu', label, icon: Hash, items } : null;
}

/** A paragraph, by the element whose text it is in and the way to it there. */
export interface ParagraphAt {
  element: string;
  steps: Step[];
}

/**
 * *Numbering* in the menu of some paragraphs: the numberings that reach them, each ticked where it holds for all of them,
 * *New…*, and the list of those of the element whose text it is, among its properties. Where a numbering holds is said of the
 * paragraphs, and which of them it counts there by its kinds. `kinds` are those that the paragraphs have: a new one counts those
 * of them that are counted where nothing is said of a kind, and the others where the writer ticks them. Nothing where there is
 * no paragraph.
 */
export function numberingItem({
  project,
  at,
  paragraphs,
  kinds,
}: In & { paragraphs: readonly ParagraphAt[]; kinds: string[] }): MenuItem | null {
  const inTexts = new Map<string, ParagraphIn[]>();
  const found = paragraphs.flatMap((one) => {
    let all = inTexts.get(one.element);
    if (!all) inTexts.set(one.element, (all = [...paragraphsOf(project.blocksOf(one.element))]));
    const there = all.find(({ steps }) => sameWay(steps, one.steps));
    return there ? [{ ...there, element: one.element }] : [];
  });
  if (!found.length) return null;
  const { element } = found[0];
  const { texts } = numbersOfTexts(project, at);
  // One that is not printed is counted by none, but what holds for its paragraphs is told all the same.
  const reached = texts.get(element)?.reached ?? numberingsReaching(project, element);
  const reaches = ({ element: other }: ParagraphAt, one: Reached) =>
    other === element ||
    !!texts.get(other)?.reached.some((theirs) => keyOf(theirs) === keyOf(one) && !theirs.off);
  const own = project.passageKinds;
  const names = namesOf(reached.map(({ of }) => of));
  const items = reached.map((one): MenuItem => {
    const can = !one.off && found.every((paragraph) => reaches(paragraph, one));
    // One that it does not count, among others that it does, does not say whether it holds for them.
    const counted = found.filter(({ p }) => countsKind(one.of, p.name, own));
    const checked = can && (counted.length ? counted : found).every(({ p }) => isOnFor(one.of, p));
    // Of one that is as it would be when nothing is said of it, nothing is.
    const on = isOnFor(one.of, {}) === !checked ? null : !checked;
    return {
      label: names.get(one.of.id)!,
      checked,
      disabled: !can,
      action: () => asOne(project, () => project.holdNumbering(found, one.of.id, on)),
    };
  });
  return {
    kind: 'submenu',
    label: t('number-numbering'),
    icon: ListOrdered,
    items: [
      ...items,
      { kind: 'separator' },
      {
        label: t('number-new-numbering'),
        action: () =>
          askNewNumbering({
            project,
            at,
            element,
            paragraphs: found.map(({ element, steps }) => ({ element, steps })),
            kinds: [
              ...kinds.filter((kind) => countedKind(kind, own)),
              ...(found.some(({ inTable }) => inTable) ? [TABLES] : []),
            ],
          }),
      },
      // Its properties are shown where the view of a project is: not over the pages in a window of their own, nor on the phone.
      ...(viewing.there
        ? [
            {
              label: t(element === PROJECT ? 'number-of-document' : 'number-of-element'),
              action: () => aboutDocumentUi.open({ project, at: element, section: 'numbering' }),
            },
          ]
        : []),
    ],
  };
}
