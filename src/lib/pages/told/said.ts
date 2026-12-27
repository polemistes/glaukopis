/**
 * What was adjusted by hand, in words: what it was made at, the words that
 * stand there, and what was said of them. "Line", "likely that he may fall in
 * love…", "Looser". Plain functions over the project and an adjustment, tested
 * on their own.
 */

import * as Y from 'yjs';
import type { CarriesSaid, Spot } from '$lib/api/pages';
import { languageName, t } from '$lib/i18n';
import type { Adjustable, Adjusted } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { sharedAt } from '$lib/project/model/spots';
import { GROUPS, settingName, shareTold, weightName, type Kind } from '../everything/groups';
import { namesOf, SETTINGS, type Setting } from '../everything/settings';
import { endsThePage } from '../ending/ending';
import { isHalf, tieWith } from '../ties/ties';
import { elementName, lengthTold, type About } from '../told';
import { FORMS, numbersOf } from '../numbers/numbers';

/** What was said of the numbers of pages, in words: *not shown*, *i, ii, iii*, *from 7*. */
function numbersSaid(said: Record<string, unknown>): string {
  const { shown, counted, from, written } = numbersOf(said);
  const form = FORMS.find(([example]) => example === written);
  const words = [
    shown === false ? t('pages-numbers-not-shown') : '',
    counted === false ? t('pages-numbers-not-counted') : '',
    written === undefined ? '' : form ? t(form[1]) : written,
    from === undefined ? '' : t('pages-numbers-from', { from }),
  ];
  return words.filter(Boolean).join(', ') || t('pages-numbers');
}

/** An adjustment in words. */
export interface SaidTold {
  /** What it was made at: a line, a space, a paragraph. */
  what: string;
  /** The words that stand there, as many as are shown; nothing where it is no text. */
  words: string | null;
  /** What was said of it. */
  said: string;
}

/** So many letters of the words that stand there are shown, and then that there are more. */
const SHOWN = 30;

/** What each kind of adjustment is called. */
const WHAT: Readonly<Record<Adjustable, string>> = {
  paragraph: 'pages-thing-paragraph',
  line: 'pages-line',
  words: 'pages-word',
  space: 'pages-space',
  picture: 'pages-thing-picture',
  table: 'pages-thing-table',
  box: 'pages-box',
  page: 'pages-told-page',
  // Where a page of the writer's own stands that follows the text: no more listed than where it is in the row.
  after: 'pages-told-page',
  tie: 'pages-tie',
  // Where a page began when the pages were kept, which is never listed with what was adjusted by hand (`keeping/`).
  kept: 'pages-keep',
  numbers: 'pages-numbers',
};

/** What can be said of each kind of adjustment, as everything about what is taken has it. */
const KIND: Readonly<Record<Adjustable, Kind>> = {
  paragraph: 'paragraph',
  line: 'line',
  words: 'word',
  space: 'space',
  picture: 'picture',
  table: 'table',
  box: 'box',
  page: 'page',
  after: 'page',
  tie: 'word',
  kept: 'page',
  numbers: 'page',
};

/** The name of an element, which is a paragraph of its own: said of it, it is a heading. */
const isName = (one: Pick<Adjusted, 'on' | 'from'>) =>
  one.on === 'paragraph' && one.from?.steps.length === 1 && one.from.steps[0] === 'name';

/** A box drawn by hand that has a picture, a table or a formula of the writer's: it was placed. */
const isPlaced = (one: Adjusted) =>
  one.on === 'box' &&
  !!one.drawn &&
  typeof one.said.carries === 'object' &&
  !!one.said.carries &&
  'figure' in one.said.carries;

/** Words shortened where they are long, at a space, with a sign that there are more. */
export function shortened(words: string): string {
  const plain = words.replace(/\s+/g, ' ').trim();
  if (plain.length <= SHOWN) return plain;
  const cut = plain.slice(0, SHOWN);
  const at = cut.lastIndexOf(' ');
  return `${(at > SHOWN / 2 ? cut.slice(0, at) : cut).trimEnd()}…`;
}

