/**
 * The search of the panel beside the pages: actions and settings together, by their names, by other
 * words for them (`.also` of their messages), and by the group a setting stands in; each with what
 * it is of. What is of what is taken stands first, then what is of that which it stands in, the
 * nearest first, and at last what is of the document: pressed, one is where it is, or it is done.
 * After them stands what is of other things than these, which is grey: so it is seen that it can be
 * done, and with what.
 */

import { saysBegins } from '$lib/document/kinds-said';
import { has, t } from '$lib/i18n';
import {
  found as settingsFound,
  GROUPS,
  settingName,
  wordsOf,
  type Kind,
} from '../everything/groups';
import { shortOf, type Taken } from '../adjusting';
import { nameOf, type About } from '../told';
import { offersContains } from '../boxes/contained';
import { canMove } from '../moving/moving.svelte';
import { goesOn } from '../through/going-on';
import { hasPages } from '../through/text-of';
import { pathOf, same, stepOf, type There, type Way } from '../ways';
import { actionOf, ACTIONS, ADDS, HAS, type ActionId } from './actions';
import { THINGS, thingOf, type On, type Thing } from './things';
import type { Adds } from '../adding/adding';

/** What a kind of thing is called, as what a setting or an action is of. */
const CALLED: Readonly<Record<Exclude<Thing, 'document'>, string>> = {
  page: 'pages-told-page',
  box: 'pages-box',
  image: 'pages-thing-picture',
  table: 'pages-thing-table',
  equation: 'pages-thing-formula',
  cell: 'pages-cell',
  paragraph: 'pages-thing-paragraph',
  word: 'pages-word',
  onward: 'pages-style-continued',
  number: 'pages-number',
  tie: 'pages-tie',
  several: 'doing-several',
};
/** The same of the kinds that settings are told by, of which there are more. */
const OF: Readonly<Record<Exclude<Kind, 'document'>, string>> = {
  paragraph: 'pages-thing-paragraph',
  heading: 'pages-thing-heading',
  entry: 'pages-made-contents',
  note: 'pages-thing-note',
  word: 'pages-word',
  line: 'pages-line',
  space: 'pages-space',
  picture: 'pages-thing-picture',
  'boxed-picture': 'pages-thing-picture',
  table: 'pages-thing-table',
  cell: 'pages-cell',
  formula: 'pages-thing-formula',
  'text-box': 'pages-box-text',
  'picture-box': 'pages-box-image',
  'drawn-line': 'pages-add-line',
  box: 'pages-box',
  page: 'pages-told-page',
  element: 'doing-element',
};

/**
 * What has a row of its own in the panel, and is no setting of the core's: where that is found, and what
 * has it; and of what is taken, whether that has it.
 */
interface RowOf {
  name: string;
  of: readonly Thing[];
  css: string;
  /** The group that it stands in, which is opened. */
  group?: string;
  has?: (now: Taken, about: About) => boolean;
}
export type RowId =
  | 'contains'
  | 'begins'
  | 'ends'
  | 'between'
  | 'type'
  | 'newTextsIn'
  | 'centre'
  | 'addPages'
  | 'inStep'
  | 'follows'
  | 'ownPages'
  | 'position'
  | 'shortCaption'
  | 'choices'
  | 'styles'
  | 'kind'
  | 'kindBegins'
  | 'kindKey'
  | 'kindPrinted'
  | 'kindAsWritten'
  | 'kindMenu'
  | 'kindWordsMenu'
  | 'ordinary';
