/**
 * Fields in a text: names and numbers that follow what they say. In the text
 * a field shows what it says where that is known without the pages, the
 * title, the name of the chapter, a count, as the core tells it with the
 * numbers (`numbering.svelte.ts`); else what it is called, as *Page number*. The
 * number of a count is for the time being, and shown so (`counted.ts`).
 * How it stands in an editor is in `field-view.svelte.ts`.
 */

import type { InlineField, Says } from '$lib/api/text';
import { levelsAt } from '$lib/document/levels';
import { t } from '$lib/i18n';
import { askOf, isAsked } from '$lib/project/model/outline';
import type { Project } from '$lib/project/model/project.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { showWords, type Shown } from './counted';
import type { Within } from './numbering.svelte';

/** What a field is: which it is, and of which level. */
export type Asked = Pick<InlineField, 'says' | 'of'>;
/** The same with the words that go with it. */
export type Worded = Asked & Pick<InlineField, 'before' | 'after'>;

/** The document whose levels a field may name; none, where it is not known. */
export interface InDocument {
  project: Project;
  at: string;
}

/** What the level of a field is called in its document; nothing where the document has none so. */
function levelName(of: string, document: InDocument | null): string {
  if (/^\d+$/.test(of)) return t('figures-field-deep', { level: of });
  if (!document) return '';
  const levels = levelsAt(document.project, document.at);
  const called = levels.called(of);
  // An id that was made up is never shown.
  return called === of && !levels.has(of) ? '' : called;
}

/** What a field is called: *Page number*, *Chapter name* by what the document calls the level. */
export function fieldName({ says, of }: Asked, document: InDocument | null = null): string {
  if (says !== 'name' && says !== 'number') return t(`figures-field-${says}`);
  const level = of ? levelName(of, document) : '';
  return level ? t(`figures-field-level-${says}`, { level }) : t(`figures-field-${says}`);
}

/** What a field says, where that is known without the pages; `nth` of a count, how many counts stand before it in the text of its element. */
export function fieldSays(field: Asked, within: Within | undefined, nth = 0): string {
  if (field.says === 'count') return within?.count[nth]?.number ?? '';
  return isAsked({ kind: 'field', ...field }) ? (within?.fields[askOf(field)] ?? '').trim() : '';
}

/**
 * How a field is shown in a text: what it says, or what it is called, with the words that go with it, as the
 * pages print them. Of one that has nothing to say these are not printed, and it is what it is called alone. The
 * number of a count is told from the rest.
 */
export function fieldShown(
  field: Worded,
  within: Within | undefined,
  nth = 0,
  document: InDocument | null = null,
): Shown & { says: string } {
  const says = fieldSays(field, within, nth);
  const text = says || fieldName(field, document);
  const alone = !says && within && (field.says === 'count' || isAsked({ kind: 'field', ...field }));
  const { before = '', after = '' } = alone ? {} : field;
  const from = before.length;
  return {
    ...{ says, text: `${before}${text}${after}` },
    ...(says && field.says === 'count' ? { counted: { from, to: from + says.length } } : {}),
  };
}

/** The fields there are to choose among, in groups: for each level that the document has, its name and its number. */
export function fieldsThere(document: InDocument | null): Asked[][] {
  const plain = (...says: Says[]) => says.map((one) => ({ says: one }));
  const levels = document ? levelsAt(document.project, document.at).levels.map(({ id }) => id) : [];
  return [
    plain('page', 'pages', 'notes'),
    plain('title', 'subtitle', 'author', 'affiliation', 'email', 'date', 'place'),
    plain('publisher', 'edition', 'isbn', 'doi'),
    plain('next', 'previous'),
    plain('count'),
    // A document without levels has the names that stand first in it.
    (levels.length ? levels : ['1']).flatMap((of) => [
      { says: 'name', of },
      { says: 'number', of },
    ]),
  ];
}

/** Shows a field: what it says, or what it is called, which looks another way. */
export function showField(el: HTMLElement, shown: Shown & { says: string }) {
  showWords(el, shown);
  el.classList.toggle('named', !shown.says);
}

// ---- the menu of a field ----

/** What the menu of a count is made of, wherever that stands. */
export interface CountMenu {
  /** How it is written, by an example; nothing said is figures. */
  written: string | null | undefined;
  onwritten: (written: string | null) => void;
  /** What it can be instead. */
  shows: MenuItem[];
  /** Asks for the words that go with it. */
  onwords: () => void;
  onremove: () => void;
}

/** How a count can be written: by an example, and as it is shown to choose among. */
const WRITTEN: readonly [string, string][] = [
  ['1', '1, 2, 3'],
  ['i', 'i, ii, iii'],
  ['I', 'I, II, III'],
  ['a', 'a, b, c'],
  ['A', 'A, B, C'],
];

/** What stands last in the menu of any field: the words that go with it, and its going. */
export const lastOfMenu = ({ onwords, onremove }: Pick<CountMenu, 'onwords' | 'onremove'>) => [
  { kind: 'separator' as const },
  { label: t('figures-field-words'), action: onwords },
  { label: t('common-remove'), action: onremove },
];

/** The menu of a count. */
export function countMenu({ written, onwritten, shows, ...last }: CountMenu): MenuItem[] {
  return [
    { kind: 'heading', label: t('figures-field-written') },
    ...WRITTEN.map(([example, label]) => ({
      label,
      checked: example === (written || '1'),
      // Figures are how it is written where nothing is said.
      action: () => onwritten(example === '1' ? null : example),
    })),
    { kind: 'separator' },
    { kind: 'submenu', label: t('figures-field-shows'), items: shows },
    ...lastOfMenu(last),
  ];
}