/** The letters of a text of an element from one place to another, as the core counts them: what is no letter counts one, and is left out. */
export function lettersAt(
  project: Project,
  element: string,
  from: Omit<Spot, 'element'>,
  to?: Omit<Spot, 'element'>,
): string | null {
  const parts = {
    title: project.fragment(element, 'title'),
    body: project.fragment(element, 'body'),
  };
  const node = sharedAt(parts, from)?.node;
  if (!node || node instanceof Y.XmlText) return null;
  let all = '';
  for (const part of node.toArray()) {
    if (part instanceof Y.XmlText)
      for (const { insert } of part.toDelta() as { insert: unknown }[])
        all += typeof insert === 'string' ? insert : '\u{fffc}';
    else all += '\u{fffc}';
  }
  const end = to && JSON.stringify(to.steps) === JSON.stringify(from.steps) ? to.at : all.length;
  return all.slice(from.at, Math.max(from.at, end)).replaceAll('\u{fffc}', '');
}

/** The words that an adjustment was made at, shortened; nothing where it is no text. Of a tie, both its words. */
function wordsOf(about: Pick<About, 'project' | 'called'>, one: Adjusted): string | null {
  if (isName(one)) return elementName(about, one.element);
  if (isHalf(one)) {
    // Its own word first, then that of the other half, where that is there.
    const words = tieWith(about.project, one).halves.map((half) =>
      half.from ? (lettersAt(about.project, half.element, half.from, half.to)?.trim() ?? '') : '',
    );
    return words.filter(Boolean).map(shortened).join(' – ') || null;
  }
  if (isPlaced(one)) return null;
  if (one.on === 'box')
    return one.drawn ? containsOf(about, one.said.carries as CarriesSaid) : null;
  if (one.on === 'page' || one.on === 'picture' || one.on === 'table' || !one.from) return null;
  // What was asked of a line or a space has the words it was asked in, as they were printed.
  const words =
    one.asked?.words ??
    (one.on === 'space'
      ? aboutSpace(lettersAt(about.project, one.element, { ...one.from, at: 0 }), one.from.at)
      : lettersAt(about.project, one.element, one.from, one.to));
  return words?.trim() ? shortened(words) : null;
}

/** Of the space at a place in a text, the words at its sides, as the core tells them (`words_of`). */
function aboutSpace(text: string | null, at: number): string | null {
  if (text === null) return null;
  const before = /\S+\s*$/.exec(text.slice(0, at))?.[0] ?? '';
  const after = /^\s*\S+/.exec(text.slice(at))?.[0] ?? '';
  return `${before}${after}`;
}

/** What a box that was drawn contains, in a word. */
function containsOf(
  about: Pick<About, 'project' | 'called'>,
  carries: CarriesSaid | undefined,
): string | null {
  if (carries && typeof carries === 'object') {
    if ('element' in carries) return elementName(about, carries.element);
    if ('figure' in carries) return t('pages-thing-picture');
  }
  return carries === 'text' ? t('pages-carries-text') : null;
}

/** What is said of a cell of a table, or of its row or its column, is kept with that before it. */
const OF_PART = /^(?:cell|row|column)-[\d-]+:/;
/** The columns of the text of a page are those of the box that has it. */
const OF_TEXT = /^boxes\/text\//;
/** A name that something is said by, and what has a setting of that name. */
const nameIn = (kind: Kind, said: string): [Kind, string] =>
  OF_PART.test(said) ? ['cell', said.replace(OF_PART, '')] : [kind, said.replace(OF_TEXT, '')];

/** The setting that a name of the core's is, among those that a kind of thing has. */
function settingOf(thing: Kind, said: string) {
  const [kind, name] = nameIn(thing, said);
  const of = new Set(GROUPS[kind].flatMap(([, ...settings]) => settings));
  const all = Object.values(SETTINGS).filter((one) => namesOf(one).includes(name));
  return all.find((one) => of.has(one.id)) ?? all[0];
}

/** What something that is said is called: a setting by its name, and what a box contains, which is chosen in a row of its own. */
function calledOf(kind: Kind, name: string): string {
  if (kind === 'box' && name === 'carries') return t('pages-carries');
  const setting = settingOf(kind, name);
  return setting ? settingName(setting.id, nameIn(kind, name)[0]) : name;
}

