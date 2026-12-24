import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap } from '$lib/api/pages';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';
import { drawBox, drawnBy } from '../drawn-boxes';
import { lineOf } from '../fixtures';
import { goesOn, goOnDrawn, goOnIn, openOn, orderAfter, textSaid, type From } from './going-on';

function setUp() {
  const project = new Project(null);
  project.begin('The paper');
  const [bear, ferry] = ['Bear in town', 'New ferry'].map((title) =>
    project.addChild(PROJECT, { title, body: 'It was seen again and again.' })!,
  );
  return { project, bear, ferry };
}

const box = (name: string, more: Partial<MapBox> = {}): MapBox => ({
  name,
  carries: 'nothing',
  path: `pages/front/boxes/${name}`,
  x: 50,
  y: 50,
  width: 100,
  height: 200,
  things: [],
  ...more,
});
const text = (element: string): MapThing => ({
  kind: 'text',
  place: { element, steps: [{ block: 0 }] },
  style: 'text',
  x: 50,
  y: 50,
  width: 90,
  height: 12,
  lines: [lineOf(50, 50, 0, 2)],
});
const page = (number: number, boxes: MapBox[], from?: string): PageMap => ({
  number,
  stamp: number,
  left: false,
  design: 'front',
  margins: { inner: 50, outer: 50, top: 50, foot: 50 },
  ...(from ? { from: { element: from, steps: [{ block: 0 }], at: 0 } } : {}),
  boxes,
});
/** What each box of a page says there, by its name. */
const saidOn = (project: Project, element: string) =>
  Object.fromEntries(project.adjustmentsOf(element).map((one) => [one.box, one.said]));

describe('what goes on in another box', () => {
  it('is the text of a box, and no image, nothing that is the same on every page and no box at each line', () => {
    expect(goesOn(box('a', { carries: 'element', said: 'e' }))).toEqual({ element: 'e' });
    expect(goesOn(box('a', { carries: 'text' }))).toBe('text');
    expect(goesOn(box('a', { carries: 'notes', byLine: true }))).toBeNull();
    expect(goesOn(box('a', { carries: 'element', said: 'e', same: true }))).toBeNull();
    const image = { ...text('e'), kind: 'picture' as const };
    expect(goesOn(box('a', { carries: 'element', said: 'e', things: [image] }))).toBeNull();
    expect(goesOn(box('a'))).toBeNull();
    expect(goesOn(undefined)).toBeNull();
  });

  it('can go on in a box that is empty or waits, in the first of another text, and never back', () => {
    const from: From = { page: 2, name: 'one', carries: { element: 'bear' } };
    const boxes = [
      box('one', { carries: 'element', said: 'bear' }),
      box('bare'),
      box('line', { height: 1 }),
      box('frame', { carries: 'element', said: '', waits: 'element' }),
      box('ferry', { carries: 'element', said: 'ferry' }),
      box('second', { carries: 'element', said: 'council' }),
      box('head', { carries: 'element', said: 'paper', same: true }),
      box('main', { carries: 'text' }),
      box('three', { carries: 'element', said: 'bear' }),
    ];
    const firsts: Record<string, { page: number; name: string }> = {
      ferry: { page: 2, name: 'ferry' },
      council: { page: 1, name: 'first' },
      paper: { page: 2, name: 'head' },
    };
    const open = (n: number) =>
      openOn(page(n, boxes), from, (element) => firsts[element]).map((one) => one.name);
    expect(open(1)).toEqual([]);
    // One of its own on the same page comes after it then.
    expect(open(2)).toEqual(['bare', 'frame', 'ferry', 'three']);
    expect(open(3)).toEqual(['bare', 'frame']);
  });

  it('comes right after the box it goes on from, or first on a page after', () => {
    expect(orderAfter(['a', 'b', 'c'], 'a', ['d'])).toEqual(['a', 'd', 'b', 'c']);
    expect(orderAfter(['a', 'b', 'c'], 'a', ['c'])).toEqual(['a', 'c', 'b']);
    expect(orderAfter(['a', 'b'], null, ['d', 'e'])).toEqual(['d', 'e', 'a', 'b']);
    expect(orderAfter([], null, ['d'])).toEqual(['d']);
  });
});

