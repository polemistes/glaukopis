import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap, PageOf } from '$lib/api/pages';
import { sayDesignIn } from '$lib/document/designs';
import { cleanType } from '$lib/project/model/changing/held-types';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';
import { drawBox, drawnBy } from '../drawn-boxes';
import { lineOf } from '../fixtures';
import type { Kept } from '../through/all-boxes';
import { boxSaidIn, copyBox, inEveryDesign, letBoxGoAll, settingsSaid } from './in-design';
import {
  aloneFromHereOn,
  beginHere,
  besidesOf,
  canGoWithText,
  goWithText,
  endHere,
  fromHereOn,
  fromTheStart,
  letCopyGo,
  marksOf,
  onPages,
  pagesWith,
  takenOut,
  takeOut,
} from './on-pages';

/** The pages face each other two by two, the first at the right. */
const SIDES = { single: false };

/** A document of six pages with a paragraph each, the first of a design that an opening has, and a mark on every one. */
function setUp() {
  const project = new Project(null);
  project.begin('The sea');
  const texts = Array.from({ length: 6 }, (_, i) =>
    project.addChild(PROJECT, { title: `Text ${i + 1}`, body: 'Twice a day it rises.' })!,
  );
  const mark = project.addChild(PROJECT, { title: 'Mark' })!;
  const type = cleanType({ id: 'essay', name: 'Essay' })!;
  const design = {
    pages: {
      text: { boxes: { mark: { carries: { element: mark }, same: true, width: 20 } } },
      opening: { boxes: { mark: { width: 40 }, crest: { carries: 'nothing', empty: true } } },
    },
  };
  project.holdType(PROJECT, { type, design } as never);
  const thing = (element: string): MapThing => ({
    kind: 'text',
    place: { element, steps: [{ block: 0 }] },
    style: 'text',
    x: 50,
    y: 50,
    width: 90,
    height: 12,
    lines: [lineOf(50, 50, 0, 4)],
  });
  const box = (name: string, more: Partial<MapBox> = {}): MapBox => ({
    name,
    carries: 'element',
    said: mark,
    path: `pages/text/boxes/${name}`,
    x: 300,
    y: 50,
    width: 20,
    height: 20,
    things: [],
    ...more,
  });
  const map = (n: number, name = 'mark'): PageMap => ({
    number: n,
    stamp: n,
    left: false,
    design: n === 1 ? 'opening' : 'text',
    margins: { inner: 50, outer: 50, top: 50, foot: 50 },
    from: { element: texts[n - 1], steps: [{ block: 0 }], at: 0 },
    boxes: [
      box('text', { carries: 'text', said: undefined, things: [thing(texts[n - 1])] }),
      box(name),
    ],
  });
  /** The pages as the core tells of them: what is said of a box acts on the page of its letter. */
  const pages = (): PageOf[] =>
    texts.map((id, i) => ({
      stamp: i + 1,
      width: 400,
      height: 600,
      label: String(i + 1),
      laid: { design: i ? 'text' : 'opening' },
      adjusted: project.adjustmentsOf(id).map((one) => one.id),
    }));
  const on = (n: number, name = 'mark') =>
    onPages(project, PROJECT, pages(), map(n, name), map(n, name).boxes[1], SIDES);
  /** What is said of boxes on each page, by their names. */
  const said = () =>
    texts.map((id) => project.adjustmentsOf(id).map((one) => [one.box, one.said] as const));
  return { project, texts, mark, map, box, pages, on, said };
}