/** What has a name in the design, or is told by how it looks: no words are said of which it is. */
const NAMELESS: ReadonlySet<string> = new Set(['textStyle', 'breakStyle']);

/** A value of a setting in the words that its row has for it; nothing where that shows it otherwise, as a colour. */
function valueOf(
  value: unknown,
  setting: Setting | undefined,
  unit = setting?.unit,
): string | null {
  const { of, choices = [], none, zero } = setting ?? {};
  if (value === null) return none ? t(none) : null;
  if (typeof value === 'boolean')
    return of === 'switch' ? t(value ? 'adjust-on' : 'adjust-off') : null;
  if (typeof value === 'number') {
    if (value === 0 && zero) return t(zero);
    if (of === 'share') return shareTold(value);
    if (of === 'weight') return weightName(value);
    if (of === 'degrees') return t('adjust-degrees', { degrees: value });
    return unit ? lengthTold(value, unit) : String(value);
  }
  if (typeof value !== 'string' || !value.trim()) return null;
  const chosen = choices.find(([one]) => one === value)?.[1];
  if (chosen) return t(chosen);
  if (of === 'language') return languageName(value);
  // The name of a font, and words that the writer wrote; what is said by a name of the document's begins with `@`.
  const isWords = of === 'font' || (of === 'words' && !NAMELESS.has(setting!.id));
  return isWords && !value.startsWith('@') ? value : null;
}

/** On which of its pages a box is, as it is said on one (`boxes/on-pages.ts`). */
const HERE: Readonly<Record<string, string>> = {
  begins: 'pages-begins-here',
  ends: 'pages-ends-here',
  stops: 'pages-told-stops-here',
  out: 'pages-told-out-here',
};

/** What was said: of a line its spaces, looser or tighter; of one setting, what it was fixed at or asked to be; of more, their names. */
function saidOf(one: Adjusted): string {
  // On which page it always is, is no part of what it says.
  const { onPage: _on, ...said } = one.said;
  if (isPlaced(one)) return t('pages-told-placed');
  if (isHalf(one)) return t(one.said.pages === 'same' ? 'pages-tie-same' : 'pages-tie-facing');
  if (endsThePage(one) && Object.keys(said).length === 1) return t('pages-page-ends');
  if (one.on === 'box' && one.drawn) return t('pages-told-drawn');
  if (one.on === 'numbers') return numbersSaid(one.said);
  if (one.on === 'box' && typeof one.said.here === 'string') {
    const { here, ...rest } = said;
    const more = Object.keys(rest).length ? `, ${saidOf({ ...one, said: rest })}` : '';
    return (HERE[here as string] ? t(HERE[here as string]) : '') + more;
  }
  const spaces = said.spaces as { over?: number; under?: number } | undefined;
  if (one.on === 'line' && spaces && Object.keys(said).length === 1)
    return t(spaces.under !== undefined ? 'pages-tighter' : 'pages-looser');
  const kind: Kind = isName(one) ? 'heading' : KIND[one.on];
  const names = Object.keys(said).filter((name) => name !== 'parts');
  if (names.length === 1) {
    const [name] = names;
    const setting = settingOf(kind, name);
    const value = said[name];
    const called = calledOf(kind, name);
    if (value && typeof value === 'object' && 'by' in value) {
      const by = Number((value as { by: unknown }).by);
      return t(by < 0 ? 'pages-told-less' : 'pages-told-more', { setting: called });
    }
    const told = valueOf(value, setting, one.on === 'space' ? 'pt' : undefined);
    // What a space is, is its width: that is not said.
    if (told && one.on === 'space' && name === 'width')
      return t('pages-told-fixed', { value: told });
    if (told) return t('pages-told-set', { setting: called, value: told });
    return called;
  }
  const settings = names.map((name) => calledOf(kind, name));
  return [...new Set(settings)].join(', ');
}

/** An adjustment in words. */
export function told(about: Pick<About, 'project' | 'called'>, one: Adjusted): SaidTold {
  return {
    what: t(
      isName(one) ? 'pages-thing-heading' : isPlaced(one) ? 'pages-thing-picture' : WHAT[one.on],
    ),
    words: wordsOf(about, one),
    said: saidOf(one),
  };
}