describe('a text that goes on', () => {
  it('has the box that is pressed, for its page alone', () => {
    const { project, bear } = setUp();
    const one = box('one', { carries: 'element', said: bear, things: [text(bear)] });
    const map = page(4, [one, box('bare', { x: 200 })], bear);
    const from: From = { page: 1, name: 'before', carries: { element: bear } };
    goOnIn(project, PROJECT, from, { map, box: map.boxes[1], now: ['one'] });
    expect(saidOn(project, bear)).toEqual({
      bare: { carries: { element: bear }, textOrder: 1 },
      one: { textOrder: 2 },
    });
    expect(project.designSaid(PROJECT)).toEqual({});
  });

  it('has it in every box as it is said in the first: its style, and whether its name is printed', () => {
    const { project, bear, ferry } = setUp();
    const main = box('main', { x: 300, carries: 'text', things: [text(ferry)] });
    const map = page(2, [main], ferry);
    const said = { carries: { element: bear }, heading: true, style: { size: 9 }, inner: 0 };
    const name = drawBox(project, PROJECT, map, said)!;
    const one = box(name, { drawn: true, carries: 'element', said: bear });
    const from: From = {
      page: 2,
      name,
      carries: said.carries,
      text: textSaid(project, PROJECT, map, one),
    };
    const next = page(3, [main], ferry);
    const made = goOnDrawn(project, PROJECT, from, { map: next, drawn: { inner: 9 }, now: [] })!;
    expect(drawnBy(project, made)?.said).toMatchObject({
      heading: true,
      style: { size: 9 },
      inner: 9,
    });
    // One of the design, which had another text, says what is as usual where that said it otherwise.
    project.sayDesign(PROJECT, {
      'pages/front/boxes/aside': { carries: { element: ferry }, textStyle: 'quote', anew: false },
    });
    const aside = box('aside', { carries: 'element', said: ferry });
    const there = { ...next, boxes: [main, aside] };
    goOnIn(project, PROJECT, from, { map: there, box: aside, now: [] });
    const at = project.adjustmentsOf(ferry).find((of) => of.box === 'aside');
    expect(at?.said).toEqual({
      carries: { element: bear },
      heading: true,
      style: { size: 9 },
      textStyle: null,
      anew: true,
    });
  });

  it('has all the boxes of another text whose first is pressed, each said where it is kept', () => {
    const { project, bear, ferry } = setUp();
    const start = box('one', { carries: 'element', said: bear, things: [text(bear)] });
    const first = box('ferry', { x: 200, carries: 'element', said: ferry, things: [text(ferry)] });
    const map = page(2, [start, first], bear);
    const later = page(3, [], ferry);
    const drawn = drawBox(
      project,
      PROJECT,
      { ...later, boxes: [first] },
      {
        carries: { element: ferry },
        inner: 0,
      },
    )!;
    // Said of this page alone, it would hold there whatever the design has.
    const spot = { steps: [{ block: 0 }], at: 0 };
    project.adjust(bear, { on: 'box', box: 'ferry', from: spot, said: { carries: 'nothing' } });
    const from: From = { page: 2, name: 'one', carries: { element: bear } };
    const others = [
      { page: 2, name: 'ferry', path: 'pages/front/boxes/ferry', design: 'front' },
      { page: 3, name: drawn, drawn: true },
    ];
    goOnIn(project, PROJECT, from, { map, box: first, now: ['one'], others });
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/front/boxes/ferry/carries': { element: bear },
    });
    expect(drawnBy(project, drawn)?.said.carries).toEqual({ element: bear });
    expect(saidOn(project, bear)).toMatchObject({
      one: { textOrder: 1 },
      ferry: { carries: { element: bear }, textOrder: 2 },
    });
  });

  it('goes on in one that is drawn, which comes after it there', () => {
    const { project, bear, ferry } = setUp();
    const one = box('one', { carries: 'element', said: bear, things: [text(bear)] });
    const two = box('two', { x: 200, carries: 'element', said: bear });
    const main = box('main', { x: 300, carries: 'text', things: [text(ferry)] });
    const map = page(2, [main, one, two], ferry);
    const from: From = { page: 2, name: 'one', carries: { element: bear } };
    const drawn = { inner: 10, width: 80, height: 60 };
    const made = goOnDrawn(project, PROJECT, from, { map, drawn, now: ['one', 'two'] })!;
    expect(drawnBy(project, made)?.said).toMatchObject({
      ...drawn,
      carries: { element: bear },
      textOrder: 2,
    });
    expect(saidOn(project, ferry)).toMatchObject({
      one: { textOrder: 1 },
      two: { textOrder: 3 },
    });
    // The only one on its page says nothing of where it comes.
    const next = goOnDrawn(project, PROJECT, from, {
      map: page(3, [main], ferry),
      drawn,
      now: [],
    })!;
    expect(drawnBy(project, next)?.said).not.toHaveProperty('textOrder');
  });
});