export const ROWS: Readonly<Record<RowId, RowOf>> = {
  contains: {
    name: 'pages-carries',
    of: ['box'],
    css: '[data-contains]',
    has: ({ there }) => offersContains(there?.box),
  },
  begins: {
    name: 'pages-begins-here',
    of: ['box'],
    css: '[data-row="begins"]',
    has: ({ on }) => !!on,
  },
  ends: { name: 'pages-ends-here', of: ['box'], css: '[data-row="ends"]', has: ({ on }) => !!on },
  between: {
    name: 'pages-between',
    of: ['box'],
    css: '[data-row="between"]',
    has: ({ there }) => !!goesOn(there?.box),
  },
  type: { name: 'documents-type', of: ['document'], css: '[data-row="type"]' },
  newTextsIn: { name: 'pages-new-texts-in', of: ['document'], css: '[data-new-texts-in]' },
  centre: {
    name: 'pages-centre',
    of: ['box'],
    css: '[data-centre]',
    group: 'places',
    has: ({ there }) => canMove(there?.box),
  },
  addPages: {
    name: 'pages-add-pages',
    of: ['box'],
    css: '[data-add-pages]',
    has: ({ there }) => hasPages(there?.box),
  },
  inStep: {
    name: 'pages-in-step',
    of: ['box'],
    css: '[data-in-step]',
    has: ({ there }) => offersContains(there?.box) && there?.box?.carries === 'element',
  },
  follows: {
    name: 'pages-page-is',
    of: ['box', 'page'],
    css: '[data-page-follows]',
    has: ({ way, alone }) => stepOf(way) !== 'box' || !!alone,
  },
  ownPages: { name: 'pages-own-pages', of: ['page'], css: '[data-own-pages]' },
  position: {
    name: 'pages-position',
    of: ['image', 'table', 'equation'],
    css: '[data-position]',
  },
  shortCaption: {
    name: 'figures-short-caption',
    of: ['image', 'table', 'paragraph'],
    css: '[data-short-caption]',
    has: (now, { project }) => !!shortOf(project, now),
  },
  choices: {
    name: 'adjust-group-choices',
    of: ['document'],
    css: '[data-group="choices"] button',
    group: 'choices',
  },
  styles: {
    name: 'adjust-group-styles',
    of: ['document'],
    css: '[data-group="styles"] button',
    group: 'styles',
  },
  kind: {
    name: 'pages-kind',
    of: ['paragraph'],
    css: '[data-row="kind"]',
    // Of what the writer has written, but for a name.
    has: ({ way: { thing } }) => !!thing?.place.element && typeof thing.place.steps[0] === 'object',
  },
  kindBegins: {
    name: 'editor-kind-begins',
    of: ['paragraph'],
    css: '[data-kind-begins]',
    group: 'kind',
  },
  kindKey: { name: 'editor-kind-key', of: ['paragraph'], css: '[data-kind-key]', group: 'kind' },
  kindPrinted: {
    name: 'editor-kind-printed',
    of: ['paragraph'],
    css: '[data-kind-said="printed"]',
    group: 'kind',
  },
  kindAsWritten: {
    name: 'editor-kind-as-written',
    of: ['paragraph'],
    css: '[data-kind-said="asWritten"]',
    group: 'kind',
  },
  kindMenu: {
    name: 'editor-kind-menu',
    of: ['paragraph', 'word'],
    css: '[data-kind-said="menu"]',
    group: 'kind',
  },
  kindWordsMenu: {
    name: 'editor-kind-words-menu',
    of: ['paragraph', 'word'],
    css: '[data-kind-said="wordsMenu"]',
    group: 'kind',
  },
  ordinary: {
    name: 'pages-ordinary',
    of: ['document'],
    css: '[data-row="ordinary"]',
    group: 'styles',
  },
};

/** Something that was found, by what it is. */
export type What =
  | { is: 'action'; id: ActionId }
  | { is: 'row'; id: RowId }
  | { is: 'add'; id: Adds }
  | { is: 'setting'; id: string; group: string };

export interface Hit {
  what: What;
  name: string;
  /** What it is of, by its name where it is at hand, else by the kinds that have it. */
  of: string;
  /** The way to what it is of; nothing of the document. */
  way: Way | null;
  /** What an action is done with at once; one of what is taken stands in is gone to first. */
  on?: On;
  /** Whether it can be gone to, or done, from where one is. */
  can: boolean;
  /** It is a setting of several boxes that are taken together, which stay taken. */
  together?: boolean;
}

