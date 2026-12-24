import { describe, expect, it } from 'vitest';
import type { MapBox, PageMap } from '$lib/api/pages';
import { ordersFor, ordersToEnd } from './pile';

/** A page with boxes of some orders, given from back to front. */
const page = (...boxes: [name: string, order: number][]): PageMap => ({
  number: 1,
  stamp: 1,
  left: false,
  boxes: boxes.map(([name, order]): MapBox => ({
    ...{ name, order, carries: 'nothing', things: [] },
    ...{ x: 0, y: 0, width: 10, height: 10 },
  })),
});
/** The names of the boxes from back to front, once some have got other orders, as the engine puts them. */
const pile = (map: PageMap, orders: Map<string, number>) =>
  map.boxes
    .map(({ name, order = 0 }) => ({ name, order: orders.get(name) ?? order }))
    .sort((a, b) => a.order - b.order || (a.name < b.name ? -1 : 1))
    .map(({ name }) => name)
    .join(' ');

describe('a box brought in front of another, or behind it', () => {
  const map = page(['head', 0], ['number', 0], ['text', 0], ['a', 1], ['b', 2], ['c', 5]);
  const put = (name: string, beside: string, behind: boolean) => {
    const orders = ordersFor(map, name, beside, behind);
    return [pile(map, orders), Object.fromEntries(orders)];
  };

  it('is said a number between the two, or past the last, and nothing is said of the others', () => {
    expect(put('a', 'b', false)).toEqual(['head number text b a c', { a: 3 }]);
    expect(put('b', 'c', false)).toEqual(['head number text a c b', { b: 6 }]);
    expect(put('text', 'c', false)).toEqual(['head number a b c text', { text: 6 }]);
    expect(put('b', 'head', true)).toEqual(['b head number text a c', { b: -1 }]);
  });

  it('moves no more of the others than it must where there is no number between them', () => {
    expect(put('c', 'b', true)).toEqual(['head number text a c b', { c: 2, b: 3 }]);
    expect(put('b', 'a', true)).toEqual(['head number text b a c', { b: 1, a: 2 }]);
    // Of those that say nothing the ones behind it, since they are fewer.
    expect(put('c', 'head', false)).toEqual(['head c number text a b', { c: -1, head: -2 }]);
  });

  it('is said nothing where it lies there already, or one of the two is not there', () => {
    expect(put('a', 'text', false)[1]).toEqual({});
    expect(put('a', 'b', true)[1]).toEqual({});
    expect(put('a', 'gone', true)[1]).toEqual({});
    expect(put('gone', 'a', true)[1]).toEqual({});
  });
});

describe('boxes brought in front of all others, or behind them', () => {
  const map = page(['text', 0], ['a', 1], ['b', 2], ['c', 5]);
  const bring = (names: string[], front: boolean) => pile(map, ordersToEnd(map, names, front));

  it('are there, in the order that they had among each other', () => {
    expect(bring(['a'], true)).toBe('text b c a');
    expect(bring(['b', 'text'], true)).toBe('a c text b');
    expect(bring(['c'], false)).toBe('c text a b');
    expect(bring(['c', 'b'], false)).toBe('b c text a');
  });

  it('are said nothing where they are there already', () => {
    expect(ordersToEnd(map, ['c'], true).size).toBe(0);
    expect(ordersToEnd(map, ['c', 'b'], true).size).toBe(0);
    expect(ordersToEnd(map, ['text'], false).size).toBe(0);
    expect(ordersToEnd(map, ['gone'], false).size).toBe(0);
  });
});
