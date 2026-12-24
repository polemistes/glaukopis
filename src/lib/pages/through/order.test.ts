import { describe, expect, it } from 'vitest';
import type { MapBox, PageMap } from '$lib/api/pages';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';
import { drawBox, drawnBy } from '../drawn-boxes';
import type { Kept } from './all-boxes';
import {
  boxKey,
  orderSaid,
  press,
  pressable,
  runningNumbered,
  runningOn,
  sayOrder,
  shownNumbers,
} from './order';

const box = (name: string, more: Partial<MapBox> = {}): MapBox => ({
  name,
  carries: 'text',
  path: `pages/text/boxes/${name}`,
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  things: [],
  ...more,
});
const page = (boxes: MapBox[]): PageMap => ({
  number: 5,
  stamp: 1,
  left: false,
  design: 'magazine',
  boxes,
});

describe('the boxes of the running text on a page', () => {
  const map = page([
    box('left'),
    box('number', { carries: 'element' }),
    box('right', { drawn: true }),
    box('notes', { byLine: true }),
    box('low'),
  ]);

  it('are those that carry it', () => {
    expect(runningOn(map).map((b) => b.name)).toEqual(['left', 'right', 'low']);
  });

  it('are numbered as they are drawn, where nothing is said of where each comes', () => {
    const numbered = runningNumbered(map, [{}, {}, {}]);
    expect(numbered.map((b) => [b.name, b.number])).toEqual([
      ['left', 1],
      ['right', 2],
      ['low', 3],
    ]);
    expect(numbered[1]).toMatchObject({ page: 5, drawn: true, design: 'magazine', width: 100 });
  });

  it('are numbered as each says it comes, by its own order where the text has none', () => {
    const numbered = runningNumbered(map, [{ textOrder: 3 }, { order: 1 }, { textOrder: 2 }]);
    expect(numbered.map((b) => b.name)).toEqual(['right', 'low', 'left']);
  });
});

describe('another order, pressed', () => {
  const at = (page: number, name: string) => ({ page, name });
  const [a, b, c, d] = [at(4, 'a'), at(5, 'b'), at(5, 'c'), at(6, 'd')];

  it('goes through the pages in their order: a box on an earlier page is not pressed', () => {
    expect(pressable([], a)).toBe(true);
    expect(pressable([b], c)).toBe(true);
    expect(pressable([b], a)).toBe(false);
    expect(press([b], a)).toEqual([b]);
    expect(press([a, c], b)).toEqual([a, c, b]);
  });

  it('takes a box that was pressed out again, with those after it', () => {
    expect(press([a, c, b, d], c)).toEqual([a]);
  });

  it('shows those pressed by their numbers, and the others by none', () => {
    expect(shownNumbers([a, b, c, d], [a, c])).toEqual([1, null, 2, null]);
  });

  it('is an order of each page where something was pressed, the rest after what was', () => {
    const boxes: Kept[] = [a, b, c, at(5, 'e'), d];
    const order = orderSaid(boxes, [a, c]);
    expect([...order]).toEqual([
      [boxKey(a), 1],
      [boxKey(c), 1],
      [boxKey(b), 2],
      ['5 e', 3],
    ]);
  });
});

describe('the order said where each box is kept', () => {
  function project() {
    const p = new Project(null);
    p.begin('The North');
    const id = p.addChild(PROJECT, { title: 'The aurora', body: 'It shimmers.' })!;
    const map: PageMap = {
      number: 5,
      stamp: 1,
      left: false,
      design: 'magazine',
      margins: { inner: 50, outer: 40, top: 60, foot: 70 },
      from: { element: id, steps: [{ block: 0 }], at: 0 },
      boxes: [],
    };
    return { p, map };
  }

  it('is said of a box that was drawn in itself, and of one of the design by its path', () => {
    const { p, map } = project();
    const drawn = drawBox(p, PROJECT, map, { carries: 'text', inner: 0, top: 0, width: 50 })!;
    const boxes: Kept[] = [
      { page: 5, name: 'main', path: 'pages/text/boxes/main', design: 'magazine' },
      { page: 5, name: drawn, drawn: true, design: 'magazine' },
    ];
    sayOrder(p, PROJECT, boxes, orderSaid(boxes, [boxes[1]]));
    expect(drawnBy(p, drawn)!.said.textOrder).toBe(1);
    expect(p.designSaid(PROJECT)).toEqual({ 'pages/magazine/boxes/main/textOrder': 2 });
    // In the order of the pages again, nothing is said of it.
    sayOrder(p, PROJECT, boxes, null);
    expect('textOrder' in drawnBy(p, drawn)!.said).toBe(false);
    expect(p.designSaid(PROJECT)).toEqual({});
  });
});