describe('a box in the design of a document', () => {
  it('is said by the type, by what was changed, and by the designs that a design is based on', () => {
    const { project, mark } = setUp();
    const of = (design: string, name = 'mark') => boxSaidIn(project, PROJECT, design, name);
    expect(of('text')).toEqual({ carries: { element: mark }, same: true, width: 20 });
    expect(of('opening')).toEqual({ carries: { element: mark }, same: true, width: 40 });
    expect([of('text', 'crest'), of('opening', 'crest')]).toEqual([
      null,
      { carries: 'nothing', empty: true },
    ]);
    project.sayDesign(PROJECT, {
      'pages/text/boxes/mark/top': 4,
      'pages/text/left/boxes/mark/width': 9,
      'pages/opening/boxes/crest': null,
    });
    expect(of('opening')).toMatchObject({ top: 4, width: 40 });
    expect(boxSaidIn(project, PROJECT, 'text', 'mark', true)).toMatchObject({ width: 9 });
    expect(of('opening', 'crest')).toBeNull();
    // That of the running text is there though nothing says so.
    expect(of('text', 'text')).toEqual({ carries: 'text' });
  });

  it('is made another with all that is said of it, and goes with all of it', () => {
    const { project, mark, texts } = setUp();
    project.sayDesign(PROJECT, {
      'pages/text/boxes/mark/top': 4,
      'pages/text/left/boxes/mark/inner': 9,
      'pages/own': { based: 'text', boxes: { mark: { height: 7 }, other: { height: 1 } } },
      'pages/opening/boxes/mark': null,
    });
    project.sayWithin(texts[1], { 'pages/text/boxes/mark/top': 5 });
    copyBox(project, PROJECT, 'mark', 'copy');
    const of = (name: string) =>
      ['text', 'own', 'opening'].map((design) =>
        boxSaidIn(project, PROJECT, design, name, design === 'text'),
      );
    const usual = { carries: { element: mark }, same: true, width: 20, top: 4 };
    expect(of('copy')).toEqual([{ ...usual, inner: 9 }, { ...usual, height: 7 }, null]);
    expect(of('copy')).toEqual(of('mark'));
    expect(project.withinSaid(texts[1])).toMatchObject({ 'pages/text/boxes/copy/top': 5 });
    letBoxGoAll(project, PROJECT, 'mark');
    expect(of('mark')).toEqual([null, null, null]);
    expect(of('copy')).toEqual([{ ...usual, inner: 9 }, { ...usual, height: 7 }, null]);
    expect(Object.keys(project.withinSaid(texts[1]))).toEqual(['pages/text/boxes/copy/top']);
    letBoxGoAll(project, PROJECT, 'copy');
    expect(Object.keys(project.designSaid(PROJECT)).filter((path) => /copy/.test(path))).toEqual(
      [],
    );
  });

  it('has a setting said at the left only where it is another there already', () => {
    const { project } = setUp();
    project.sayDesign(PROJECT, { 'pages/text/left/boxes/mark/inner': 9 });
    const path = 'pages/text/left/boxes/mark';
    const both = 'pages/text/boxes/mark';
    const paths = (path: string, alone = false) =>
      Object.keys(settingsSaid(project, PROJECT, path, { inner: 1, top: 2 }, alone));
    expect(paths(path)).toEqual([`${path}/inner`, `${both}/top`]);
    expect(paths(both)).toEqual([`${both}/inner`, `${both}/top`]);
    // Also where the design that this is based on has it so; and a page laid by hand has it at either side.
    const [left, own] = ['pages/opening/left/boxes/mark', 'pages/opening/boxes/mark'];
    expect(paths(left)).toEqual([`${left}/inner`, `${own}/top`]);
    for (const path of [left, own])
      expect(paths(path, true)).toEqual([`${own}/inner`, `${left}/inner`, `${own}/top`]);
    // One that no page at the right has does not come there by what is said of it.
    const only = 'pages/text/left/boxes/only';
    project.sayDesign(PROJECT, { [only]: { carries: 'nothing' } });
    expect(paths(only)).toEqual([`${only}/inner`, `${only}/top`]);
  });
});