/** What is asked of the panel to find in what is taken. */
export interface Asked {
  /** What is taken, or the document. */
  now: Taken;
  about: About;
  on: (way: Way) => There | undefined;
  /** What the actions are done with now, and whether one can be done with something. */
  with: On;
  can: (id: ActionId, on: On) => boolean;
  /** The kind that what is taken is of, of which something is said besides how it looks; and whether that is of words alone. */
  ofKind?: { id: string; ofWords: boolean };
  /** The first of several boxes that are taken together. */
  together?: Taken;
  /** The settings that what is taken has, by its groups. */
  groups: readonly { id: string; dials: readonly { id: string }[] }[];
}

/** So many of other things are shown at most. */
const OTHERS = 8;

const matches = (message: string, sought: readonly string[]) => {
  const also = has(`${message}.also`) ? t(`${message}.also`) : '';
  const words = wordsOf(`${t(message)} ${also}`);
  return sought.every((one) => words.some((word) => word.startsWith(one)));
};

/** What is taken stands in, the nearest first, and at last the document. */
export function outwards({ now, about }: Pick<Asked, 'now' | 'about'>): Way[] {
  const { way } = now;
  const on = about.pages[way.page - 1]?.on;
  const path = pathOf(way, on);
  // A kind stands in no page, only in the document.
  if (way.over === 'kind' || way.over === 'level') return path.slice(0, -1);
  const all = [...path.slice(0, -1).reverse(), ...pathOf({ page: way.page }, on).reverse()];
  const once = all.filter((one, i) => all.findIndex((other) => same(other, one)) === i);
  // Where nothing is taken what is shown is the document, and there is nothing over that.
  return way.over === 'document' ? [] : once.filter((one) => !same(one, way));
}

