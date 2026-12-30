import { describe, expect, it } from 'vitest';
import { pagesKnown } from '$lib/api/contract.generated';
import type { AllTold, MapBox, MapLine, MapThing, PageMap } from '$lib/api/pages';
import { has } from '$lib/i18n';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { cleanType } from '$lib/project/model/changing/held-types';
import {
  fixed,
  inBoxes as boxesAt,
  namesAt,
  placeFor,
  placesOf,
  type Dial,
  type Place,
  type Taken,
} from '../adjusting';
import { tableAt } from '../fixtures';
import type { About } from '../told';
import { thereOn, type Way } from '../ways';
import { found, GROUPS, groupsOf, kindOf, settingName, type Kind } from './groups';
import { kebab } from '../names';
import { namesOf, SETTINGS } from './settings';
import { giveKinds } from '$lib/document/typed';

// ---- all of it ----

/** What the core knows of and is not said here, with why. */
const ELSEWHERE: Record<string, string> = {
  // Told by the core, and no setting.
  'picture more': 'what `width` is asked to be more',
  'box more': 'the same of a box',
  // The boxes of a page are each taken by themselves, and what one says of its text is said at that text.
  'page boxes': 'a box is taken',
  'box style': 'the text in it is taken',
  'box carries': 'chosen in a row of its own (`boxes/Contains.svelte`)',
  'box adds': 'chosen in a row of its own (`boxes/AddPages.svelte`)',
};
/** What has the settings of each set that the core knows, and how they are called there. */
const WHERE: Record<string, { kinds: Kind[]; as?: (name: string) => string }> = {
  text: { kinds: ['paragraph', 'heading', 'entry', 'word', 'formula'] },
  picture: { kinds: ['picture'] },
  table: { kinds: ['table'] },
  cell: { kinds: ['cell'] },
  page: { kinds: ['page'] },
  box: { kinds: ['box', 'picture-box', 'text-box', 'drawn-line'] },
  notes: { kinds: ['note', 'document'], as: (name) => `notes/${name}` },
  contents: { kinds: ['entry', 'document'], as: (name) => `contents/${name}` },
  uses: { kinds: ['element', 'document'], as: (name) => `uses/${name}` },
  spine: { kinds: ['document'], as: (name) => `spine/${name}` },
  captions: { kinds: ['document'], as: (name) => `captions/${name}` },
};
const settingsOf = (kind: Kind) => GROUPS[kind].flatMap(([, ...settings]) => settings);

describe('everything the core can do', () => {
  for (const [set, { kinds, as = (name: string) => name }] of Object.entries(WHERE))
    it(`is to be found here: ${set}`, () => {
      const known = pagesKnown[set as keyof typeof pagesKnown];
      const there = new Set(
        kinds.flatMap(settingsOf).flatMap((id) => namesOf(SETTINGS[id]) as string[]),
      );
      const lacking = Object.keys(known?.usual ?? {}).filter(
        (name) => !there.has(as(name)) && !ELSEWHERE[`${set} ${name}`],
      );
      expect(lacking).toEqual([]);
    });

  it('and whatever a setting can be can be chosen', () => {
    for (const [set, { kinds, as = (name: string) => name }] of Object.entries(WHERE)) {
      const all = kinds.flatMap(settingsOf).map((id) => SETTINGS[id]);
      for (const [name, options] of Object.entries(
        pagesKnown[set as keyof typeof pagesKnown]?.options ?? {},
      )) {
        const here = all.filter((one) => one.of === 'choice' && namesOf(one).includes(as(name)));
        for (const { id, choices } of here) {
          const offered = (choices ?? []).map(([value]) => value);
          // An image stands at no side by being justified, and the outer side is of words,
          // where the last line stands with those over it.
          const left = options.filter((option) => !offered.includes(option));
          const none = { stands: ['justified', 'outer'], lastLine: ['outer'] }[id] ?? [];
          const stands = ['cellStands', 'standsInCell', 'standsInBox'].includes(id);
          expect([id, left]).toEqual([id, stands ? ['justified', 'outer'] : none]);
        }
      }
    }
  });

  it('is in no set that is not looked through', () => {
    // The numbers of pages are said where they are: at the number of a page, and in Page numbers… (`numbers/`).
    const others = ['parts', 'numbering'];
    expect(Object.keys(pagesKnown).filter((set) => !WHERE[set] && !others.includes(set))).toEqual(
      [],
    );
  });

  it('has a name, and every setting is somewhere', () => {
    const all = Object.keys(GROUPS).flatMap((kind) => settingsOf(kind as Kind));
    expect(all.filter((id) => !SETTINGS[id])).toEqual([]);
    expect(Object.keys(SETTINGS).filter((id) => !all.includes(id))).toEqual([]);
    const names = Object.keys(SETTINGS).map((id) => `adjust-${kebab(id)}`);
    const groups = Object.values(GROUPS).flatMap((of) => of.map(([id]) => id));
    const heads = groups.filter(Boolean).map((id) => `adjust-group-${id}`);
    const choices = Object.values(SETTINGS).flatMap(({ choices = [], none, zero }) => [
      ...choices.map(([, word]) => word),
      ...(none ? [none] : []),
      ...(zero ? [zero] : []),
    ]);
    expect([...names, ...heads, ...choices].filter((id) => !has(id))).toEqual([]);
  });

  it('stands in one group of a thing alone, beside those that are first', () => {
    for (const [kind, of] of Object.entries(GROUPS)) {
      const named = of.flatMap(([group, ...settings]) => (group ? settings : []));
      expect([kind, named.filter((id, n) => named.indexOf(id) !== n)]).toEqual([kind, []]);
    }
  });
});

// ---- a page, and what is known of it ----

const p = new Project(null);
p.begin('The sea');
const part = p.addChild(PROJECT, { title: 'Part One', body: '' })!;
const tides = p.addChild(part, { title: 'The tides', body: 'Twice a day the sea rises.' })!;
const steps = [{ block: 0 }];
const line: MapLine = {
  x: 50,
  y: 60,
  base: 70,
  width: 290,
  height: 12,
  words: [[50, 40, 0, 5]],
};
const thing = (more: Partial<MapThing> = {}): MapThing => ({
  kind: 'text',
  place: { element: tides, steps },
  style: 'text',
  x: 50,
  y: 60,
  width: 300,
  height: 14,
  lines: [line],
  ...more,
});
const box = (things: MapThing[], more: Partial<MapBox> = {}): MapBox => ({
  name: 'text',
  carries: 'text',
  path: 'pages/text/boxes/text',
  x: 50,
  y: 60,
  width: 300,
  height: 450,
  things,
  ...more,
});
const sides = ['inner', 'outer', 'top', 'foot', 'width', 'height'];
const page = (more: Partial<PageMap> = {}): PageMap => ({
  number: 1,
  stamp: 1,
  left: false,
  design: 'text',
  margins: { inner: 50, outer: 120, top: 60, foot: 90 },
  paths: Object.fromEntries(sides.map((s) => [s, `pages/text/${s}`])) as PageMap['paths'],
  within: [tides, part, PROJECT],
  from: { element: tides, steps, at: 0 },
  boxes: [box([thing()])],
  ...more,
});
const size = { stamp: 1, width: 400, height: 600, label: '1' };
const about: About = { project: p, at: PROJECT, pages: [size], single: false, called: {} };
/** All of some sets, as the core tells them, each said under a name before it. */
const usual = (...sets: [keyof typeof pagesKnown, string?][]) =>
  Object.assign(
    {},
    ...sets.map(([set, under]) =>
      Object.fromEntries(
        Object.entries(pagesKnown[set].usual).map(([name, value]) => [
          under ? `${under}/${name}` : name,
          value,
        ]),
      ),
    ),
  ) as Record<string, unknown>;
