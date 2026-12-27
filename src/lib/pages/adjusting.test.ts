import { describe, expect, it } from 'vitest';
import type { LookTold, MapBox, MapLine, MapThing, PageMap, TextPlace } from '$lib/api/pages';
import { writeBody } from '$lib/project/model/blocks';
import type { Adjusted } from '$lib/project/model/changing/designs';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import {
  asked,
  canLess,
  firstPlace,
  fixed,
  isFixed,
  isWider,
  keyOf,
  lengthRead,
  madeOf,
  namesAt,
  placeFor,
  placesOf,
  PT_PER,
  rounded,
  shortOf,
  targetOf,
  type Dial,
  type Place,
  type Saying,
  type Taken,
  type Target,
} from './adjusting';
import { groupsOf } from './everything/groups';
import { tableAt } from './fixtures';
import { everyTold, factsOf, nameOf, type About } from './told';
import { thereOn, type Way } from './ways';

// ---- a page, and what is known of it ----

const p = new Project(null);
p.begin('The sea');
const part = p.addChild(PROJECT, { title: 'Part One', body: '' })!;
const tides = p.addChild(part, { title: 'The tides', body: 'Twice a day the sea rises.' })!;

const line: MapLine = {
  x: 50,
  y: 60,
  base: 70,
  width: 290,
  height: 12,
  room: 300,
  spaces: -0.8,
  // A sign that stands before the first words is of no letter.
  words: [
    [30, 10, 0, 0],
    [50, 40, 12, 17],
    [100, 40, 18, 23],
  ],
};
const thing = (more: Partial<MapThing> = {}): MapThing => ({
  kind: 'text',
  place: { element: tides, steps: [{ block: 0 }] },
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
const paths = (design: string) =>
  Object.fromEntries(
    ['inner', 'outer', 'top', 'foot', 'width', 'height'].map((s) => [s, `pages/${design}/${s}`]),
  ) as PageMap['paths'];
const page = (more: Partial<PageMap> = {}): PageMap => ({
  number: 1,
  stamp: 1,
  left: false,
  margins: { inner: 50, outer: 50, top: 60, foot: 90 },
  paths: paths('text'),
  within: [tides, part, PROJECT],
  from: { element: tides, steps: [{ block: 0 }], at: 12 },
  boxes: [box([thing()])],
  ...more,
});
const size = { stamp: 1, width: 400, height: 600, label: '1' };
const told: LookTold = {
  look: {
    font: 'Alpha',
    size: 10.5,
    lineSpacing: 14,
    align: 'justified',
    spaceMin: 0.75,
    spaceBest: 1,
    spaceMax: 1.45,
  },
  path: 'styles/text',
};
const about = (at = PROJECT): About => ({
  project: p,
  at,
  pages: [size],
  single: false,
  called: {},
});

const onPage = (way: Partial<Way>, map = page(), look: LookTold | null = told): Taken => {
  const whole: Way = { page: 1, ...way };
  return { way: whole, page: size, map, there: thereOn(whole, map, size)[0], told: look };
};
const textOf = (more: Partial<MapThing> = {}) => {
  const { kind, place, style } = thing(more);
  return { box: { name: 'text', nth: 0 }, thing: { kind, place, style } };
};
const inLine = { ...textOf(), line: { from: 12, to: 23, nth: 0 } };
const names = (taken: Taken, at = PROJECT) => placesOf(taken, about(at)).map((x) => x.name);
/** All that can be said of something, each once, as the panel beside the pages has it. */
const dials = (taken: Taken): Dial[] => {
  const all = groupsOf(taken, about()).flatMap((group) => group.dials);
  return all.filter((dial, i) => all.findIndex((other) => other.id === dial.id) === i);
};
const dialOf = (taken: Taken, id: string) => dials(taken).find((dial) => dial.id === id);

describe('a length that is written', () => {
  it('is read with its unit or that which is usual there, with a comma or a point', () => {
    expect(lengthRead('10.5', 'pt')).toBe(10.5);
    expect(lengthRead(' 10,5 pt ', 'mm')).toBe(10.5);
    expect(lengthRead('25.4', 'mm')).toBe(72);
    expect(lengthRead('2,54 cm', 'pt')).toBe(72);
    expect(lengthRead('1in', 'mm')).toBe(72);
    expect(lengthRead('.5 pt', 'mm')).toBe(0.5);
  });
  it('is refused where it is none', () => {
    for (const no of ['', 'wide', '-3', '1.2.3', '12 parsecs', '1 234', 'mm'])
      expect(lengthRead(no, 'mm')).toBeNull();
  });
});

describe('what can be adjusted', () => {
  it('of a text is each by its path in the design, or nearer, by the box that it stands in', () => {
    const [size, spacing] = ['size', 'lineSpacing'].map((id) => dialOf(onPage(textOf()), id)!);
    expect([size.value, size.paths]).toEqual([10.5, ['styles/text/size']]);
    expect([spacing.value, spacing.paths]).toEqual([14, ['styles/text/lineSpacing']]);
    const nearer = { ...told, paths: { size: 'pages/text/boxes/side/style/size' } };
    const boxed = dialOf(onPage(textOf(), page(), nearer), 'size')!;
    expect(boxed.paths).toEqual(['pages/text/boxes/side/style/size']);
    // Within an element it is said of the style of the text, which holds over what the box says.
    const at = (at: Place['at']) => namesAt(boxed, { at, element: tides, name: '' });
    expect(at('within')).toEqual(['styles/text/size']);
    expect(at('everywhere')).toEqual(['pages/text/boxes/side/style/size']);
    const by = { ...told, paths: { size: 'styles/text-after-quote/size' } };
    const after = dialOf(onPage(textOf(), page(), by), 'size')!;
    expect(namesAt(after, { at: 'within', element: tides, name: '' })).toEqual(after.paths);
  });

  it('of an image is how wide it stands, where nobody has said how wide it is to be', () => {
    const picture = thing({ kind: 'picture', style: 'figure', width: 144, lines: undefined });
    const figure: LookTold = {
      ...told,
      path: 'styles/figure',
      look: { ...told.look, width: null } as unknown as LookTold['look'],
    };
    const of = (more: Partial<MapBox> = {}) =>
      onPage({ ...textOf(picture) }, page({ boxes: [box([picture], more)] }), figure);
    expect(dialOf(of(), 'hungWidth')).toMatchObject({
      value: 144,
      unit: 'mm',
      paths: ['styles/figure/width'],
    });
    expect(names(of())).toHaveLength(4);
    // One in a box of its own is as large as that.
    expect(dialOf(of({ carries: 'figure' }), 'hungWidth')).toBeUndefined();
  });

  it('of a line its spaces, and of a space its width', () => {
    const spaces = dialOf(onPage(inLine), 'spaces')!;
    expect([spaces.name, spaces.value, spaces.less, spaces.more]).toEqual([
      'Spaces',
      -0.8,
      'Tighter',
      'Looser',
    ]);
    expect(spaces.paths).toEqual([
      'styles/text/spaceMin',
      'styles/text/spaceBest',
      'styles/text/spaceMax',
    ]);
    const space = dialOf(onPage({ ...inLine, space: { from: 17, to: 18, nth: 0 } }), 'space')!;
    expect([space.name, space.value, space.unit, space.paths]).toEqual(['Space', 10, 'pt', null]);
  });

  it('of a text that was made smaller to have room is as it is said, and how small it is is told', () => {
    const small = page({ boxes: [box([thing({ scale: 0.625 })])] });
    expect(dialOf(onPage(textOf(), small), 'size')!.value).toBe(10.5);
    const way = onPage({ ...inLine, space: { from: 17, to: 18, nth: 0 } }, small);
    expect(dialOf(way, 'space')!.value).toBe(16);
    const shrunk = (taken: Taken) =>
      factsOf(taken.way, about(), taken.there, told.look).find((one) => one.id === 'shrunk')?.value;
    expect([shrunk(onPage(textOf(), small)), shrunk(onPage(textOf()))]).toEqual([
      '63 %',
      undefined,
    ]);
    expect(shrunk(onPage({ box: { name: 'text', nth: 0 } }, small))).toBe('63 %');
  });

  it('of the box of the running text is how large it is, as of any other', () => {
    const look = { ...told, look: { width: 300, height: 450, shrink: 1 } } as unknown as LookTold;
    const way = { box: { name: 'text', nth: 0 } };
    const of = dials(onPage(way, page({ boxes: [box([thing()])] }), look)).map((d) => d.id);
    expect(of).toEqual(['boxWidth', 'boxHeight', 'shrink']);
  });

  it('is nothing of what nothing can be said of', () => {
    const bare = page({ paths: undefined, from: undefined });
    expect(names(onPage({}, bare))).toEqual([]);
    expect(dials(onPage({}, bare))).toEqual([]);
  });

  it('of a heading, and of an element taken by the path, how it is numbered', () => {
    const look = (numbered: boolean, sign: string, division?: string): LookTold => ({
      ...told,
      path: 'styles/heading-act',
      look: { ...told.look, numbered, sign },
      ...(division ? { division } : {}),
    });
    const heading = textOf({ place: { element: tides, steps: ['name'] }, style: 'heading-act' });
    const number = (way: Partial<Way>, of: LookTold) =>
      dials(onPage(way, page(), of)).find((d) => d.id === 'number');
    const act = number(heading, look(true, 'Act I.', 'act'))!;
    expect([act.name, act.value]).toEqual(['Number', 'Act I.']);
    expect(act.options).toEqual(['Act I.', '1', '1.', '1.1', 'I', 'A', 'Act 1', 'Act I']);
    // One that has none has that which its type would have had among the first.
    expect(number(heading, look(false, '1.1'))).toMatchObject({
      value: '',
      options: ['1.1', '1', '1.', 'I', 'A'],
    });
    expect(number(textOf(), told)).toBeUndefined();
    const element = onPage({ over: 'element', element: tides }, page(), look(true, '1'));
    expect(dialOf(element, 'number')?.value).toBe('1');
    expect(names(element)).toEqual(['Only here', 'In “Part One”', 'Every Act heading']);
    expect(targetOf(element)).toEqual({
      on: 'paragraph',
      element: tides,
      from: { steps: ['name'], at: 0 },
    });
    // Chosen, it is said with its form; without one, only that there is none.
    const [here, , all] = placesOf(element, about());
    expect(fixed(act, here, 'I').said).toEqual({ numbered: true, sign: 'I' });
    expect(fixed(act, here, '').said).toEqual({ numbered: false });
    expect(fixed(act, all, 'A').said).toEqual({
      'styles/heading-act/numbered': true,
      'styles/heading-act/sign': 'A',
    });
  });
});

describe('of a table', () => {
  const place: TextPlace = { element: tides, steps: [{ block: 2 }] };
  const things = tableAt(60).map((one) => ({ ...one, place: { ...one.place, element: tides } }));
  const map = page({ boxes: [box(things)] });
  const table = { box: { name: 'text', nth: 0 }, table: { kind: 'table', place, style: 'table' } };
  const wide = {
    ...told.look,
    width: null,
    columnWidth: null,
    fits: false,
  } as unknown as LookTold['look'];
  const look: LookTold = { ...told, path: 'styles/table', look: wide };
  const whole = onPage(table as Partial<Way>, map, look);
  const cell = (row: number, n: number) =>
    onPage({ ...table, cell: [row, n] } as Partial<Way>, map, look);

  it('is adjusted how wide it is, and whether it is made smaller to fit, where anything can hold', () => {
    const width = dialOf(whole, 'hungWidth')!;
    expect([width.name, width.value, width.paths]).toEqual(['Width', 300, ['styles/table/width']]);
    expect(dialOf(whole, 'fits')).toMatchObject({ of: 'switch', paths: ['styles/table/fits'] });
    expect(names(whole)).toEqual(['Only here', 'In “The tides”', 'In “Part One”', 'All tables']);
    const places = placesOf(whole, about());
    expect(firstPlace(whole, places, () => false)?.name).toBe('Only here');
    const target = { on: 'table', element: tides, from: { steps: place.steps, at: 0 } };
    expect(targetOf(whole)).toEqual(target);
    expect(nameOf(whole.way, about(), whole.there)).toBe('Table');
  });

  it('is adjusted at a cell how wide its column is, which is said of the table and only here', () => {
    const width = dialOf(cell(1, 2), 'columnWidth')!;
    expect([width.name, width.value, width.here]).toEqual(['Column width', 100, ['columnWidth']]);
    // What can be said of one is said of it, of its row or of its column; how wide it is of the last alone.
    const all = placesOf(cell(1, 2), about());
    expect(all.map((place) => place.name)).toEqual(['Only here', 'The row', 'The column']);
    const at = placeFor(width, all, all[0])!;
    expect([at.name, namesAt(width, at)]).toEqual(['The column', ['column-3:columnWidth']]);
    expect(targetOf(cell(1, 2))).toEqual(targetOf(whole));
    expect(nameOf(cell(1, 2).way, about())).toBe('Cell');
    // The second cell of the last row stands in the third column, since the first goes over two.
    expect(placesOf(cell(2, 1), about()).at(-1)?.of).toBe('column-3');
    const over = cell(2, 0);
    expect(placesOf(over, about()).map((place) => place.name)).toEqual(['Only here', 'The row']);
    expect(factsOf(over.way, about(), over.there)).toMatchObject([{ id: 'width' }]);
  });

  it('is made higher, lower and wider from what it comes to, a row, an image and a table', () => {
    const tall = { ...look, look: { ...look.look, height: null } } as LookTold;
    const first = things.find((one) => one.cells)!.cells!.find(({ at }) => at[0] === 1)!;
    const row = dialOf(
      onPage({ ...table, cell: first.at } as Partial<Way>, map, tall),
      'rowHeight',
    )!;
    expect([row.value, row.from]).toEqual([null, first.height]);
    const said = asked(row, { at: 'here', element: tides, of: 'row-2', name: '' }, { said: {} }, 1);
    expect(said.said).toEqual({ 'row-2:height': rounded(first.height + PT_PER.mm) });
    // How much of its column a table takes that is as wide as it needs.
    const narrow = things.map((one) => (one.cells ? { ...one, width: 105 } : one));
    const needs = { ...look, look: { ...look.look, wide: null } } as LookTold;
    const some = onPage(table as Partial<Way>, page({ boxes: [box(narrow)] }), needs);
    expect([dialOf(some, 'wide')!.value, dialOf(some, 'wide')!.from]).toEqual([null, 0.35]);
    const picture = thing({ kind: 'picture', style: 'figure', height: 90 });
    const way = { box: table.box, thing: picture } as Partial<Way>;
    const image = onPage(way, page({ boxes: [box([picture])] }), tall);
    expect([dialOf(image, 'hungHeight')!.value, dialOf(image, 'hungHeight')!.from]).toEqual([
      null,
      90,
    ]);
  });

  it('has the look of a paragraph in a cell adjusted as that of any', () => {
    const { kind, place, style } = things[4];
    const text = onPage({ ...table, cell: [1, 0], thing: { kind, place, style } } as Way, map);
    expect(dials(text).map((d) => d.id)).toContain('lineSpacing');
    expect(names(text)).toHaveLength(4);
    expect(targetOf(text)).toMatchObject({
      on: 'paragraph',
      from: { steps: [{ block: 2 }, { cell: [1, 0] }, { block: 0 }] },
    });
  });
});

describe('where it can hold', () => {
  it('is here, in each element it stands in, the nearest first, and everywhere', () => {
    const taken = onPage(textOf());
    expect(names(taken)).toEqual([
      'Only here',
      'In “The tides”',
      'In “Part One”',
      'Every Text paragraph',
    ]);
    expect(names(taken, part)).toEqual(['Only here', 'In “The tides”', 'Every Text paragraph']);
    // One element alone, as a poster is.
    expect(names(taken, tides)).toEqual(['Only here', 'Every Text paragraph']);
    expect(placesOf(taken, about(part)).at(-1)).toMatchObject({ at: 'everywhere', element: part });
  });

  it('is all that stand after such as it stands after, where that is of another kind', () => {
    const taken = onPage(textOf(), page(), { ...told, after: 'styles/text-after-quote' });
    expect(names(taken).slice(-2)).toEqual(['After Quotation', 'Every Text paragraph']);
    const place = placesOf(taken, about()).find(({ at }) => at === 'after')!;
    const size = dialOf(taken, 'size')!;
    expect(namesAt(size, place)).toEqual(['styles/text-after-quote/size']);
    // A list is one kind to what stands after it, and a level is told by its name.
    const last = (after: string) => names(onPage(textOf(), page(), { ...told, after })).at(-2);
    expect(last('styles/text-after-list')).toBe('After List');
    expect(last('styles/text-after-heading-1')).toBe('After a heading');
    expect(last('styles/text-after-heading-chapter')).toMatch(/^After .*chapter heading$/i);
  });

  it('of a heading begins with what is over its element', () => {
    const place: TextPlace = { element: tides, steps: ['name'] };
    const heading = thing({ place, style: 'heading-1' });
    const taken = onPage(textOf(heading), page({ boxes: [box([heading])] }));
    expect(names(taken)).toEqual(['Only here', 'In “Part One”', 'Every Text paragraph']);
  });

  it('of a space is here alone, and of a word that looks as its text', () => {
    expect(names(onPage({ ...inLine, space: { from: 17, to: 18, nth: 0 } }))).toEqual([
      'Only here',
    ]);
    const word = { ...inLine, word: { from: 12, to: 17 } };
    expect(names(onPage(word, page(), { look: told.look }))).toEqual(['Only here']);
    expect(names(onPage(word, page(), { ...told, path: 'styles/emphasis' }))).toHaveLength(4);
  });

  it('of a page and its boxes is among the elements whose pages these are', () => {
    expect(names(onPage({}))).toEqual([
      'This page',
      'In “The tides”',
      'In “Part One”',
      'All pages',
    ]);
    // A margin is said in what the text of the page begins in, which need not begin a page, and all else is not.
    const begins = page({ within: [part], beginsIn: [tides, part, PROJECT] });
    const look = {
      look: { top: 60, width: 400 },
      paths: { top: 'pages/text/top', width: 'pages/text/width' },
    } as unknown as LookTold;
    const taken = onPage({}, begins, look);
    const places = placesOf(taken, about());
    expect(places.map(({ name }) => name)).toEqual([
      'This page',
      'In “The tides”',
      'In “Part One”',
      'All pages',
    ]);
    const at = (id: string) =>
      places.filter((place) => namesAt(dialOf(taken, id)!, place).length).map(({ name }) => name);
    expect(at('top')).toEqual(places.map(({ name }) => name));
    expect(at('pageWidth')).toEqual(['This page', 'In “Part One”', 'All pages']);
    const opening = page({ paths: paths('opening'), within: undefined });
    expect(names(onPage({}, opening))).toEqual(['This page', 'Every page of “Opening”']);
    // Many of one name stand beside their lines, and none of them alone.
    const beside = box([], {
      name: 'side',
      carries: 'notes',
      byLine: true,
      path: 'pages/text/boxes/side',
    });
    expect(names(onPage({ box: { name: 'side', nth: 0 } }, page({ boxes: [beside] })))[0]).toBe(
      'In “The tides”',
    );
    expect(names(onPage({}, page({ from: undefined, within: [] })))).toEqual(['All pages']);
  });

  it('of a page laid by hand is in its own design, and of every page like it in that which its own is made on', () => {
    const laid = page({ design: 'page-x', own: true, within: [], paths: paths('text') });
    const taken: Taken = {
      ...onPage({}, laid),
      page: { ...size, laid: { design: 'page-x', own: true, based: 'two-texts' } },
    };
    const places = placesOf(taken, about());
    expect(places.map((x) => [x.name, x.at, x.of])).toEqual([
      ['This page', 'everywhere', 'page-x'],
      ['Every page of “Two texts”', 'everywhere', 'two-texts'],
      ['All pages', 'everywhere', undefined],
    ]);
  });

  it('is in each element that it stands in, also one that is typeset by itself, and one without a name is called by its division', () => {
    const own = p.addChild(tides, { title: '', body: 'Alone' })!;
    const place: TextPlace = { element: own, steps: [{ block: 0 }] };
    const taken = onPage(textOf({ place }), page({ boxes: [box([thing({ place })])] }));
    const called = () =>
      placesOf(taken, { ...about(), called: { [own]: 'Scene 2' } }).map((x) => x.name);
    const all = [
      'Only here',
      'In “Scene 2”',
      'In “The tides”',
      'In “Part One”',
      'Every Text paragraph',
    ];
    expect(called()).toEqual(all);
    p.setDocument(own, { template: 'article' });
    expect(called()).toEqual(all);
    p.setDocument(own, { template: undefined });
  });

  it('is first this page for what is of one, else where something is said, here for one of many, or everywhere', () => {
    const first = (taken: Taken, said?: string) =>
      firstPlace(taken, placesOf(taken, about()), (x) => x.name === said)?.name;
    expect(first(onPage(textOf()))).toBe('Every Text paragraph');
    expect(first(onPage(textOf()), 'In “Part One”')).toBe('In “Part One”');
    expect(first(onPage(inLine))).toBe('Only here');
    expect(first(onPage(inLine), 'Every Text paragraph')).toBe('Every Text paragraph');
    expect(first(onPage({}))).toBe('This page');
    expect(first(onPage({}), 'All pages')).toBe('This page');
    // Where no other page is of its design yet, what is said is of all that come to be.
    const only = { ...onPage({}), only: true };
    expect(first(only)).toBe('All pages');
    expect(first(only, 'This page')).toBe('This page');
    // Of those that are made as it is, and not of all others: also of an empty one that repeats.
    const title = page({ design: 'title', from: undefined });
    expect(first({ ...only, map: page({ design: 'title' }) })).toBe('Every page of “Title”');
    expect(first({ ...onPage({}), map: title })).toBe('Every page of “Title”');
    // Those of a design that was made by hand and has no name are told by the page that is taken.
    expect(first({ ...onPage({}), map: page({ design: 'page-a', from: undefined }) })).toBe(
      'Every page like this',
    );
  });

  it('is wider where it has all that another has, and more; and of two that each have some of their own neither is', () => {
    const isIn = (one: string, over: string) => p.pathTo(one).includes(over);
    const at = (at: Place['at'], more: Partial<Place> = {}): Place => ({
      ...{ at, element: PROJECT, name: '' },
      ...more,
    });
    const chains = {
      'a paragraph': [
        at('here'),
        at('after', { of: 'styles/text-after-quote' }),
        at('within', { element: tides }),
        at('within', { element: part }),
        at('everywhere'),
      ],
      'a box': [
        at('here'),
        at('on', { of: 'opening' }),
        at('everywhere', { of: 'opening' }),
        at('everywhere'),
      ],
      'a page laid by hand': [
        at('everywhere', { of: 'page-a', alone: true }),
        at('on', { of: 'text' }),
        at('again'),
        at('everywhere'),
      ],
      'a page of an element': [
        at('here'),
        at('within', { element: tides }),
        at('everywhere', { of: 'opening' }),
      ],
      'a cell': [at('here', { of: 'cell-1-2' }), at('here', { of: 'row-1' })],
      'a box of a text in several': [at('here'), at('through', { element: tides })],
    };
    for (const [what, chain] of Object.entries(chains))
      chain.forEach((one, i) =>
        chain.forEach((other, j) =>
          expect(isWider(one, other, isIn), `${what}: ${i} than ${j}`).toBe(i > j),
        ),
      );
    const neither: [Place, Place][] = [
      [at('on', { of: 'text' }), at('within', { element: part })],
      [at('on', { of: 'text' }), at('everywhere', { of: 'opening' })],
      [at('through', { element: tides }), at('everywhere')],
      [at('here', { of: 'row-1' }), at('here', { of: 'column-2' })],
    ];
    for (const [one, other] of neither)
      expect([isWider(one, other, isIn), isWider(other, one, isIn)]).toEqual([false, false]);
  });

  it('is everywhere told by what is reached, in the words that the lists of kinds and of levels have', () => {
    const byline = p.createPassageKind({ name: 'Byline', family: 'paragraph', basedOn: '' })!;
    const all = {
      [`styles/${byline}`]: 'Every Byline',
      'styles/quote': 'Every Quotation',
      'styles/heading-chapter': 'Every Chapter heading',
      'styles/heading-chapter-sign': 'Every Chapter number',
      'styles/heading-2': 'Every heading of level 2',
      'styles/heading': 'Every heading',
      'styles/contents-chapter': 'Every Chapter entry in the contents',
      'styles/text-after-heading-chapter': 'After Chapter heading',
      'styles/note': 'Every Note',
      'styles/cell': 'Every Cell',
      'styles/title-page-title': 'Every Title',
      'styles/em': 'All words in Italic',
      'styles/foreign': 'All Foreign words',
      'styles/lead': 'All First words',
    };
    const told = (path: string) =>
      everyTold({ project: p, at: PROJECT }, path.slice('styles/'.length));
    expect(Object.fromEntries(Object.keys(all).map((path) => [path, told(path)]))).toEqual(all);
    p.deletePassageKind(byline);
  });

  it('is first the text itself where that stands in a box of its own, whatever is said of all others', () => {
    const pull = p.addChild(PROJECT, { title: 'Pull quote', body: 'The sea rises.' })!;
    const words = thing({ place: { element: pull, steps: [{ block: 0 }] } });
    const quote = box([words], { name: 'b1', carries: 'element', said: pull });
    const way = { ...textOf(words), box: { name: 'b1', nth: 0 } };
    const taken = onPage(way, page({ boxes: [box([thing()]), quote] }));
    const first = (said?: string) =>
      firstPlace(taken, placesOf(taken, about()), (x) => x.name === said)?.name;
    expect(names(taken)).toEqual(['Only here', 'In “Pull quote”', 'Every Text paragraph']);
    expect(first()).toBe('In “Pull quote”');
    expect(first('Every Text paragraph')).toBe('In “Pull quote”');
    expect(first('Only here')).toBe('Only here');
  });

  it('of a box is from this page on where pages before have it, and another box is there then', () => {
    const box = { box: { name: 'text', nth: 0 } };
    const at = (on?: Taken['on'], more: Partial<Taken> = {}) =>
      placesOf({ ...onPage(box), on, ...more }, about());
    const names = (places: Place[]) => places.map((place) => place.name);
    const usual = names(at());
    // On the first of them it is the same as on every one.
    const first = at({ begins: false, ends: false, first: true, of: 'text' });
    expect(names(first)).toEqual([usual[0], 'From here on', ...usual.slice(1)]);
    expect([first[1].of, first[1].begun]).toEqual(['text', true]);
    const later = at({ begins: false, ends: false, first: false, of: 'text' });
    expect(names(later)).toEqual([usual[0], 'From here on', ...usual.slice(1)]);
    expect([later[1].of, later[1].begun, keyOf(later[1])]).toEqual(['text', undefined, 'on']);
    // Until that box is on the pages nothing is said of it; and then it is said by where it is in the design.
    const paths = ['pages/text/boxes/text/top'];
    const dial = { id: 'fromTop', here: ['top'], paths } as unknown as Dial;
    expect([namesAt(dial, later[1]), placeFor(dial, later, later[1])]).toEqual([[], undefined]);
    const begun = at({ begins: true, ends: false, first: false, of: 'text' });
    expect(namesAt(dial, begun[1])).toEqual(paths);
    const taken = { ...onPage(box), on: { begins: true, ends: false, first: false, of: 'text' } };
    expect(firstPlace(taken, begun, () => false)?.name).toBe('From here on');
    // One that this page alone has comes to be on those after it whatever their design, by that which all are based on.
    const opening = page({ design: 'opening' });
    const alone = at(undefined, { alone: true, map: opening });
    expect(names(alone)).toContain('From here on');
    expect(alone.find(({ at }) => at === 'on')?.of).toBe('text');
    const none = page({ design: 'page-a', own: true });
    const laid = { design: 'page-a', based: 'text', own: true, once: true };
    const own = (more: object) => ({ ...size, begins: null, laid: { ...laid, ...more } }) as never;
    // Of a page that has none like it, every page like it are those that come again from then on.
    const again = at(undefined, { alone: true, map: none, page: own({ noneLike: true }) });
    expect(again.slice(0, 3).map(({ at }) => at)).toEqual(['everywhere', 'on', 'again']);
    expect(names(again).slice(0, 3)).toEqual(['This page', 'From here on', 'Every page like this']);
    expect(namesAt(dial, again[2])).toEqual([]);
    // They come only for a text: with a box that has none it cannot be chosen. From this page on adds none.
    expect(again.map(({ off }) => !!off)).not.toContain(true);
    const bare = { ...onPage(box), alone: true, map: none, page: own({ noneLike: true }) };
    const shape = { ...bare.there!.box!, carries: 'nothing' as const };
    const there = { ...bare.there!, box: shape };
    const places = placesOf({ ...bare, there } as Taken, about());
    expect(places.filter(({ off }) => off).map(({ at }) => at)).toEqual(['again']);
    // An image of a text that was placed stands on its page and on no other. An image box that waits for one can be on
    // all, as any box.
    const image = (more: object) => {
      const taken = { ...onPage(box), alone: true };
      const figure = { ...taken.there!.box!, carries: 'figure' as const, ...more };
      return names(placesOf({ ...taken, there: { ...taken.there!, box: figure } }, about()));
    };
    expect(image({ said: 'f' })).toEqual(['This page']);
    expect(image({ waits: 'image' })).toEqual(['This page', 'From here on', ...usual.slice(1)]);
    // One that follows the text is on no page that a box can begin on.
    const follows = at(undefined, { alone: true, map: none, page: own({ follows: 'a' }) });
    expect(names(follows)).not.toContain('From here on');
  });
});

describe('what is said', () => {
  const [, dial] = dials(onPage(textOf()));
  const [here, , , everywhere] = placesOf(onPage(textOf()), about());
  const none: Saying = { said: {} };

  it('is asked step by step, and comes to nothing where it is asked back', () => {
    const once = asked(dial, everywhere, none, 1);
    expect(once).toEqual({ said: { 'styles/text/size': { by: 0.5 } } });
    expect(asked(dial, everywhere, once, 1).said).toEqual({ 'styles/text/size': { by: 1 } });
    expect(asked(dial, everywhere, once, -1)).toEqual(none);
    expect(asked(dial, here, none, -2)).toEqual({ said: { size: { by: -1 } } });
    // What is fixed is another number, and stays fixed.
    const at = fixed(dial, here, 12);
    expect([at, isFixed(at), isFixed(once), isFixed(none)]).toEqual([
      { said: { size: 12 } },
      true,
      false,
      false,
    ]);
    expect(asked(dial, here, at, 1)).toEqual({ said: { size: 12.5 } });
  });

  it('of a line is a wish in its surroundings here, and the spaces of its text elsewhere', () => {
    const taken = onPage(inLine);
    const [spaces] = dials(taken);
    const [only, , , all] = placesOf(taken, about());
    const around = { words: 'Twice a day', width: 300, font: 'Alpha', size: 10.5 };
    const was = { spaces: -0.8, asked: around };
    expect(asked(spaces, only, none, 1, was)).toEqual({
      said: { spaces: { over: -0.8 } },
      asked: around,
    });
    expect(asked(spaces, only, none, -1, was).said).toEqual({ spaces: { under: -0.8 } });
    expect(isFixed(asked(spaces, only, none, 1, was))).toBe(false);
    expect([fixed(spaces, only, 0), isFixed(fixed(spaces, only, 0))]).toEqual([
      { said: { whole: true } },
      true,
    ]);
    expect(asked(spaces, all, none, 1, was)).toEqual({
      said: {
        'styles/text/spaceMin': { by: 0.05 },
        'styles/text/spaceBest': { by: 0.05 },
        'styles/text/spaceMax': { by: 0.05 },
      },
    });
  });

  it('always leaves something: no letters under one point, and nothing down to nought', () => {
    const less = (value: number, of = dial) => canLess({ ...of, value }, here);
    expect([less(1.5), less(1.4)]).toEqual([true, false]);
    const look = { look: { top: 60 }, paths: { top: 'pages/text/top' } } as unknown as LookTold;
    const margin = dialOf(onPage({}, page(), look), 'top')!;
    expect([less(3, margin), less(2.8, margin)]).toEqual([true, false]);
  });
});

describe('what a list has for a caption', () => {
  it('is of the caption that is taken, and of the image or the table that has one, but of no equation', () => {
    const q = new Project(null);
    q.begin('The sea');
    const element = q.addChild(PROJECT, { title: 'Waves', body: '' })!;
    const image = { file: 'a', extension: 'png', name: '', alt: '', width: 100 };
    writeBody(q.fragment(element, 'body')!, [
      { kind: 'figure', id: 'f', ...image },
      paragraph([], 'caption', { indent: 0, short: 'A wave' }),
      paragraph([]),
      { kind: 'equation', id: 'e', tex: 'a' },
      paragraph([], 'caption'),
      { kind: 'figure', id: 'g', ...image },
    ]);
    const at = (kind: MapThing['kind'], block: number) => {
      const place = { element, steps: [{ block }] };
      return shortOf(q, { way: { page: 1, thing: { kind, place, style: 'text' } } });
    };
    const there = { element, short: 'A wave' };
    expect(at('picture', 0)).toEqual({ ...there, steps: [{ block: 0 }] });
    expect(at('text', 1)).toEqual({ ...there, steps: [{ block: 1 }] });
    expect(at('text', 4)?.short).toBe('');
    expect([at('text', 2), at('formula', 3), at('picture', 5)]).toEqual([null, null, null]);
  });
});

describe('what an adjustment is made at', () => {
  it('is the text, the stretch of letters, the thing, or the first letter of the page', () => {
    const steps = [{ block: 0 }];
    expect(targetOf(onPage(textOf()))).toEqual({
      on: 'paragraph',
      element: tides,
      from: { steps, at: 0 },
    });
    // The sign before the first word is no letter of the line.
    expect(targetOf(onPage(inLine))).toEqual({
      on: 'line',
      element: tides,
      from: { steps, at: 12 },
      to: { steps, at: 23 },
    });
    expect(targetOf(onPage({ ...inLine, word: { from: 18, to: 23 } }))).toMatchObject({
      on: 'words',
      from: { at: 18 },
      to: { at: 23 },
    });
    expect(targetOf(onPage({}))).toEqual({
      on: 'page',
      element: tides,
      from: { steps, at: 12 },
    });
    expect(targetOf(onPage({ page: 1 }, page({ from: undefined })))).toBeNull();
  });

  it('is nothing of a note that a citation made, nor of words in the margin', () => {
    const cited = { ...textOf({ kind: 'note', style: 'note' }) };
    expect(targetOf(onPage({ ...cited, thing: { ...cited.thing, cited: 14 } }))).toBeNull();
    expect(targetOf(onPage(textOf({ style: 'line-margin' })))).toBeNull();
  });

  it('is nothing of what the program made, which is adjusted in an element and everywhere', () => {
    const place: TextPlace = { element: tides, steps: [{ block: 1 }, { made: 3 }] };
    const entry = thing({ place, style: 'contents-2' });
    const map = page({ boxes: [box([entry])], from: { ...place, at: 0 } });
    const taken = onPage(textOf(entry), map, { ...told, path: 'styles/contents-2' });
    expect(targetOf(taken)).toBeNull();
    expect(names(taken).at(-1)).toBe('Every Entry in the contents, level 2');
    expect(names(taken).slice(0, -1)).toEqual(['In “The tides”', 'In “Part One”']);
    expect(dialOf(taken, 'size')!.paths).toEqual(['styles/contents-2/size']);
    expect(nameOf(taken.way, about(), taken.there)).toBe('Entry in the contents');
    const line = { ...textOf(entry), line: { from: 12, to: 23, nth: 0 } };
    expect(names(onPage(line, map))).not.toContain('Only here');
    const space = { ...line, space: { from: 17, to: 18, nth: 0 } };
    expect(dials(onPage(space, map))).toEqual([]);
    // A page that begins with it has no letter that what is said of it alone could go with.
    expect(names(onPage({}, { ...map, beginsIn: map.within }))).toEqual([
      'In “The tides”',
      'In “Part One”',
      'All pages',
    ]);
  });

  const one = (more: Partial<Adjusted>): Adjusted => ({
    id: 'a',
    element: tides,
    on: 'line',
    said: {},
    ...more,
  });
  const at = (so: number) => ({ steps: [{ block: 0 }], at: so });
  const ids = (target: Target, ...all: Adjusted[]) => madeOf(target, all, page()).map((a) => a.id);

  it('is found again: what was said of a table at that and at any of its cells', () => {
    const target: Target = { on: 'table', element: tides, from: at(0) };
    const said = { 'column-2:columnWidth': 40 };
    const its = one({ on: 'table', id: 'its', from: at(0), said });
    const other = one({ on: 'table', id: 'other', from: { steps: [{ block: 1 }], at: 0 }, said });
    expect(ids(target, its, other, { ...its, on: 'paragraph' })).toEqual(['its']);
  });

  it('is found again: a line by the middle of its words, a word by any of its letters', () => {
    const l = targetOf(onPage(inLine))!;
    const before = one({ id: 'before', from: at(0), to: at(14) });
    const its = one({ id: 'its', from: at(12), to: at(30) });
    const other = one({ id: 'other', from: { steps: [{ block: 1 }], at: 12 }, to: at(23) });
    expect(ids(l, before, its, other)).toEqual(['its']);
    const word = targetOf(onPage({ ...inLine, word: { from: 18, to: 23 } }))!;
    const whole = one({ on: 'words', id: 'whole', from: at(18), to: at(30) });
    const beside = one({ on: 'words', id: 'beside', from: at(12), to: at(18) });
    expect(ids(word, whole, beside, { ...whole, on: 'space' })).toEqual(['whole']);
  });

  it('and what was said of a paragraph of all that it became when it was divided', () => {
    const target = (block: number) =>
      targetOf(onPage(textOf({ place: { element: tides, steps: [{ block }] } })))!;
    const to = { steps: [{ block: 2 }], at: 9 };
    const whole = one({ on: 'paragraph', id: 'whole', from: { steps: [{ block: 1 }], at: 0 }, to });
    expect([0, 1, 2, 3].map((n) => ids(target(n), whole).length)).toEqual([0, 1, 1, 0]);
    const name = { ...target(1), from: { steps: ['name' as const], at: 0 } };
    expect(ids(name, whole)).toEqual([]);
  });

  it('and that of a page, where its letter stands, that which begins it last', () => {
    const target = targetOf(onPage({}))!;
    const begins = one({ on: 'page', id: 'begins', from: at(12) });
    const on = one({ on: 'page', id: 'on', from: at(20) });
    const gone = one({ on: 'page', id: 'gone', from: at(40) });
    expect(ids(target, begins, on, gone)).toEqual(['on', 'begins']);
    expect(ids({ ...target, on: 'box', box: 'notes' }, begins)).toEqual([]);
  });
});