describe('the pages that a box is on', () => {
  it('are all that its design has, but where it begins on one and ends on another', () => {
    const { project, map, pages, on, said } = setUp();
    expect(pagesWith(project, PROJECT, pages(), 'mark', SIDES)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(pagesWith(project, PROJECT, pages(), 'crest', SIDES)).toEqual([1]);
    expect([on(1), on(3)]).toEqual([
      { begins: false, ends: false, first: true, of: 'text' },
      { begins: false, ends: false, first: false, of: 'text' },
    ]);
    expect(on(1, 'crest')?.of).toBe('opening');
    const box = (n: number) => map(n).boxes[1];
    beginHere(project, PROJECT, map(4), box(4), true);
    // It begins on one page alone.
    beginHere(project, PROJECT, map(3), box(3), true);
    endHere(project, PROJECT, map(5), box(5), true);
    expect(said().map((all) => all.map(([, said]) => said))).toEqual([
      [],
      [],
      [{ here: 'begins' }],
      [],
      [{ here: 'ends' }],
      [],
    ]);
    expect([on(3)?.begins, on(4)?.begins, on(4)?.ends, on(5)?.ends]).toEqual([
      true,
      false,
      false,
      true,
    ]);
    beginHere(project, PROJECT, map(3), box(3), false);
    endHere(project, PROJECT, map(5), box(5), false);
    expect(said().flat()).toEqual([]);
  });

  it('are those at one side of the spine where it is on these alone, and it begins on the first of them', () => {
    const { project, pages, on } = setUp();
    const with_ = (onFacing: string) => {
      project.sayDesign(PROJECT, { 'pages/text/boxes/mark/onFacing': onFacing });
      return pagesWith(project, PROJECT, pages(), 'mark', SIDES);
    };
    expect([with_('same'), with_('left')]).toEqual([
      [1, 2, 3, 4, 5, 6],
      [2, 4, 6],
    ]);
    expect([on(2)?.first, on(4)?.first]).toEqual([true, false]);
    expect(with_('right')).toEqual([1, 3, 5]);
    // Where no page faces another all count as at the right.
    expect(pagesWith(project, PROJECT, pages(), 'mark', { single: true })).toHaveLength(6);
  });

  it('end with the last of the boxes that a text comes again in, and those after it are there no more', () => {
    const { project, map, pages, said } = setUp();
    const kept = (page: number, name: string, more: object = {}) =>
      ({ page, name, design: 'text', path: `pages/text/boxes/${name}`, ...more }) as Kept;
    // Three on each page, and one that the writer drew on a page after.
    const run = [
      ...[3, 4].flatMap((page) => ['one', 'mark', 'three'].map((name) => kept(page, name))),
      kept(5, 'drawn', { drawn: true }),
    ];
    const box = map(3).boxes.find(({ name }) => name === 'mark')!;
    const besides = besidesOf(run, pages(), map(3), box);
    expect(besides).toEqual({ before: ['one'], after: ['three'] });
    endHere(project, PROJECT, map(3), box, true, besides);
    const all = () =>
      said().flatMap((there) => there.map(([, one]) => (one as { here: string }).here));
    expect(all().sort()).toEqual(['ends', 'ends', 'stops']);
    // Another page is the last instead; and none is.
    endHere(
      project,
      PROJECT,
      map(4),
      map(4).boxes.find(({ name }) => name === 'mark')!,
      true,
      besides,
    );
    expect(all().sort()).toEqual(['ends', 'ends', 'stops']);
    // What ended is on no page after, and is known by its text.
    sayDesignIn(project, PROJECT, {
      'pages/text/boxes/one/carries': { element: box.said },
      'pages/text/boxes/three/carries': { element: box.said },
    });
    endHere(project, PROJECT, map(4), box, false);
    expect(all()).toEqual([]);
  });

  it('follow the text there, or are always of that page, by its number, and are so from the start where it has no letter', () => {
    const { project, map, box, pages } = setUp();
    const all = () =>
      project
        .elementsOfPages()
        .flatMap((id) => project.adjustmentsOf(id))
        .map(({ element, from, said }) => [element === PROJECT, !!from, said]);
    beginHere(project, PROJECT, map(3), box('mark'), true);
    expect(all()).toEqual([[false, true, { here: 'begins' }]]);
    const page = () => pages()[2];
    goWithText(project, PROJECT, page(), map(3), box('mark'), false);
    expect(all()).toEqual([[true, false, { here: 'begins', onPage: 3 }]]);
    // The core tells that it acts there still.
    const ids = project.adjustmentsOf(PROJECT).map(({ id }) => id);
    goWithText(project, PROJECT, { ...page(), adjusted: ids }, map(3), box('mark'), true);
    expect(all()).toEqual([[false, true, { here: 'begins' }]]);
    beginHere(project, PROJECT, map(3), box('mark'), false);
    const bare = { ...map(4), from: undefined, boxes: [box('mark')] };
    expect(canGoWithText(project, PROJECT, bare, box('mark'))).toBe(false);
    endHere(project, PROJECT, bare, box('mark'), true);
    expect(all()).toEqual([[true, false, { here: 'ends', onPage: 4 }]]);
  });

  it('follow the text or not by themselves, but with those that were said to begin and end with it', () => {
    const { project, texts, mark, map, box, pages } = setUp();
    const from = { steps: [{ block: 0 }], at: 0 };
    const on = (name: string, said: Record<string, unknown>) =>
      project.adjust(texts[2], { on: 'box', box: name, from, said })!;
    // Three things said with one letter: of the box, of one with another text, and of one with the same that ends there.
    on('mark', { top: 3, here: 'ends' });
    on('crest', { top: 9 });
    on('other', { here: 'ends' });
    on('other', { width: 4 });
    sayDesignIn(project, PROJECT, {
      'pages/text/boxes/crest': { carries: 'nothing' },
      'pages/text/boxes/other': { carries: { element: mark } },
    });
    const said = (id: string) =>
      project
        .adjustmentsOf(id)
        .map((one) => [one.box, one.said])
        .sort((a, b) => (a[0]! < b[0]! ? -1 : 1));
    const stays = [
      ['crest', { top: 9 }],
      ['other', { width: 4 }],
    ];
    goWithText(project, PROJECT, pages()[2], map(3), box('mark'), false);
    expect(said(texts[2])).toEqual(stays);
    expect(said(PROJECT)).toEqual([
      ['mark', { top: 3, here: 'ends', onPage: 3 }],
      ['other', { here: 'ends', onPage: 3 }],
    ]);
    // The same the other way about.
    const { id } = project.adjustmentsOf(texts[2])[0];
    project.letAdjustmentGo(texts[2], id);
    project.adjust(PROJECT, { on: 'box', box: 'crest', said: { top: 9, onPage: 3 } });
    const adjusted = project.adjustmentsOf(PROJECT).map((one) => one.id);
    goWithText(project, PROJECT, { ...pages()[2], adjusted }, map(3), box('mark'), true);
    expect(said(PROJECT)).toEqual([['crest', { top: 9, onPage: 3 }]]);
  });

  it('are said nothing of where a page alone has it, and else of any page, laid by hand too', () => {
    const { project, map, pages } = setUp();
    const here = (more: Partial<PageMap>, box: Partial<MapBox> = {}) =>
      onPages(
        project,
        PROJECT,
        pages(),
        { ...map(3), ...more },
        { ...map(3).boxes[1], ...box },
        SIDES,
      );
    expect(here({})).not.toBeNull();
    expect(here({ own: true })).not.toBeNull();
    expect(here({ from: undefined, boxes: [] })).not.toBeNull();
    expect(here({}, { drawn: true })).toBeNull();
  });
});

describe('from a page on', () => {
  it('another comes in its place, with what was said of that page and of those after', () => {
    const { project, mark, map, pages, on, said } = setUp();
    const spot = { steps: [{ block: 0 }], at: 0 };
    const at = (n: number, more: Record<string, unknown>) =>
      project.adjust(map(n).from!.element!, { on: 'box', box: 'mark', from: spot, said: more })!;
    at(2, { width: 2 });
    at(3, { width: 3 });
    at(5, { width: 5 });
    endHere(project, PROJECT, map(6), map(6).boxes[1], true);
    const name = fromHereOn(project, PROJECT, pages(), map(3), map(3).boxes[1]);
    expect(boxSaidIn(project, PROJECT, 'text', name)).toEqual({
      carries: { element: mark },
      same: true,
      width: 3,
    });
    expect(said()).toEqual([
      [],
      [['mark', { width: 2 }]],
      expect.arrayContaining([
        [name, { here: 'begins' }],
        ['mark', { here: 'stops' }],
      ]),
      [],
      [[name, { width: 5 }]],
      [[name, { here: 'ends' }]],
    ]);
    expect(pagesWith(project, PROJECT, pages(), name, SIDES)).toEqual([1, 2, 3, 4, 5, 6]);
    expect([on(3, name)?.begins, on(2)?.ends, on(1)?.ends]).toEqual([true, true, false]);

    // Taken away, those before stay as they were.
    project.checkpoint();
    letCopyGo(project, PROJECT, name);
    expect(boxSaidIn(project, PROJECT, 'opening', name)).toBeNull();
    expect(said()[2]).toEqual([['mark', { here: 'stops' }]]);
    project.undo();

    // Once more from a later page, of that which came: and that goes with the first again.
    const second = fromHereOn(project, PROJECT, pages(), map(5), map(5, name).boxes[1]);
    expect(boxSaidIn(project, PROJECT, 'text', second)?.width).toBe(5);
    fromTheStart(project, PROJECT, second);
    expect([marksOf(project, second, 'begins').length, on(3, second)?.begins]).toEqual([1, true]);
    expect(boxSaidIn(project, PROJECT, 'text', name)).toBeNull();
    fromTheStart(project, PROJECT, second);
    expect(boxSaidIn(project, PROJECT, 'text', 'mark')).toBeNull();
    expect(said()).toEqual([
      [],
      [[second, { width: 2 }]],
      [],
      [],
      [],
      [[second, { here: 'ends' }]],
    ]);
  });

  it('it is on all that have it, whatever their design, and what is said of it is said of all', () => {
    const { project, mark, map, pages } = setUp();
    const name = fromHereOn(project, PROJECT, pages(), map(1), map(1).boxes[1]);
    const of = (design: string) => boxSaidIn(project, PROJECT, design, name)?.width;
    // As it was on each of them, until something is said of it.
    expect([of('text'), of('opening')]).toEqual([20, 40]);
    project.sayDesign(PROJECT, {
      'pages/page-a': { own: true, boxes: { [name]: { width: 7 } } },
    });
    const said = inEveryDesign(project, PROJECT, {
      [`pages/text/boxes/${name}/width`]: 30,
      [`pages/text/boxes/${name}/top`]: 4,
    });
    expect(said).toEqual({
      [`pages/text/boxes/${name}/width`]: 30,
      [`pages/opening/boxes/${name}/width`]: 30,
      [`pages/text/boxes/${name}/top`]: 4,
    });
    expect(boxSaidIn(project, PROJECT, 'text', name)?.carries).toEqual({ element: mark });
  });

  it('from a page laid by hand it is as that has it, which has it then as those after it do', () => {
    const { project, mark, map, box, pages } = setUp();
    const path = 'pages/page-a/boxes/mark';
    project.sayDesign(PROJECT, { 'pages/page-a': { own: true }, [`${path}/width`]: 7 });
    const own = { ...map(3), own: true, design: 'page-a', boxes: [box('mark', { path })] };
    const name = fromHereOn(project, PROJECT, pages(), own, own.boxes[0]);
    const usual = { carries: { element: mark }, same: true };
    const of = (design: string, name: string) => boxSaidIn(project, PROJECT, design, name);
    expect(of('text', name)).toEqual({ ...usual, width: 7 });
    expect([of('page-a', name), of('page-a', 'mark')]).toEqual([
      { ...usual, width: 7 },
      { ...usual, width: 20 },
    ]);
    // It has no letter but those of what is on others too: it is said by its number.
    const marks = project.adjustmentsOf(PROJECT).map((one) => [one.box, one.said]);
    expect(new Map(marks as [string, unknown][])).toEqual(
      new Map([
        [name, { here: 'begins', onPage: 3 }],
        ['mark', { here: 'stops', onPage: 3 }],
      ]),
    );
  });

  it('a box that was drawn is of the design, and begins there', () => {
    const { project, texts, map, said } = setUp();
    const name = drawBox(project, PROJECT, map(4), { carries: 'nothing', inner: 0, empty: true })!;
    const path = `pages/text/boxes/${name}`;
    const box = { ...map(4).boxes[1], name, path, drawn: true, carries: 'nothing' as const };
    const there = { ...map(4), boxes: [map(4).boxes[0], box] };
    aloneFromHereOn(project, PROJECT, there, box, { drawn: drawnBy(project, name)! }, path);
    expect(drawnBy(project, name)).toBeUndefined();
    expect(boxSaidIn(project, PROJECT, 'text', name)).toMatchObject({ inner: 0, empty: true });
    expect(said()[3]).toEqual([[name, { here: 'begins' }]]);
    expect(project.adjustmentsOf(texts[3])).toHaveLength(1);
    // From the first page on it is on every one.
    const first = { ...there, number: 1 };
    const drawn = drawBox(project, PROJECT, first, { carries: 'nothing', empty: true })!;
    const other = { ...box, name: drawn };
    const carried = { drawn: drawnBy(project, drawn)! };
    aloneFromHereOn(project, PROJECT, first, other, carried, `pages/text/boxes/${drawn}`);
    expect(marksOf(project, drawn, 'begins')).toEqual([]);
  });
});

describe('a box taken out of one page', () => {
  it('is listed there, by what it carries, and is put back', () => {
    const { project, mark, map, pages, said } = setUp();
    expect(takeOut(project, PROJECT, map(3), map(3).boxes[1])).toBe(true);
    expect(said()[2]).toEqual([['mark', { here: 'out' }]]);
    const out = (n: number, more: Partial<PageMap> = {}) =>
      takenOut(project, PROJECT, pages()[n - 1], { ...map(n), ...more });
    expect(out(2)).toEqual([]);
    const [one] = out(3);
    expect(one).toMatchObject({ name: 'mark', box: { carries: 'element', said: mark } });
    one.back();
    expect(said()[2]).toEqual([]);

    // What else was said of it there stays.
    const { element, from } = { ...map(3).from!, from: { steps: [{ block: 0 }], at: 0 } };
    project.adjust(element!, { on: 'page', from, said: { top: 9, 'boxes/mark': null } });
    out(3)[0].back();
    expect(project.adjustmentsOf(element!).map((adjusted) => adjusted.said)).toEqual([{ top: 9 }]);
  });

  it('is said by the number of the page where nothing but its own text is there, which goes on elsewhere without it', () => {
    const { project, texts, map, box } = setUp();
    const things = map(3).boxes[0].things;
    const alone = { ...map(3), boxes: [box('words', { said: texts[2], things })] };
    expect(takeOut(project, PROJECT, alone, alone.boxes[0])).toBe(true);
    expect(project.adjustmentsOf(texts[2])).toEqual([]);
    expect(project.adjustmentsOf(PROJECT)).toMatchObject([
      { box: 'words', said: { here: 'out', onPage: 3 } },
    ]);
  });

  it('is so too where the page is laid by hand, whose own design says it', () => {
    const { project, map } = setUp();
    project.sayDesign(PROJECT, {
      'pages/own/based': 'text',
      'pages/own/boxes/mark': null,
      'pages/own/boxes/nothing': null,
    });
    const page = {
      stamp: 1,
      width: 1,
      height: 1,
      label: '',
      laid: { design: 'own', based: 'text' },
    };
    const own = { ...map(3), own: true, design: 'own' };
    const all = takenOut(project, PROJECT, page, own);
    expect(all.map((one) => one.name)).toEqual(['mark']);
    all[0].back();
    expect(takenOut(project, PROJECT, page, own)).toEqual([]);
  });
});