const ofDesign = {
  ...usual(['notes', 'notes'], ['contents', 'contents']),
  'notes/calledBy': null,
};
const designPaths = Object.fromEntries(Object.keys(ofDesign).map((name) => [name, name]));
const whole: AllTold = {
  look: {
    ...ofDesign,
    ...usual(['uses', 'uses']),
    'boxes/notes': null,
    single: false,
    firstLeft: false,
    boundRight: false,
    levels: ['part', 'chapter'],
    colours: { text: '#000000', accent: '#1d5c7c' },
    fonts: { code: 'Beta', text: 'Alpha' },
    designs: ['text', 'opening', 'Mine'],
  },
  paths: {
    ...designPaths,
    'boxes/notes': 'pages/text/boxes/notes',
    'uses/count': 'uses/all/count',
    'uses/numbers': 'uses/all/numbers',
    'uses/front': 'uses/all/front',
    ...Object.fromEntries(
      ['single', 'firstLeft', 'boundRight', 'levels', 'colours', 'fonts'].map((n) => [n, n]),
    ),
  },
};
const told = (look: Record<string, unknown> = {}, more: Partial<AllTold> = {}): AllTold => ({
  look: { ...usual(['text']), ...ofDesign, 'boxes/notes': null, ...look },
  path: 'styles/text',
  paths: { ...designPaths, 'boxes/notes': 'pages/text/boxes/notes' },
  ...more,
});
const taken = (way: Partial<Way>, look: AllTold | null = told(), map = page()): Taken => {
  const all: Way = { page: 1, ...way };
  return { way: all, page: size, map, there: thereOn(all, map, size)[0], told: look, whole };
};
const textOf = (one = thing()) => {
  const { kind, place, style } = one;
  return { box: { name: 'text', nth: 0 }, thing: { kind, place, style } };
};
const dials = (of: Taken) => groupsOf(of, about).flatMap((group) => group.dials);
const dial = (of: Taken, id: string) => dials(of).find((one) => one.id === id) as Dial;
const places = (of: Taken) => placesOf(of, about);
const saidAt = (of: Taken, id: string, value: unknown, place?: Place) => {
  const one = dial(of, id);
  const at = placeFor(one, places(of), place ?? places(of).at(-1))!;
  return [at.name, fixed(one, at, value).said];
};

