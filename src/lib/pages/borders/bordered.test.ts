import { describe, expect, it } from 'vitest';
import type { PageMap } from '$lib/api/pages';
import { bordersOf } from './borders';

const map: Pick<PageMap, 'boxes' | 'empty'> = {
  boxes: [
    { name: 'text', carries: 'text', x: 50, y: 60, width: 300, height: 500, things: [] },
    {
      name: 'number',
      carries: 'element',
      x: 50,
      y: 580,
      width: 300,
      height: 12,
      turn: 90,
      things: [],
    },
  ],
  empty: [{ name: 'head', x: 50, y: 30, width: 300, height: 14 }],
};

describe('the borders of the boxes of a page', () => {
  it('are of every box, those that show nothing too, each where it stands and as it is turned', () => {
    expect(bordersOf(map)).toEqual([
      { name: 'text', x: 50, y: 60, width: 300, height: 500, turn: 0, empty: false },
      { name: 'number', x: 50, y: 580, width: 300, height: 12, turn: 90, empty: false },
      { name: 'head', x: 50, y: 30, width: 300, height: 14, turn: 0, empty: true },
    ]);
  });

  it('are those of the boxes alone where the map tells of none that shows nothing', () => {
    expect(bordersOf({ boxes: map.boxes }).map((border) => border.name)).toEqual([
      'text',
      'number',
    ]);
  });

  it('leave out a box that has no size either way', () => {
    const none = { name: 'gone', x: 0, y: 0, width: 0, height: 0 };
    expect(bordersOf({ boxes: [], empty: [none] })).toEqual([]);
  });
});