export function found(written: string, asked: Asked, kindOf: (taken: Taken) => Kind): Hit[] {
  const sought = wordsOf(written);
  if (!sought.length) return [];
  const { now, about, on, can, groups } = asked;
  const hits: Hit[] = [];
  const others: Hit[] = [];
  const ways = [now.way, ...outwards(asked)];
  const each = ways.map((way, i): On => {
    const thing = thingOf(way, on(way));
    return i ? { thing, way: thing === 'document' ? null : way } : asked.with;
  });

  // ---- actions ----
  for (const id of Object.keys(ACTIONS) as ActionId[]) {
    const { name } = actionOf(id);
    if (!matches(name, sought)) continue;
    const what: What = { is: 'action', id };
    const at = each.findIndex(({ thing }) => thing && HAS[thing].includes(id));
    if (at >= 0) {
      const it = each[at];
      // Of a box and what stands in it, what can be done is told only once that is taken.
      const known = !at || it.thing === 'document' || it.thing === 'page';
      hits.push({
        what,
        name: t(name),
        of: nameOf(ways[at], about, on(ways[at])),
        way: it.way,
        ...(!at || it.thing === 'document' ? { on: it } : {}),
        can: !known || can(id, it),
      });
      continue;
    }
    const of = THINGS.filter((one) => HAS[one].includes(id) && one !== 'document');
    others.push({
      what,
      name: t(name),
      of: listed(of.map((one) => CALLED[one as Exclude<Thing, 'document'>])),
      way: null,
      can: false,
    });
  }
  for (const { what, found: name } of ADDS)
    if (matches(name, sought))
      hits.push({
        what: { is: 'add', id: what },
        name: t(name),
        of: t('pages-told-page'),
        way: null,
        can: about.pages.length > 0,
      });

  // ---- rows of their own ----
  for (const id of Object.keys(ROWS) as RowId[]) {
    const { name, of, has: hasIt } = ROWS[id];
    if (!matches(name, sought)) continue;
    const what: What = { is: 'row', id };
    const boxOf = (i: number) => on(ways[i])?.box ?? (i ? undefined : now.there?.box);
    // An image that was given a place on the page is taken as the box that it then is.
    const isPlaced = (i: number) => id === 'position' && boxOf(i)?.carries === 'figure';
    // What is said of a kind is so where that is taken, or a paragraph of it.
    const { ofKind } = asked;
    const says =
      !!ofKind &&
      (id !== 'kindBegins' || saysBegins(ofKind.id)) &&
      (!ofKind.ofWords || of.includes('word'));
    const at =
      ROWS[id].group === 'kind'
        ? Number(says) - 1
        : each.findIndex(({ thing }, i) => !!thing && (of.includes(thing) || isPlaced(i)));
    const [way, there] = at < 0 ? [] : [each[at].way, on(ways[at])];
    // Of a box that something stands in, only what it contains is known before it is taken.
    const isTold = id === 'contains' && at > 0 && !offersContains(boxOf(at));
    if (
      (at < 0 && !of.includes('document')) ||
      isTold ||
      (at === 0 && hasIt && !hasIt(now, about))
    ) {
      const called = of.map((one) => CALLED[one as Exclude<Thing, 'document'>]);
      others.push({ what, name: t(name), of: listed(called), way: null, can: false });
    } else
      hits.push({
        what,
        name: t(name),
        of: nameOf(at < 0 ? { over: 'document', page: 1 } : ways[at], about, there),
        way: way ?? null,
        can: true,
      });
  }

  // ---- settings ----
  const atHand = new Set<string>();
  const isThere = (group: string, setting: string) =>
    groups.some(({ id, dials }) => id === group && dials.some((d) => isOf(d.id, setting)));
  const { together } = asked;
  // Of several boxes there is only what all of them have.
  if (together)
    for (const { group, setting, kind } of settingsFound(kindOf(together), written)) {
      if (!isThere(group, setting) || atHand.has(setting)) continue;
      atHand.add(setting);
      hits.push({
        what: { is: 'setting', id: setting, group },
        name: settingName(setting, kind),
        of: t(CALLED.several),
        ...{ way: null, can: true, together: true },
      });
    }
  ways.forEach((way, i) => {
    const there = i ? on(way) : now.there;
    for (const { group, setting, kind } of settingsFound(kindOf({ way, there }), written)) {
      // What is taken has only those that it is told of.
      if (!i && !together && !isThere(group, setting)) continue;
      if (atHand.has(setting)) continue;
      atHand.add(setting);
      hits.push({
        what: { is: 'setting', id: setting, group },
        name: settingName(setting, kind),
        of: nameOf(way, about, there),
        way: way.over === 'document' ? null : way,
        can: true,
      });
    }
  });
  const elsewhere = new Map<string, { name: string; group: string; of: string[] }>();
  for (const kind of Object.keys(GROUPS) as Kind[]) {
    if (kind === 'document') continue;
    for (const { group, setting } of settingsFound(kind, written)) {
      if (atHand.has(setting)) continue;
      const one = elsewhere.get(setting) ?? { name: settingName(setting, kind), group, of: [] };
      one.of.push(OF[kind]);
      elsewhere.set(setting, one);
    }
  }
  for (const [id, { name, group, of }] of elsewhere)
    others.push({
      what: { is: 'setting', id, group },
      name,
      of: listed(of),
      way: null,
      can: false,
    });

  // What is called just what was written stands first, then those that have it in their name, and then those that are
  // found by other words.
  const asWritten = sought.join(' ');
  const rank = (hit: Hit) => {
    const words = wordsOf(hit.name);
    if (words.join(' ') === asWritten) return 0;
    return sought.every((one) => words.some((word) => word.startsWith(one))) ? 1 : 2;
  };
  const sorted = (list: Hit[]) => list.sort((a, b) => rank(a) - rank(b));
  return [...sorted(hits), ...sorted(others).slice(0, OTHERS)];
}

/** Whether a dial is of a setting: what a contents has is one setting with a dial for each level. */
const isOf = (dial: string, setting: string) => dial === setting || dial.startsWith(`${setting}/`);

/** The names of some messages, each once, one after another. */
const listed = (ids: readonly string[]) => [...new Set(ids.map((id) => t(id)))].join(', ');
