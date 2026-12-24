import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap } from '$lib/api/pages';
import { boxesRound, isBare } from './drawn-round.svelte';
import { lineOf } from './fixtures';

const box = (name: string, more: Partial<MapBox> = {}): MapBox => ({
  name,
  carries: 'nothing',
  x: 50,
  y: 50,
  width: 300,
  height: 450,
  things: [],
  ...more,
});
const paragraph: MapThing = {
  kind: 'text',
  place: { element: 'a', steps: [{ block: 0 }] },
  style: 'text',
  ...{ x: 50, y: 50, width: 300, height: 14 },
  lines: [lineOf(50, 50, 0, 6)],
};
const map: PageMap = {
  number: 2,
  stamp: 1,
  left: false,
  boxes: [
    box('head', { carries: 'element', same: true, y: 20, height: 12 }),
    box('text', { carries: 'text', things: [paragraph] }),
    box('notes', { carries: 'notes', byLine: true, x: 360, width: 30 }),
    box('one', { drawn: true, y: 200, width: 100, height: 40 }),
    box('two', { carries: 'element', x: 200, y: 200, width: 100, height: 20, turn: 90 }),
  ],
};

describe('drawing round boxes', () => {
  it('takes all that the frame touches, where it stands as it is turned', () => {
    const round = (x: number, y: number, width: number, height: number) =>
      boxesRound(map, { x, y, width, height }).map((way) => way.box!.name);
    expect(round(0, 0, 400, 600)).toEqual(['one', 'two']);
    expect(round(0, 0, 60, 210)).toEqual(['one']);
    // It lies from 200 to 300, and turned stands from 240 to 260, and from 160 to 260.
    expect(round(245, 150, 10, 15)).toEqual(['two']);
    expect(round(205, 200, 20, 20)).toEqual([]);
    expect(boxesRound(map, { x: 0, y: 0, width: 400, height: 600 })[0].page).toBe(2);
  });

  it('begins where no box is, and where the running text has nothing', () => {
    expect(isBare(map, 20, 300)).toBe(true);
    expect(isBare(map, 200, 400)).toBe(true);
    expect(isBare(map, 60, 56)).toBe(false);
    expect(isBare(map, 60, 220)).toBe(false);
    // What reaches over from the page that faces it is of that.
    const across = box('across', { carries: 'element', x: 300, y: 0, width: 330, height: 40 });
    const facing = { page: 1, left: 400, boxes: [across] };
    expect(isBare({ ...map, facing }, 20, 10)).toBe(false);
  });
});