describe('everything about one thing', () => {
  it('of a paragraph has what is asked for most first, and then its groups, each with what it is set to', () => {
    const groups = groupsOf(taken(textOf(), told({ widows: 2, indentFirst: 12.4724 })), about);
    expect(groups[0].dials.map((one) => one.name)).toEqual([
      'Font',
      'Size',
      'Line spacing',
      'Alignment',
      'First-line indent',
      'Space before',
      'Space after',
    ]);
    expect(groups.slice(1).map(({ name, told }) => [name, told])).toEqual([
      ['Letters', 'Regular'],
      ['Justification', 'Justified'],
      ['Hyphenation', 'On'],
      ['Indents', 'First line 4.4 mm'],
      ['Space', 'None'],
      ['Keep together', '2 lines'],
      ['On the page', ''],
      ['Drop cap', 'None'],
      ['Background and border', 'None'],
      ['Signs and numbers', 'None'],
      ['Tabs', 'None'],
      ['Language', 'As the document'],
    ]);
  });

  it('has the line at each side by itself where there is one, and says no more than is changed', () => {
    const look = {
      ground: null,
      border: '#000000',
      borderWidth: 0.5,
      borderSides: 'top start',
      borderDash: [],
      borderTop: null,
      borderWidthTop: null,
      borderStart: '#8a1c1c',
      borderWidthStart: null,
      borderEnd: null,
      borderWidthEnd: null,
      borderBottom: null,
      borderWidthBottom: null,
    };
    const named = { borderStart: '@accent' };
    const of = (more: object) => taken(textOf(), { ...told(), look: { ...look, ...more }, named });
    const edges = (one: Taken) =>
      groupsOf(one, about)
        .flatMap(({ dials }) => dials)
        .filter(({ id }) => id.startsWith('borderAt'));
    const both = edges(of({}));
    expect(both.map(({ id, value }) => [id, value])).toEqual([
      ['borderAtTop', { width: 0.5, colour: '#000000', named: null }],
      ['borderAtStart', { width: 0.5, colour: '#8a1c1c', named: '@accent' }],
    ]);
    expect(edges(of({ border: null }))).toEqual([]);
    expect(edges(of({ borderSides: '' }))).toHaveLength(4);
    const [here] = places(of({}));
    const said = (id: string, value: object) => saidAt(of({}), id, value, here)[1];
    expect(said('borderAtTop', { width: 3, colour: '#000000', named: null })).toEqual({
      borderWidthTop: 3,
    });
    expect(said('borderAtTop', { width: 0.5, colour: '#123456', named: null })).toEqual({
      borderTop: '#123456',
    });
    // A colour that was said of it stays, by its name, where its thickness is said too.
    expect(said('borderAtStart', { width: 3, colour: '#8a1c1c', named: '@accent' })).toEqual({
      borderWidthStart: 3,
      borderStart: '@accent',
    });
  });

  it('has nothing of how it stands in the text of an image in the cell of a table', () => {
    const picture = thing({ kind: 'picture', style: 'figure' });
    const way = textOf(picture);
    const cell = {
      table: { ...picture, kind: 'table' as const },
      cell: [0, 0] as [number, number],
    };
    const look = {
      around: 'none',
      away: 12,
      putOff: true,
      sideways: false,
      opacity: 1,
      height: 90,
    };
    const ids = (of: Partial<Way>) =>
      groupsOf(taken(of, { ...told(), look }), about).flatMap(({ dials }) =>
        dials.map(({ id }) => id),
      );
    expect(ids(way)).toEqual(expect.arrayContaining(['around', 'putOff', 'sideways', 'opacity']));
    const inCell = ids({ ...way, ...cell });
    expect(inCell).toEqual(expect.arrayContaining(['opacity', 'hungHeight']));
    for (const id of ['around', 'away', 'putOff', 'sideways']) expect(inCell).not.toContain(id);
  });

  it('is what it is of each thing, and of the document where nothing is taken', () => {
    const name = thing({ place: { element: tides, steps: ['name'] }, style: 'heading-1' });
    const kinds = (of: Partial<Way>, map = page()) => kindOf(taken(of, told(), map));
    expect(kinds(textOf(name))).toBe('heading');
    expect(kinds(textOf(thing({ style: 'contents-chapter' })))).toBe('entry');
    expect(kinds(textOf(thing({ kind: 'note', style: 'note' })))).toBe('note');
    // A box with an element that is an image and nothing else is one of an image; with a text it is a box.
    const owl = [thing({ kind: 'picture', style: 'figure' })];
    const boxed = page({
      boxes: [
        box(owl, { name: 'mark', carries: 'element', said: 'e1' }),
        box([...owl, name], { name: 'text', carries: 'element', said: 'e2' }),
      ],
    });
    expect(kinds({ box: { name: 'mark', nth: 0 } }, boxed)).toBe('picture-box');
    expect(kinds({ box: { name: 'text', nth: 0 } }, boxed)).toBe('box');
    // One that is cut to an open shape is a line.
    const points = [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ];
    const line = box([], { carries: 'nothing', shape: { runs: [{ open: true, points }] } });
    expect(kinds({ box: { name: 'text', nth: 0 } }, page({ boxes: [line] }))).toBe('drawn-line');
    const none = { way: { over: 'document', page: 1 }, told: whole, whole } as Taken;
    expect(groupsOf(none, about).map((group) => group.name)).toEqual([
      '',
      'Fonts',
      'Pages',
      'All notes',
      'Contents',
    ]);
    // The fonts say that of the text, whatever others there are.
    expect(groupsOf(none, about).find(({ id }) => id === 'fonts')?.told).toBe('Alpha');
    expect(places(none).map((place) => place.name)).toEqual(['The whole document']);
    expect(saidAt(none, 'single', true)).toEqual(['The whole document', { single: true }]);
    expect(saidAt(none, 'firstLeft', 'left')).toEqual(['The whole document', { firstLeft: true }]);
    // Bound at the other side, the first page is as far into the first two as it was.
    expect(saidAt(none, 'boundRight', 'right')).toEqual([
      'The whole document',
      { boundRight: true, firstLeft: true },
    ]);
  });

  it('of the document has the size and the margins of all its pages, each where they have it from', () => {
    const all = (look: Record<string, unknown>) => ({ ...whole, look: { ...whole.look, ...look } });
    const of = (look: Record<string, unknown>) =>
      ({ way: { over: 'document', page: 1 }, told: all(look), whole }) as Taken;
    const a5 = { 'pages/text/width': 419.53, 'pages/text/height': 595.28 };
    const margins = { inner: 40, outer: 50, top: 60, foot: 70 };
    const sides = Object.fromEntries(
      Object.entries(margins).map(([name, value]) => [`pages/text/${name}`, value]),
    );
    const usual = of({ ...a5, ...sides });
    const pages = groupsOf(usual, about).find(({ id }) => id === 'pages')!;
    // By the names that they have of a page, and in the same order.
    const names = (kind: 'page' | 'document') => {
      const has = Object.keys(margins).concat(
        'paper',
        'lying',
        'pageWidth',
        'pageHeight',
        'single',
      );
      const settings = GROUPS[kind].find((group) => group.includes('paper'))!;
      return settings.filter((id) => has.includes(id)).map((id) => settingName(id, kind));
    };
    expect(pages.dials.slice(0, 9).map(({ name }) => name)).toEqual(names('page'));
    expect(names('document')).toEqual(names('page'));
    expect(pages.told).toBe('A5');
    expect(dial(usual, 'outer').value).toBe(50);
    expect(saidAt(usual, 'outer', 30)).toEqual(['The whole document', { 'pages/text/outer': 30 }]);
    expect(saidAt(usual, 'paper', 'A6')[1]).toEqual({
      'pages/text/width': 297.6378,
      'pages/text/height': 419.5276,
    });
    // Those of a poster that lies say themselves how large they are: it is said of each of them.
    const lying = of({
      ...{ 'pages/lying/width': 300, 'pages/lying/height': 200 },
      ...{ 'pages/more/width': 300, 'pages/lying/top': 10 },
    });
    expect(saidAt(lying, 'pageWidth', 400)[1]).toEqual({
      'pages/lying/width': 400,
      'pages/more/width': 400,
    });
    expect(saidAt(lying, 'paper', 'A5')[1]).toEqual({
      'pages/lying/width': 595.2756,
      'pages/more/width': 595.2756,
      'pages/lying/height': 419.5276,
    });
    // All of them lie, or stand: each is turned as it is.
    expect(dial(usual, 'lying').value).toBe(false);
    expect(saidAt(usual, 'lying', true)[1]).toEqual({
      'pages/text/width': 595.28,
      'pages/text/height': 419.53,
    });
    const two = of({
      ...{ 'pages/lying/width': 300, 'pages/lying/height': 200 },
      ...{ 'pages/more/width': 100, 'pages/more/height': 150 },
    });
    expect(dial(two, 'lying').value).toBe(true);
    expect(saidAt(two, 'lying', false)[1]).toEqual({
      ...{ 'pages/lying/width': 200, 'pages/lying/height': 300 },
      ...{ 'pages/more/width': 100, 'pages/more/height': 150 },
    });
    // What is folded is as wide as its panels, and says nothing of a width.
    const folded = of({ 'pages/fold/height': 595.28, ...sides });
    const has = dials(folded).map(({ id }) => id);
    expect(has).not.toContain('lying');
    expect([has.includes('pageHeight'), has.includes('pageWidth'), has.includes('paper')]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('is said by what the core calls it, at the place that is chosen', () => {
    const of = taken(textOf());
    const [here, , , everywhere] = places(of);
    expect(saidAt(of, 'weight', 700, here)).toEqual(['Only here', { weight: 700 }]);
    expect(saidAt(of, 'weight', 700, everywhere)).toEqual([
      'All text',
      { 'styles/text/weight': 700 },
    ]);
    // Nothing is a value, where it may be that: a ground is taken away, and not let go of.
    expect(saidAt(of, 'ground', null, here)).toEqual(['Only here', { ground: null }]);
    expect(saidAt(of, 'wordSpacing', [0.8, 1, 1.5], here)[1]).toEqual({
      spaceMin: 0.8,
      spaceBest: 1,
      spaceMax: 1.5,
    });
    // How near letters may come is told as less than nought.
    const near = taken(textOf(), told({ letterMin: 0.01, letterMax: 0.012 }));
    expect(dial(near, 'letterSpacing').value).toEqual([-0.01, 0.012]);
    expect(saidAt(near, 'letterSpacing', [-0.02, 0.012], here)[1]).toEqual({
      letterMin: 0.02,
      letterMax: 0.012,
    });
    // So short a last line is said in parts of the size of the letters, and shown as a length.
    const short = taken(textOf(), told({ shortestLast: 2, size: 10 }));
    expect(dial(short, 'shortestLast').value).toBe(20);
    expect(saidAt(short, 'shortestLast', 30, here)[1]).toEqual({ shortestLast: 3 });
  });

  it('of a text in a box that has a look of its own is said of its style, and all boxes with such text let go of that', () => {
    const boxes = p.addChild(PROJECT, { title: 'Boxes', body: '' })!;
    const folio = p.addChild(boxes, { title: 'Page number', body: '1' })!;
    const words = thing({ place: { element: folio, steps }, style: 'running' });
    const number = box([words], { name: 'number', carries: 'element', said: folio });
    const text = Object.keys(pagesKnown.text.usual);
    const byBox = (name: string) => `pages/text/boxes/number/style/${name}`;
    const of = taken(
      { ...textOf(words), box: { name: 'number', nth: 0 } },
      told(
        {},
        {
          ...{ path: 'styles/running', boxes: { 'pages/text/boxes/number/style': text } },
          paths: Object.fromEntries(text.map((n) => [n, byBox(n)])),
        },
      ),
      page({ boxes: [number] }),
    );
    expect(places(of).map(({ name }) => name)).toEqual([
      'Only here',
      'In “Page number”',
      'In “Boxes”',
      'All Header and footer',
    ]);
    // As the engine reads them: `whatever_is_said_of_a_text_in_a_box_holds_…` in `own_texts_tests.rs`.
    const [here, inIt, inBoxes, everywhere] = places(of);
    const ofText = dials(of).filter(({ here, paths }) => here.length && paths);
    expect(ofText.length).toBeGreaterThan(50);
    for (const one of ofText) {
      const names = namesOf(SETTINGS[one.id]);
      expect(namesAt(one, inIt)).toEqual(names.map((name) => `styles/running/${name}`));
      expect(namesAt(one, inBoxes)).toEqual(namesAt(one, inIt));
      expect(namesAt(one, everywhere)).toEqual(namesAt(one, inIt));
      const goes = (place: Place) => boxesAt(one, place, names).map(({ path }) => path);
      expect([goes(here), goes(inBoxes)]).toEqual([[], []]);
      expect(goes(everywhere)).toEqual(names.map(byBox));
    }
  });

  it('holds where it can be said, where that is not the place that is chosen', () => {
    const name = thing({ place: { element: tides, steps: ['name'] }, style: 'heading-1' });
    const of = taken(
      textOf(name),
      told(
        { 'parts/named': true },
        { path: 'styles/heading-1', paths: { 'parts/named': 'parts/chapter/named' } },
      ),
      page({ boxes: [box([name])] }),
    );
    const [here, , everywhere] = places(of);
    // What stands for it at the top of the pages is said of one name alone; whether it is printed of one too.
    expect(saidAt(of, 'short', 'Tides', everywhere)).toEqual(['Only here', { short: 'Tides' }]);
    expect(saidAt(of, 'named', false, here)).toEqual(['Only here', { named: false }]);
    expect(saidAt(of, 'named', false, everywhere)[1]).toEqual({ 'parts/chapter/named': false });
  });

  it('of the name of a level has its number and how that stands to it, said as the level says them', () => {
    const name = thing({ place: { element: tides, steps: ['name'] }, style: 'heading-chapter' });
    const paths = {
      numbered: 'parts/chapter/numbered',
      'parts/numbered': 'parts/chapter/numbered',
      'parts/together': 'parts/chapter/together',
    };
    const at = (numbered: boolean, shown: string) =>
      taken(
        textOf(name),
        told(
          {
            numbered,
            sign: '1',
            signOver: false,
            'parts/numbered': shown,
            'parts/together': 'over',
          },
          { path: 'styles/heading-chapter', paths },
        ),
        page({ boxes: [box([name])] }),
      );
    // A chapter with a name, where only those without one have a number: given one, they always have.
    const without = at(false, 'nameless');
    const [here, , everywhere] = places(without);
    expect(dial(without, 'number').value).toBe('');
    expect(saidAt(without, 'number', '1.', everywhere)[1]).toEqual({
      'parts/chapter/numbered': 'always',
      'styles/heading-chapter/sign': '1.',
    });
    expect(saidAt(without, 'number', '1.', here)[1]).toEqual({ numbered: true, sign: '1.' });
    // One that has it keeps where it is shown, with another form; and none is never.
    const named = at(true, 'named');
    expect(dial(named, 'number').value).toBe('1');
    expect(saidAt(named, 'number', 'I', everywhere)[1]).toEqual({
      'parts/chapter/numbered': 'named',
      'styles/heading-chapter/sign': 'I',
    });
    expect(saidAt(named, 'number', '', everywhere)[1]).toEqual({
      'parts/chapter/numbered': 'never',
    });
    // How it stands to the name is said as in the panel of levels, and the switch of the style is not there.
    expect(dial(named, 'setTogether').value).toBe('over');
    expect(dial(named, 'signOver')).toBeUndefined();
    expect(saidAt(named, 'setTogether', 'before', everywhere)[1]).toEqual({
      'parts/chapter/together': 'before',
    });
    expect(saidAt(named, 'setTogether', 'before', here)[1]).toEqual({ setTogether: 'before' });
  });

  it('of a kind can be based on the running text or another style, each offered once', () => {
    const kind = { over: 'kind', kind: { id: 'letter', family: 'paragraph' } } as const;
    for (const based of ['text', 'quote']) {
      const one = dial(taken(kind, told({ based }, { path: 'styles/letter' })), 'based');
      const offered = one.choices!.map(({ value }) => value);
      expect(offered[0]).toBe('text');
      expect(offered).toContain(based);
      expect(offered.length).toBe(new Set(offered).size);
    }
  });

  it('of notes has all that is said of them, also that they stand in the margin', () => {
    const note = thing({ kind: 'note', style: 'note' });
    const of = taken(textOf(note), told(), page({ boxes: [box([note])] }));
    const all = places(of).at(-1);
    expect(dial(of, 'notesAt').value).toBe('foot');
    expect(saidAt(of, 'notesAt', 'end', all)[1]).toEqual({ 'notes/at': 'end' });
    const [, beside] = saidAt(of, 'notesAt', 'margin', all) as [string, Record<string, unknown>];
    expect(beside['notes/at']).toBe('foot');
    expect(beside['pages/text/boxes/notes']).toMatchObject({ carries: 'notes', by: 'line' });
    const there = taken(textOf(note), told({ 'boxes/notes': 'notes' }));
    expect(dial(there, 'notesAt').value).toBe('margin');
    expect(saidAt(there, 'notesAt', 'foot', all)[1]).toEqual({
      'notes/at': 'foot',
      'pages/text/boxes/notes': null,
    });
    expect(dial(of, 'notesAgain').choices!.map((one) => one.label)).toEqual([
      'Never',
      'Part',
      'Chapter',
      'Page',
    ]);
    expect(saidAt(of, 'notesAgain', 'chapter', all)[1]).toEqual({ 'notes/again': 'chapter' });
    expect(saidAt(of, 'notesAgain', 'page', all)[1]).toEqual({ 'notes/again': 'page' });
    expect(saidAt(of, 'notesAgain', '0', all)[1]).toEqual({ 'notes/again': 0 });
    // By their own numbers, or by one of the numberings that hold in the document, by its name.
    const calledBy = (now: Taken) =>
      dial(now, 'notesCalledBy').choices!.map((one) => [one.value, one.label]);
    expect([dial(of, 'notesCalledBy').none, calledBy(of)]).toEqual(['Note numbers', []]);
    p.addNumberings(PROJECT, [
      { id: 'l', numbers: 'page-lines' },
      { id: 'v', numbers: 'places', name: 'Verse' },
    ]);
    expect(calledBy(of)).toEqual([
      ['l', 'Lines on the page'],
      ['v', 'Verse'],
    ]);
    expect(saidAt(of, 'notesCalledBy', 'v', all)[1]).toEqual({ 'notes/calledBy': 'v' });
    const gone = taken(textOf(note), told({ 'notes/calledBy': 'x' }));
    expect(calledBy(gone).at(-1)).toEqual(['x', '?']);
    p.undo();
    // At the end none are counted by the pages, whatever was said before they came to stand there.
    const ending = taken(textOf(note), told({ 'notes/at': 'end', 'notes/again': 'page' }));
    expect(dial(ending, 'notesAgain').choices!.map((one) => one.value)).not.toContain('page');
    expect(dial(ending, 'notesAgain').value).toBe('0');
    // What is of all of them holds nowhere else, whatever place is chosen.
    for (const place of places(of))
      expect(saidAt(of, 'notesBefore', 9, place)).toEqual(['All text', { 'notes/before': 9 }]);
  });

  it('of a page has its size by its name, its columns, and its numbers, which are of the document', () => {
    const look = {
      ...usual(['page']),
      width: 419.53,
      height: 595.28,
      ...Object.fromEntries(
        ['columns', 'widths', 'gap', 'gapLine', 'even'].map((name) => [
          `boxes/text/${name}`,
          pagesKnown.box.usual[name],
        ]),
      ),
    };
    const paths = Object.fromEntries(Object.keys(look).map((name) => [name, `pages/text/${name}`]));
    const of = taken({}, { look, paths });
    expect([dial(of, 'paper').value, dial(of, 'lying').value]).toEqual(['A5', false]);
    const [here, , , all] = places(of);
    expect(here.name).toBe('This page');
    const { width, height } = saidAt(of, 'paper', 'A4', here)[1] as Record<string, number>;
    expect([Math.round(width), Math.round(height)]).toEqual([595, 842]);
    const lies = saidAt(of, 'lying', true, all)[1] as Record<string, number>;
    expect(lies).toEqual({ 'pages/text/width': 595.28, 'pages/text/height': 419.53 });
    expect(saidAt(of, 'columns', 2, here)).toEqual(['This page', { 'boxes/text/columns': 2 }]);
    expect(saidAt(of, 'columns', 2, all)[1]).toEqual({ 'pages/text/boxes/text/columns': 2 });
    // Without a grid it gets that of its text at the first step.
    const text = taken({}, { look: { ...look, 'grid/text': 14 }, paths });
    const { from, step } = dial(text, 'lineOfGrid');
    expect(from! + step).toBe(14);
    // Whether it faces another is said of the whole document, whichever of its pages is shown.
    const single: Taken = { ...of, whole };
    expect(saidAt(single, 'single', true, here)[1]).toEqual({ single: true });
    expect(saidAt(single, 'single', true, here)[0]).toBe('All pages');
  });

  it('of a page has its margins as they are there, also where what stands on it says others than the design', () => {
    const paths = Object.fromEntries(sides.map((name) => [name, `pages/text/${name}`]));
    const of = taken({}, { look: { ...usual(['page']), inner: 113, outer: 113 }, paths });
    expect(['inner', 'outer', 'top', 'foot'].map((id) => dial(of, id).value)).toEqual([
      50, 120, 60, 90,
    ]);
  });

  it('of a folded page has its panels, and not what says its width, which follows from them', () => {
    const look = { ...usual(['page']), outer: 36, panels: [283.46, 'spine', 283.46] };
    const paths = Object.fromEntries(Object.keys(look).map((name) => [name, `pages/text/${name}`]));
    const of: Taken = {
      ...taken({}, { look, paths }),
      page: { ...size, width: 600, folds: [283.46, 316.54] },
    };
    const ids = dials(of).map((one) => one.id);
    expect(ids).toContain('panels');
    expect(ids.filter((id) => ['pageWidth', 'paper', 'lying'].includes(id))).toEqual([]);
    expect(dial(of, 'panels').value).toEqual([283.46, 'spine', 283.46]);
    const all = places(of).at(-1);
    expect(saidAt(of, 'panels', [100, 100, 100], all)[1]).toEqual({
      'pages/text/panels': [100, 100, 100],
    });
    // Less and more of the margin at a fold begin from the outer margin, which it is where nothing is said.
    expect(dial(of, 'fold').from).toBe(36);
    const groups = groupsOf(of, about);
    expect(groups.find((group) => group.id === 'folds')?.told).toBe('3');
    expect(groups.find((group) => group.id === 'sizes')?.told).toBe('211.7 × 297 mm');
    // Not folded, it has what says its width, and no panels are told.
    const plain = taken({}, { look: usual(['page']), paths });
    expect([dial(of, 'fold').off, dial(plain, 'fold').off]).toEqual([undefined, true]);
    expect(dials(plain).some((one) => one.id === 'paper')).toBe(true);
    expect(groupsOf(plain, about).find((group) => group.id === 'folds')?.told).toBe('None');
  });

  it('of a box offers the panel it stands in only where its page is folded, or it is said to stand in one', () => {
    const words = page({ boxes: [box([], { name: 'head', carries: 'element', said: 'e1' })] });
    const of = (look: Record<string, unknown>, folds: number[]): Taken => ({
      ...taken({ box: { name: 'head', nth: 0 } }, { look: { ...usual(['box']), ...look } }, words),
      page: { ...size, folds },
    });
    expect(dials(of({}, [])).some((one) => one.id === 'panel')).toBe(false);
    expect(dial(of({}, [100, 200]), 'panel').most).toBe(3);
    expect(dial(of({ panel: 4 }, []), 'panel').most).toBe(4);
  });

  it('of a box begins from where it stands, and from the room at all its sides, where nothing is said', () => {
    const of = (look: Record<string, unknown>, more: Partial<MapBox> = {}): Taken => {
      const map = page({ boxes: [box([], { name: 'head', carries: 'nothing', ...more })] });
      return taken(
        { box: { name: 'head', nth: 0 } },
        { look: { ...usual(['box']), ...look } },
        map,
      );
    };
    const from = (taken: Taken) =>
      ['fromInner', 'fromOuter', 'fromTop', 'fromFoot', 'insetTop'].map(
        (id) => dial(taken, id).from,
      );
    // A box of 300 by 450 at 50 and 60, on a page of 400 by 600 with its margins.
    expect(from(of({ inset: 9 }))).toEqual([0, -70, 0, 0, 9]);
    expect(from(of({ from: 'page' }))).toEqual([50, 50, 60, 90, 0]);
    const panel = { x: 40, width: 330, inner: 5, outer: 6 };
    expect(from(of({}, { panel })).slice(0, 2)).toEqual([5, 14]);
  });

  it('of a box that stands on its side is as wide as the room it has there, where that is not said', () => {
    const lies = { x: 100, y: 150, width: 300, height: 100 };
    const map = page({ boxes: [box([], { ...lies, name: 'head', carries: 'nothing', turn: 90 })] });
    const look = { ...usual(['box']), turn: 90, height: 300 };
    const of = taken({ box: { name: 'head', nth: 0 } }, { look }, map);
    expect([dial(of, 'boxWidth').value, dial(of, 'boxHeight').value]).toEqual([100, 300]);
  });

  it('of a box is as high as its text where nobody says how high it is, and as high as it is now where that goes off', () => {
    const path = 'pages/text/boxes/head';
    const of = (look: Record<string, unknown>, more: Partial<MapBox> = {}): Taken => {
      const head = box([thing()], { name: 'head', path, carries: 'element', said: 'e1', ...more });
      const all = { ...usual(['box']), ...look };
      const paths = Object.fromEntries(Object.keys(all).map((name) => [name, `${path}/${name}`]));
      const map = page({ boxes: [{ ...head, height: 90 }] });
      return taken({ box: { name: 'head', nth: 0 } }, { look: all, paths }, map);
    };
    const [here] = places(of({}));
    const said = (look: Record<string, unknown>, now: boolean) => [
      dial(of(look), 'asContent').value,
      saidAt(of(look), 'asContent', now, here)[1],
    ];
    expect(said({ height: 20, top: 5 }, true)).toEqual([false, { height: null }]);
    expect(said({ top: 5 }, false)).toEqual([true, { height: 90 }]);
    // From the top to the foot of the page it is no more, and stands where its top does.
    expect(said({ top: 5, foot: 9 }, true)).toEqual([false, { height: null, foot: null }]);
    expect(dial(of({}, { carries: 'nothing', said: undefined }), 'asContent').off).toBe(true);
  });

  it('of a box is grey where it does nothing as the box is now', () => {
    const of = (look: Record<string, unknown>, more: Partial<MapBox> = {}): string[] => {
      const head = box([thing()], { name: 'head', carries: 'element', said: 'e1', ...more });
      const map = page({ boxes: [head] });
      const all = { look: { ...usual(['box']), ...look } };
      return dials(taken({ box: { name: 'head', nth: 0 } }, all, map)).flatMap(({ id, off }) =>
        off ? [id] : [],
      );
    };
    const columns = ['widths', 'gap', 'gapLine', 'even'];
    const border = ['borderWidth', 'borderSides', 'borderDash', 'corners'];
    // One that is not placed says no height: as much of the page as its text takes.
    expect(of({}).sort()).toEqual([...columns, ...border].sort());
    expect(of({ columns: 2, border: '#000000', height: 90 })).toEqual(['boxMost']);
    expect(of({ ground: '#cccccc' })).not.toContain('corners');
    // An image has no text to make smaller but its caption.
    const picture = { ...thing(), kind: 'picture' as const, lines: undefined };
    const image = { carries: 'figure', said: 'f' } as const;
    const bordered = { columns: 2, border: '#000000' };
    expect(of(bordered, { ...image, things: [picture] })).toEqual(['shrink']);
    expect(of(bordered, { ...image, things: [picture, thing()] })).toEqual([]);
    // With nothing in it there is no line that it belongs to, nor one on each page that has the same.
    const two = { columns: 2, border: '#000000' };
    expect(of(two, { carries: 'nothing', said: undefined })).toEqual(['asContent', 'by', 'empty']);
    expect(of({ ...two, same: true }, { same: true })).toEqual(['by']);
    expect(of({ ...two, same: true, by: 'line' }, { same: true })).toEqual(['empty']);
  });

  it('is grey where it waits for another that is said nothing of yet, and has what was said of it', () => {
    const grey = (look: Record<string, unknown>) =>
      dials(taken(textOf(), told(look)))
        .filter(({ off }) => off)
        .map(({ id }) => id);
    const drop = ['dropLetters', 'dropGap', 'dropFont', 'dropColour'];
    const divided = ['hyphenShortest', 'hyphenBefore', 'hyphenAfter', 'hyphensInRow'];
    const words = [...divided, 'hyphenCapitals', 'hyphenLast', 'hyphenCost'];
    const ruled = ['corners', 'borderWidth', 'borderSides', 'borderDash'];
    expect(grey({ hyphenate: false }).sort()).toEqual([...drop, ...words, ...ruled].sort());
    expect(grey({ hyphenate: true }).sort()).toEqual([...drop, ...ruled].sort());
    expect(grey({ dropLines: 3 }).sort()).toEqual([...ruled].sort());
    const waits = taken(textOf(), told({ dropLines: 0, dropLetters: 2 }));
    expect(dial(waits, 'dropLetters').value).toBe(2);
    // The notes at the foot of a page, or in the margin, stand at the end of nothing, and under no heading.
    const note = thing({ kind: 'note', style: 'note' });
    const ofNotes = (look: Record<string, unknown>) => {
      const of = taken(textOf(note), told(look), page({ boxes: [box([note])] }));
      return ['notesEnds', 'notesTitle'].map((id) => dial(of, id).off);
    };
    expect(ofNotes({ 'notes/at': 'foot' })).toEqual([true, true]);
    expect(ofNotes({ 'boxes/notes': 'notes' })).toEqual([true, true]);
    expect(ofNotes({ 'notes/at': 'end' })).toEqual([undefined, undefined]);
  });

  it('of a box says what is of its text first, and of what comes on more pages than one what is of all of them', () => {
    const path = 'pages/text/boxes/head';
    const of = (more: Partial<MapBox>, taking: Partial<Taken> = {}): Taken => {
      const map = page({ boxes: [box([thing()], { name: 'head', path, ...more })] });
      const look = usual(['box']);
      const paths = Object.fromEntries(Object.keys(look).map((name) => [name, `${path}/${name}`]));
      return { ...taken({ box: { name: 'head', nth: 0 } }, { look, paths }, map), ...taking };
    };
    const ofText = ['same', 'continuedOn', 'continuedFrom', 'heading', 'anew'];
    const has = (taken: Taken) =>
      dials(taken).flatMap(({ id }) => ([...ofText, 'onFacing'].includes(id) ? [id] : []));
    const element = { carries: 'element', said: 'e1' } as const;
    expect(has(of(element))).toEqual(['onFacing', ...ofText]);
    // What is the same on every page goes on on none, and a box with nothing in it has no text.
    expect(has(of({ ...element, same: true }))).toEqual(['onFacing', 'same', 'heading', 'anew']);
    expect(has(of({ carries: 'nothing' }))).toEqual(['onFacing']);
    // The line of one that goes on says what the language has for it, until other words are written.
    const on = of(element, { alone: true });
    on.told = told({ ...usual(['box']), continuedOn: true });
    const says = dial(on, 'continuedOnSays');
    expect(says.value).toBe('Continued on page {next}');
    expect(dials(on).some((one) => one.id === 'continuedFromSays')).toBe(false);
    const [words] = says.spread!('More on {next}, in {title}');
    expect(words).toEqual([
      { kind: 'text', text: 'More on ', marks: {} },
      expect.objectContaining({ kind: 'field', says: 'next' }),
      { kind: 'text', text: ', in ', marks: {} },
      expect.objectContaining({ kind: 'field', says: 'title' }),
    ]);
    expect(says.spread!('Continued on page {next}')).toEqual([undefined]);
    // All of it taken out, it is a line with nothing in it.
    expect(says.spread!('')).toEqual([[{ kind: 'text', text: '', marks: {} }]]);
    on.told = told({ ...usual(['box']), continuedOn: true, continuedOnSays: words });
    expect(dial(on, 'continuedOnSays').value).toBe('More on {next}, in {title}');
    // One that its page alone has comes on no next one.
    expect(has(of(element, { alone: true }))).toEqual(ofText.slice(1));

    // It is said of all its pages, whatever place is shown: never of one, nor within an element.
    const all = of(element);
    const [here, within] = places(all);
    expect([here.name, within.name]).toEqual(['This page', 'All boxes of “Untitled”']);
    for (const place of [here, within])
      expect(saidAt(all, 'same', 'same', place)).toEqual(['All pages', { [`${path}/same`]: true }]);
    expect(dial(all, 'same').value).toBe('on');
    // Of one that was drawn on its page it is said there with all else.
    expect(saidAt(of(element, { alone: true }), 'heading', true, here)[1]).toEqual({
      heading: true,
    });

    // On which of two facing pages it is, is of all its pages too, but in an element that was chosen.
    const facing = dial(all, 'onFacing');
    expect([facing.value, facing.off]).toEqual(['mirrored', undefined]);
    const left = { [`${path}/onFacing`]: 'left' };
    expect(saidAt(all, 'onFacing', 'left', here)).toEqual(['All pages', left]);
    const inPart = { at: 'within', element: 'e1', name: 'In “Part One”' } as Place;
    expect(saidAt(all, 'onFacing', 'left', inPart)).toEqual(['In “Part One”', left]);
    // At the same place on both it has no inner side. Where no page faces another that is so, and nothing else.
    const names = (taken: Taken) =>
      dials(taken).flatMap(({ id, name }) => (/^from(Inner|Outer)$/.test(id) ? [name] : []));
    expect(names(all)).toEqual(['From the inner side', 'From the outer side']);
    const same = { ...all, told: told({ ...usual(['box']), onFacing: 'same' }) };
    expect(names(same)).toEqual(['From the left', 'From the right']);
    const alone = groupsOf(all, { ...about, single: true }).flatMap((group) => group.dials);
    expect(alone.find((one) => one.id === 'onFacing')).toMatchObject({ value: 'same', off: true });
  });

  it('of the document says the spine of the book, from what it comes to', () => {
    const look = {
      ...whole.look,
      ...usual(['spine', 'spine']),
      'spine/comes': 34.016,
      'spine/leaf': 0.2835,
    };
    const of = { way: { over: 'document', page: 1 }, told: { ...whole, look }, whole } as Taken;
    const spine = groupsOf(of, about).find((group) => group.id === 'spine')!;
    expect(spine.told).toBe('12 mm');
    expect(spine.dials.map((one) => [one.id, one.value, one.from])).toEqual([
      ['spinePages', 0, undefined],
      ['spinePaper', 80, undefined],
      ['spineThickness', null, 0.2835],
      ['spineWidth', null, 34.016],
    ]);
  });

  it('of the document says what captions begin with, read in its language, and of which kind of words that is', () => {
    giveKinds(p, PROJECT, ['foreign']);
    const look = {
      ...whole.look,
      'captions/figure': { text: '@figure {number-chapter||.}{count}', kind: 'caption-number' },
      'captions/table': { text: '@table {count-i}. ', kind: '' },
      'captions/equation': { text: '({count})', kind: '' },
    };
    const paths = Object.fromEntries(Object.keys(look).map((name) => [name, name]));
    const all = { ...whole, look, paths };
    const of = { way: { over: 'document', page: 1 }, told: all, whole } as Taken;
    const captions = groupsOf(of, about).find((group) => group.id === 'captions')!;
    expect(captions.told).toBe('Figure 1.1, Table i.');
    const [figure] = captions.dials;
    const now = { text: 'Figure {number-chapter||.}{count}', kind: 'caption-number' };
    expect(figure.value).toEqual(now);
    expect(figure.choices!.slice(0, 2).map((one) => one.label)).toEqual([
      'Plain words',
      'Foreign words',
    ]);
    // The word stays that of whatever language the document is in, until something else is written.
    const path = 'captions/figure';
    expect(saidAt(of, 'captionFigure', { ...now, kind: '' })[1]).toEqual({
      [path]: { text: '@figure {number-chapter||.}{count}', kind: '' },
    });
    // How its number is written is no word.
    const roman = 'Figure {number-chapter||.}{count-I}';
    expect(saidAt(of, 'captionFigure', { ...now, text: roman })[1]).toEqual({
      [path]: { text: '@figure {number-chapter||.}{count-I}', kind: 'caption-number' },
    });
    expect(saidAt(of, 'captionFigure', { ...now, text: 'Plate {count}' })[1]).toEqual({
      [path]: { text: 'Plate {count}', kind: 'caption-number' },
    });
  });

  it('of what is as the rest begins less and more from that', () => {
    const look = { before: 6, after: 8, between: null, inset: 10, insetTop: null, insetEnd: null };
    const of = taken(textOf(), told(look));
    expect(['between', 'insetTop', 'insetEnd'].map((id) => dial(of, id).from)).toEqual([8, 10, 10]);
  });

  it('holds of the pages made as this one, or of all, where those are not the same', () => {
    const paths = { ground: 'pages/text/ground', top: 'pages/opening/top' };
    const look = { ...usual(['page']) };
    const of = taken({}, { look, paths }, page({ design: 'opening' }));
    const [, , , like, all] = places(of);
    expect([like.name, all.name]).toEqual(['Every page of “Opening”', 'All pages']);
    expect(saidAt(of, 'ground', '#ffeeee', like)[1]).toEqual({ 'pages/opening/ground': '#ffeeee' });
    expect(saidAt(of, 'ground', '#ffeeee', all)[1]).toEqual({ 'pages/text/ground': '#ffeeee' });
    // What these pages say themselves does not follow what is said of all.
    expect(saidAt(of, 'top', 80, all)).toEqual([
      'Every page of “Opening”',
      { 'pages/opening/top': 80 },
    ]);
  });

  it('of an element says which pages it has, of it alone and of all like it', () => {
    const look = { ...usual(['text']), ...usual(['uses', 'uses']), 'uses/page': 'opening' };
    const paths = Object.fromEntries(
      ['page', 'then', 'begins', 'count', 'numbers'].map((n) => [`uses/${n}`, `uses/chapter/${n}`]),
    );
    const of = taken(
      { over: 'element', element: tides },
      { look, path: 'styles/heading-1', paths },
    );
    const all = places(of);
    expect(saidAt(of, 'usesPage', 'Mine', all[0])).toEqual([
      'Only here',
      { [`uses/#${tides}/page`]: 'Mine' },
    ]);
    expect(saidAt(of, 'usesPage', 'Mine', all.at(-1))[1]).toEqual({ 'uses/chapter/page': 'Mine' });
    expect(dial(of, 'usesPage').choices!.map((one) => one.label)).toEqual([
      'Text',
      'Opening',
      'Mine',
    ]);
  });

  it('of a name says where its element begins, of that alone or of its level, and not of how names look', () => {
    const name = thing({ place: { element: tides, steps: ['name'] }, style: 'heading-1' });
    const at = (own: string) =>
      taken(
        textOf(name),
        told(
          { begins: 'text', 'uses/page': own, 'uses/begins': 'text' },
          { path: 'styles/heading-1', paths: { 'uses/begins': 'uses/level-1/begins' } },
        ),
        page({ boxes: [box([name])] }),
      );
    const [here, , all] = places(at(''));
    expect(saidAt(at(''), 'usesBegins', 'right', here)).toEqual([
      'Only here',
      { [`uses/#${tides}/begins`]: 'right' },
    ]);
    expect(saidAt(at(''), 'usesBegins', 'right', all)[1]).toEqual({
      'uses/level-1/begins': 'right',
    });
    const offered = (own: string) => dial(at(own), 'usesBegins').choices!.map((one) => one.value);
    expect(offered('')).toEqual(['text', 'column', 'page', 'right', 'left']);
    expect(offered('opening')).toEqual(['text', 'page', 'right', 'left']);
  });

  it('of an entry of a contents says what it lists, in which order and of which, and for that contents alone', () => {
    const q = new Project(null);
    q.begin('Songs');
    q.holdType(PROJECT, {
      type: cleanType({ id: 'songs', name: 'Songs' })!,
      design: {
        levels: ['part', 'chapter'],
        others: ['preface'],
        parts: {
          part: { called: 'Book' },
          chapter: { called: 'Song' },
          preface: { like: 'chapter' },
        },
      } as never,
    });
    const register = q.addChild(PROJECT, { title: 'First lines', body: '' })!;
    q.addChild(PROJECT, { title: 'The wave', body: 'The sea strikes the rock.' });
    const at: About = { project: q, at: PROJECT, pages: [size], single: false, called: {} };
    const entry = thing({
      place: { element: register, steps: [{ made: 0 }] },
      style: 'contents-1',
    });
    const names = ['has', 'lists', 'order', 'of', 'authors', 'between'].map((n) => `contents/${n}`);
    const said = {
      'contents/has': { chapter: false },
      'contents/lists': 'names',
      'contents/order': 'document',
      'contents/of': '',
      'contents/authors': 'nowhere',
      'contents/between': ', ',
    };
    const takenOf = (look: Record<string, unknown>) =>
      taken(
        textOf(entry),
        told(look, {
          path: 'styles/contents-1',
          paths: Object.fromEntries(names.map((n) => [n, n])),
        }),
        page({ boxes: [box([entry])], within: [register, PROJECT], from: undefined }),
      );
    const of = takenOf(said);
    const dialsOf = (look: Record<string, unknown>) =>
      groupsOf(takenOf(look), at).flatMap((group) => group.dials);
    const dials = dialsOf(said);
    const one = (id: string) => dials.find((dial) => dial.id === id)!;
    expect(one('contentsLists').choices!.map((choice) => choice.label)).toEqual([
      'Names',
      'First words',
      'Names, else first words',
    ]);
    expect(one('contentsOrder').choices!.map((choice) => choice.label)).toEqual([
      'As in the document',
      'Alphabetical',
    ]);
    // Of which: the levels and the other parts of the document, by their ids; or all.
    expect(one('contentsOf').choices!.map((choice) => choice.value)).toEqual([
      'part',
      'chapter',
      'preface',
    ]);
    expect(one('contentsOf').none).toBe('All');
    // What stands between the authors and the name is asked only where both are on one line.
    expect(one('contentsAuthors').choices!.map((choice) => choice.label)).toEqual([
      'Before the name',
      'After the name',
      'Under the name',
      'Nowhere',
    ]);
    const between = (authors: string) =>
      dialsOf({ ...said, 'contents/authors': authors }).some(({ id }) => id === 'contentsBetween');
    expect(['before', 'after', 'under', 'nowhere'].map(between)).toEqual([
      true,
      true,
      false,
      false,
    ]);
    // A switch for each, by what it is called: an other part has what the level it is like has.
    const has = dials.filter((dial) => dial.id.startsWith('contentsHas/'));
    expect(has.map((dial) => [dial.name, dial.value])).toEqual([
      ['Book', true],
      ['Song', false],
      ['Preface', false],
    ]);
    // What is made has no place of its own: it is said in the contents, for that alone, or everywhere.
    const all = placesOf(of, at);
    expect(all.map((place) => place.name)).toEqual([
      'In “First lines”',
      'Every Entry in the contents, level 1',
    ]);
    expect(fixed(one('contentsOrder'), all[0], 'alphabet').said).toEqual({
      'contents/order': 'alphabet',
    });
    expect(fixed(one('contentsOf'), all[0], 'chapter').said).toEqual({ 'contents/of': 'chapter' });
    expect(fixed(one('contentsHas/part'), all[0], false).said).toEqual({
      'contents/has/part': false,
    });
  });

  it('of letters is all there for those in a cell too, at the cell, its row and its column', () => {
    const letters = (kind: Kind) => GROUPS[kind].find(([id]) => id === 'letters')!.slice(1);
    expect(letters('cell')).toEqual(['font', 'size', ...letters('paragraph')]);
    // How wide they are is said by another name than how wide the column is.
    expect(letters('cell')).toContain('width');
    expect(namesOf(SETTINGS.columnWidth)).toEqual(['columnWidth']);
    for (const id of letters('cell')) expect([id, SETTINGS[id].at]).toEqual([id, undefined]);
  });

  it('of a cell holds for that, for its row or for its column, and how wide it is for the last alone', () => {
    const things = tableAt(60).map((one) => ({ ...one, place: { ...one.place, element: tides } }));
    const table = { kind: 'table' as const, place: things[0].place, style: 'table' };
    const look = { ...usual(['text'], ['cell']), columnWidth: 100, height: 24 };
    const of = taken(
      { box: { name: 'text', nth: 0 }, table, cell: [1, 2] },
      { look },
      page({ boxes: [box(things)] }),
    );
    expect(places(of).map((place) => place.name)).toEqual(['Only here', 'The row', 'The column']);
    const [cell, row, column] = places(of);
    expect(saidAt(of, 'ground', '#eee', cell)[1]).toEqual({ 'cell-2-3:ground': '#eee' });
    expect(saidAt(of, 'ground', '#eee', row)[1]).toEqual({ 'row-2:ground': '#eee' });
    expect(saidAt(of, 'columnWidth', 60, cell)).toEqual([
      'The column',
      { 'column-3:columnWidth': 60 },
    ]);
    expect(saidAt(of, 'rowHeight', 60, column)).toEqual(['The row', { 'row-2:height': 60 }]);
    expect(saidAt(of, 'width', 0.8, row)).toEqual(['The row', { 'row-2:width': 0.8 }]);
  });
});

describe('finding a setting', () => {
  const names = (kind: Kind, written: string) =>
    found(kind, written).map(({ setting }) => settingName(setting, kind));

  it('is by the beginnings of its words, in its own name or that of its group', () => {
    expect(names('paragraph', 'line sp')).toEqual(['Line spacing']);
    expect(names('paragraph', 'drop')).toContain('Lines high');
    expect(names('page', 'margin')).toEqual([
      'Margin at a fold',
      'Inner margin',
      'Outer margin',
      'Top margin',
      'Bottom margin',
    ]);
    expect(names('paragraph', 'nothing of the kind')).toEqual([]);
    expect(names('paragraph', ' ')).toEqual([]);
  });

  it('is by what the trade calls it too', () => {
    expect(names('paragraph', 'widow')).toEqual([
      'Shortest last line',
      'Least lines at the top of a page',
      'Least lines at the foot of a page',
      'Least lines on a last page',
    ]);
    expect(names('paragraph', 'leading')).toEqual(['Line spacing']);
    expect(names('page', 'bleed')).toEqual(['Bleed']);
    for (const kind of ['page', 'document'] as const)
      expect(names(kind, 'format')[0]).toBe('Page size');
    expect(names('word', 'nonbreaking')).toEqual(['Not parted', 'Not parted from the next']);
    expect(names('note', 'footnote rule').length).toBeGreaterThan(0);
  });

  it('gives each once, and not what another thing has', () => {
    const all = found('paragraph', 'align');
    expect(all).toHaveLength(new Set(all.map((one) => one.setting)).size);
    expect(found('paragraph', 'caption')).toEqual([]);
  });
});

describe('the number of a caption', () => {
  it('is a field among its words, so that no sign or number is said of one, nor of every one', () => {
    const own = p.createPassageKind({ name: 'Small', family: 'paragraph', basedOn: 'caption' })!;
    const signs = (of: Taken) => !!dial(of, 'number') || !!dial(of, 'signRoom');
    // Also where a sign was said of them.
    const said = { sign: '1.' };
    for (const id of ['caption', 'table-caption', own]) {
      const way: Partial<Way> = { over: 'kind', kind: { id, family: 'paragraph' } };
      expect([id, signs(taken(way, told(said, { path: `styles/${id}` })))]).toEqual([id, false]);
      const one = thing({ style: id });
      expect(signs(taken(textOf(one), told(said), page({ boxes: [box([one])] })))).toBe(false);
    }
    const quote: Partial<Way> = { over: 'kind', kind: { id: 'quote', family: 'paragraph' } };
    expect(signs(taken(quote, told(said, { path: 'styles/quote' })))).toBe(true);
  });
});

describe('what stands about the words of a kind', () => {
  it('is said of every kind, of paragraphs and of words, and of no words besides', () => {
    p.sayDesign(PROJECT, { 'kinds/title/name': 'Title', 'kinds/title/wordsMenu': true });
    const say = { signBefore: '(', signAfter: ')' };
    const of = (id: string, family: 'paragraph' | 'words') =>
      taken({ over: 'kind', kind: { id, family } }, told(say, { path: `styles/${id}` }));
    for (const one of [of('quote', 'paragraph'), of('caption', 'paragraph'), of('title', 'words')])
      expect([dial(one, 'signBefore').value, dial(one, 'signAfter').value]).toEqual(['(', ')']);
    const signs = groupsOf(of('quote', 'paragraph'), about).find(({ id }) => id === 'signs');
    expect(signs?.told).toBe('(…)');
    // Of the look that some words have by a mark there is nothing that stands about them.
    expect(dial(of('strong', 'words'), 'signBefore')).toBeUndefined();
    const said = saidAt(of('title', 'words'), 'signAfter', ' –');
    expect(said).toEqual(['Every Title', { 'styles/title/signAfter': ' –' }]);
  });
});
