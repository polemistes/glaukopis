import { describe, expect, it } from 'vitest';
import type { LookTold, MapBox, MapLine, MapThing, PageMap, TextPlace } from '$lib/api/pages';
import type { Adjusted } from '$lib/project/model/changing/designs';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import {
  asked,
  canLess,
  dialsOf,
  firstPlace,
  fixed,
  isFixed,
  lengthRead,
  madeOf,
  namesAt,
  placeFor,
  placesOf,
  targetOf,
  type Dial,
  type Saying,
  type Taken,
  type Target,
} from './adjusting';
import { tableAt } from './fixtures';
import { factsOf, nameOf, type About } from './told';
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
const dials = (taken: Taken) => dialsOf(taken, about());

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
  it('of a text is its font, size and line spacing, each by its path in the design', () => {
    const all = dials(onPage(textOf()));
    expect(all.map((d) => [d.name, d.value, d.less, d.more, d.paths])).toEqual([
      ['Font', 'Alpha', 'Smaller', 'Larger', ['styles/text/font']],
      ['Size', 10.5, 'Smaller', 'Larger', ['styles/text/size']],
      ['Line spacing', 14, 'Tighter', 'Looser', ['styles/text/lineSpacing']],
    ]);
    // Said nearer, by the box that the text stands in.
    const nearer = { ...told, paths: { size: 'pages/text/boxes/side/style/size' } };
    expect(dials(onPage(textOf(), page(), nearer))[1].paths).toEqual([
      'pages/text/boxes/side/style/size',
    ]);
  });

  it('of a formula its size, of a word its letters, and of an image its width', () => {
    const formula = thing({ kind: 'formula', style: 'equation', lines: undefined });
    const of = (one: MapThing, more: Partial<MapBox> = {}, look: LookTold | null = told) =>
      onPage({ ...textOf(one) }, page({ boxes: [box([one], more)] }), look);
    // And whether it is made smaller to fit, as an image is.
    expect(dials(of(formula)).map((d) => d.id)).toEqual(['size', 'fits']);
    expect(
      dials(onPage({ ...inLine, word: { from: 12, to: 17, nth: 0 } })).map((d) => d.id),
    ).toEqual(['font', 'size']);
    const picture = thing({ kind: 'picture', style: 'figure', width: 144, lines: undefined });
    const [width, ...none] = dials(of(picture, {}, null));
    expect([width.id, width.value, width.less, width.unit, none]).toEqual([
      'width',
      144,
      'Smaller',
      'mm',
      [],
    ]);
    const figure = { ...told, path: 'styles/figure' };
    expect(dials(of(picture, {}, figure))[0].paths).toEqual(['styles/figure/width']);
    expect(names(of(picture, {}, figure))).toHaveLength(4);
    // One in a box of its own is as large as that.
    expect(dials(of(picture, { carries: 'figure' }, figure))).toEqual([]);
  });

  it('of a line its spaces, and of a space its width', () => {
    const [spaces] = dials(onPage(inLine));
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
    const [space] = dials(onPage({ ...inLine, space: { from: 17, to: 18, nth: 0 } }));
    expect([space.name, space.value, space.unit, space.paths]).toEqual(['Space', 10, 'pt', null]);
  });

  it('of a text that was made smaller to have room is as it is said, and how small it is is told', () => {
    const small = page({ boxes: [box([thing({ scale: 0.625 })])] });
    const [, size] = dials(onPage(textOf(), small));
    expect(size.value).toBe(10.5);
    const way = onPage({ ...inLine, space: { from: 17, to: 18, nth: 0 } }, small);
    expect(dials(way)[0].value).toBe(16);
    const shrunk = (taken: Taken) =>
      factsOf(taken.way, about(), taken.there, told.look).find((one) => one.id === 'shrunk')?.value;
    expect([shrunk(onPage(textOf(), small)), shrunk(onPage(textOf()))]).toEqual([
      '63 %',
      undefined,
    ]);
    expect(shrunk(onPage({ box: { name: 'text', nth: 0 } }, small))).toBe('63 %');
  });

  it('of a page and a box how wide and high they are, and of a margin how wide', () => {
    const both = (all: Dial[]) => all.map((d) => [d.name, d.value, d.less, d.more, d.paths![0]]);
    expect(both(dials(onPage({})))).toEqual([
      ['Width', 400, 'Narrower', 'Wider', 'pages/text/width'],
      ['Height', 600, 'Lower', 'Higher', 'pages/text/height'],
    ]);
    expect(both(dials(onPage({ margin: 'inner' })))).toEqual([
      ['Inner margin', 50, 'Narrower', 'Wider', 'pages/text/inner'],
    ]);
    const notes = box([], { name: 'notes', carries: 'notes', path: 'pages/text/boxes/notes' });
    const map = page({ boxes: [box([thing()]), notes] });
    expect(both(dials(onPage({ box: { name: 'notes', nth: 0 } }, map)))[1]).toEqual([
      'Height',
      450,
      'Lower',
      'Higher',
      'pages/text/boxes/notes/height',
    ]);
    // That of the running text is as large as the margins let it be.
    // The running text is as large as the margins let it be, and is made smaller to fit as any box is.
    expect(dials(onPage({ box: { name: 'text', nth: 0 } })).map((d) => d.id)).toEqual(['shrink']);
    expect(dials(onPage({ over: 'document' }))).toEqual([]);
  });

  it('of the number of an element, by itself or with its name, its font, how large it is and its colour', () => {
    const number = textOf({
      place: { element: tides, steps: ['number'] },
      style: 'heading-act-sign',
    });
    const of: LookTold = {
      ...told,
      path: 'styles/heading-act-sign',
      look: { ...told.look, colour: '#1f4e6b' },
    };
    const all = dials(onPage(number, page(), of));
    expect(all.map((d) => d.id)).toEqual(['font', 'size', 'colour']);
    expect(all[2]).toMatchObject({
      of: 'colour',
      value: '#1f4e6b',
      paths: ['styles/heading-act-sign/colour'],
    });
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
    expect(dials(element).map((d) => d.id)).toEqual(['number']);
    expect(names(element)).toEqual(['Only here', 'In “Part One”', 'Everywhere like this']);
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
  const look = { ...told, path: 'styles/table' };
  const whole = onPage(table as Partial<Way>, map, look);
  const cell = (row: number, n: number) =>
    onPage({ ...table, cell: [row, n] } as Partial<Way>, map, null);

  it('is adjusted how wide it is, and whether it is made smaller to fit, where anything can hold', () => {
    const [width, ...more] = dials(whole);
    expect([width.name, width.value, width.less, width.more, width.paths]).toEqual([
      'Width',
      300,
      'Narrower',
      'Wider',
      ['styles/table/width'],
    ]);
    expect(more.map((dial) => [dial.id, dial.of, dial.paths])).toEqual([
      ['fits', 'switch', ['styles/table/fits']],
    ]);
    expect(names(whole)).toEqual(['Only here', 'In “The tides”', 'In “Part One”', 'All tables']);
    const places = placesOf(whole, about());
    expect(firstPlace(whole, places, () => false)?.name).toBe('Only here');
    const target = { on: 'table', element: tides, from: { steps: place.steps, at: 0 } };
    expect(targetOf(whole)).toEqual(target);
    expect(nameOf(whole.way, about(), whole.there)).toBe('Table');
  });

  it('is adjusted at a cell how wide its column is, which is said of the table and only here', () => {
    const [width, ...none] = dials(cell(1, 2));
    expect([width.name, width.value, width.here, width.paths, none]).toEqual([
      'Column width',
      100,
      ['width'],
      null,
      [],
    ]);
    // What can be said of one is said of it, of its row or of its column; how wide it is of the last alone.
    const all = placesOf(cell(1, 2), about());
    expect(all.map((place) => place.name)).toEqual(['Only here', 'The row', 'The column']);
    const at = placeFor(width, all, all[0])!;
    expect([at.name, namesAt(width, at)]).toEqual(['The column', ['column-3:width']]);
    expect(targetOf(cell(1, 2))).toEqual(targetOf(whole));
    expect(nameOf(cell(1, 2).way, about())).toBe('Cell');
    // The second cell of the last row stands in the third column, since the first goes over two.
    expect(placesOf(cell(2, 1), about()).at(-1)?.of).toBe('column-3');
    const over = cell(2, 0);
    expect(dials(over)).toEqual([]);
    expect(factsOf(over.way, about(), over.there)).toMatchObject([{ id: 'width' }]);
  });

  it('has the look of a paragraph in a cell adjusted as that of any', () => {
    const { kind, place, style } = things[4];
    const text = onPage({ ...table, cell: [1, 0], thing: { kind, place, style } } as Way, map);
    expect(dials(text).map((d) => d.id)).toEqual(['font', 'size', 'spacing']);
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
      'Everywhere like this',
    ]);
    expect(names(taken, part)).toEqual(['Only here', 'In “The tides”', 'Everywhere like this']);
    // One element alone, as a poster is.
    expect(names(taken, tides)).toEqual(['Only here', 'Everywhere like this']);
    expect(placesOf(taken, about(part)).at(-1)).toMatchObject({ at: 'everywhere', element: part });
  });

  it('of a heading begins with what is over its element', () => {
    const place: TextPlace = { element: tides, steps: ['name'] };
    const heading = thing({ place, style: 'heading-1' });
    const taken = onPage(textOf(heading), page({ boxes: [box([heading])] }));
    expect(names(taken)).toEqual(['Only here', 'In “Part One”', 'Everywhere like this']);
  });

  it('of a space is here alone, and of a word that looks as its text', () => {
    expect(names(onPage({ ...inLine, space: { from: 17, to: 18, nth: 0 } }))).toEqual([
      'Only here',
    ]);
    const word = { ...inLine, word: { from: 12, to: 17, nth: 0 } };
    expect(names(onPage(word, page(), { look: told.look }))).toEqual(['Only here']);
    expect(names(onPage(word, page(), { ...told, path: 'styles/emphasis' }))).toHaveLength(4);
  });

  it('of a page, its margins and its boxes is among the elements whose pages these are', () => {
    expect(names(onPage({}))).toEqual([
      'Only this page',
      'In “The tides”',
      'In “Part One”',
      'All pages',
    ]);
    // A margin is said in what the text of the page begins in, which need not begin a page.
    const begins = page({ within: [], beginsIn: [tides, part, PROJECT] });
    expect(names(onPage({ margin: 'top' }, begins))).toEqual([
      'Only this page',
      'In “The tides”',
      'In “Part One”',
      'All pages',
    ]);
    expect(names(onPage({ margin: 'top' }))).toEqual(['Only this page', 'All pages']);
    expect(names(onPage({}, begins))).toEqual(['Only this page', 'All pages']);
    const opening = page({ paths: paths('opening'), within: undefined });
    expect(names(onPage({}, opening))).toEqual(['Only this page', 'Every page like this']);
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
    expect(names(onPage({ margin: 'top' }, page({ from: undefined, within: [] })))).toEqual([
      'All pages',
    ]);
  });

  it('of a page laid by hand is in its own design, and of every page like it in that which its own is made on', () => {
    const laid = page({ design: 'page-x', own: true, within: [], paths: paths('text') });
    const taken: Taken = {
      ...onPage({ margin: 'top' }, laid),
      page: { ...size, laid: { design: 'page-x', own: true, based: 'two-texts' } },
    };
    const places = placesOf(taken, about());
    expect(places.map((x) => [x.name, x.at, x.of])).toEqual([
      ['Only this page', 'everywhere', 'page-x'],
      ['Every page like this', 'everywhere', 'two-texts'],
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
      'Everywhere like this',
    ];
    expect(called()).toEqual(all);
    p.setDocument(own, { template: 'article' });
    expect(called()).toEqual(all);
    p.setDocument(own, { template: undefined });
  });

  it('is first where something is said, else here for one of many and everywhere for the rest', () => {
    const first = (taken: Taken, said?: string) =>
      firstPlace(taken, placesOf(taken, about()), (x) => x.name === said)?.name;
    expect(first(onPage(textOf()))).toBe('Everywhere like this');
    expect(first(onPage(textOf()), 'In “Part One”')).toBe('In “Part One”');
    expect(first(onPage(inLine))).toBe('Only here');
    expect(first(onPage(inLine), 'Everywhere like this')).toBe('Everywhere like this');
    expect(first(onPage({ margin: 'top' }))).toBe('All pages');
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
    const [margin] = dials(onPage({ margin: 'top' }));
    expect([less(3, margin), less(2.8, margin)]).toEqual([true, false]);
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
    expect(targetOf(onPage({ ...inLine, word: { from: 18, to: 23, nth: 0 } }))).toMatchObject({
      on: 'words',
      from: { at: 18 },
      to: { at: 23 },
    });
    expect(targetOf(onPage({ margin: 'inner' }))).toEqual({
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
    expect(names(taken)).toEqual(['In “The tides”', 'In “Part One”', 'Everywhere like this']);
    expect(dials(taken).map((d) => d.paths)).toEqual([
      ['styles/contents-2/font'],
      ['styles/contents-2/size'],
      ['styles/contents-2/lineSpacing'],
    ]);
    expect(nameOf(taken.way, about(), taken.there)).toBe('Entry in the contents');
    const line = { ...textOf(entry), line: { from: 12, to: 23, nth: 0 } };
    expect(names(onPage(line, map))).not.toContain('Only here');
    const space = { ...line, space: { from: 17, to: 18, nth: 0 } };
    expect(dials(onPage(space, map))).toEqual([]);
    // A page that begins with it has no letter that what is said of it alone could go with.
    expect(names(onPage({ margin: 'top' }, { ...map, beginsIn: map.within }))).toEqual([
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
    const said = { 'column-2:width': 40 };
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
    const word = targetOf(onPage({ ...inLine, word: { from: 18, to: 23, nth: 0 } }))!;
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
