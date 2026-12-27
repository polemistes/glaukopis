/**
 * What clicks on a page take, by its map: what is there, however it was drawn and whatever lies
 * over or under it, can be taken. Each was found by the owner as something that could not be.
 */

import { describe, expect, it } from 'vitest';
import type { MapBox, MapLine, MapSign, MapThing, MapWord, PageMap } from '$lib/api/pages';
import { lineOf, tableAt } from './fixtures';
import { holderOf, inwards, renewed, same, thereOn, waysAt, type Way } from './ways';

/** The way to what is in front at a point. */
const wayAt = (map: PageMap, x: number, y: number) => waysAt(map, x, y)[0];

const text = (lines: MapLine[], more: Partial<MapThing> = {}): MapThing => ({
  kind: 'text',
  place: { element: 'a', steps: [{ block: 0 }] },
  style: 'text',
  x: 100,
  y: 100,
  width: 300,
  height: lines.length * 14 + 10,
  lines,
  ...more,
});
/** A picture or a formula of the text. */
const whole = (kind: 'picture' | 'formula', x: number, y: number): MapThing => ({
  kind,
  place: { element: 'a', steps: [{ block: 1 }] },
  style: 'figure',
  x,
  y,
  width: 100,
  height: 80,
});
const box = (name: string, more: Partial<MapBox> = {}): MapBox => ({
  name,
  carries: 'nothing',
  x: 100,
  y: 100,
  width: 300,
  height: 400,
  things: [],
  ...more,
});
const running = (...things: MapThing[]) => box('text', { carries: 'text', things });
/** The boxes of a page, what is in front last. */
const page = (...boxes: MapBox[]): PageMap => ({ number: 1, stamp: 1, left: false, boxes });

/** What clicks at a point take, one after another, until the innermost is taken, which stays. */
function clicks(map: PageMap, x: number, y: number): Way[] {
  const out: Way[] = [];
  for (let taken: Way | null = null; ;) {
    const next = inwards(taken, wayAt(map, x, y));
    if (same(next, taken)) return out;
    out.push((taken = next));
  }
}
const first = (map: PageMap, x: number, y: number) => clicks(map, x, y)[0];
const last = (map: PageMap, x: number, y: number) => clicks(map, x, y).at(-1)!;

describe('a click takes', () => {
  it('a box in the middle of a paragraph whose lines go round it, in front of the text and behind it', () => {
    // The lines stand at the left of it, and the room of the paragraph covers it.
    const round = running(text([0, 1, 2, 3].map((n) => lineOf(100, 100 + n * 14, n * 18, 3))));
    const drawn = box('drawn', { drawn: true, x: 260, y: 105, width: 100, height: 40 });
    for (const map of [page(round, drawn), page(drawn, round)]) {
      expect(clicks(map, 300, 120)).toEqual([{ page: 1, box: { name: 'drawn', nth: 0 } }]);
      expect(last(map, 120, 118)).toMatchObject({ box: { name: 'text' }, thing: { kind: 'text' } });
    }
  });

  it('a box that holds an image, a table or a formula by itself, and then what it holds', () => {
    const [table] = tableAt(200);
    const inIt = [whole('picture', 120, 200), whole('formula', 120, 200), table];
    for (const thing of inIt) {
      const held = box('held', { carries: 'figure', ...thing, things: [thing] });
      const [one, two] = clicks(page(running(), held), 122, 202);
      expect([one.box?.name, one.thing, one.table]).toEqual(['held', undefined, undefined]);
      expect((two.thing ?? two.table)?.kind).toBe(thing.kind);
    }
  });

  it('an empty box in front of an image, a table or a formula, and not what it covers', () => {
    const drawn = box('drawn', { drawn: true, x: 150, y: 150, width: 100, height: 60 });
    const poster = box('image', {
      carries: 'element',
      things: [{ ...whole('picture', 0, 0), width: 500, height: 400 }],
      x: 0,
      y: 0,
      width: 500,
      height: 400,
    });
    const held = box('held', { carries: 'figure', things: [whole('picture', 100, 100)] });
    const behind = [
      poster,
      held,
      running(whole('picture', 140, 130)),
      running(whole('formula', 140, 130)),
      running(...tableAt(140)),
    ];
    for (const one of behind) {
      expect(first(page(one, drawn), 180, 170).box?.name).toBe('drawn');
      // Beside it what is behind it, and where that is in front it covers the box.
      expect(first(page(one, drawn), 145, 145).box?.name).toBe(one.name);
      expect(first(page(drawn, one), 180, 170).box?.name).toBe(one.name);
    }
    // Two in front of each other, the one in front.
    const over = box('over', { drawn: true, x: 160, y: 160, width: 40, height: 40 });
    expect(first(page(poster, drawn, over), 180, 170).box?.name).toBe('over');
    expect(first(page(poster, over, drawn), 180, 170).box?.name).toBe('drawn');
  });

  it('the number of a name by itself, and the words of the name without it', () => {
    const line = lineOf(100, 100, 0, 3);
    // The program wrote the first of its words, and it came from no letter.
    const words = line.words.map(([x, wide, from, to], i): MapWord =>
      i ? [x, wide, from - 6, to - 6] : [x, wide, 0, 0],
    );
    const name = text([{ ...line, words }], {
      place: { element: 'a', steps: ['name'] },
      style: 'heading',
    });
    const map = page(running(name));
    expect(last(map, 110, 105)).toMatchObject({
      thing: { place: { element: 'a', steps: ['number'] }, style: 'heading-sign' },
    });
    expect(last(map, 160, 105)).toMatchObject({
      thing: { place: { element: 'a', steps: ['name'] } },
    });
  });

  it('a note or a point of a list, and then its number or its sign, and of a text the number of a note in it', () => {
    const line = lineOf(100, 100, 0, 4);
    // The program wrote the first word, and the third is of the letter that a note stands at.
    const words = line.words.map(([x, wide, from, to], i): MapWord =>
      i === 0 ? [x, wide, 0, 0] : i === 2 ? [x, wide, 30, 31] : [x, wide, from, to],
    );
    const signs: MapSign[] = [
      { style: 'item-sign', from: 0, to: 0, on: [[0, 0, 1]] },
      { style: 'note-call', from: 30, to: 31, on: [[0, 2, 3]] },
    ];
    const map = page(running(text([{ ...line, words }], { style: 'item-2', signs })));
    const size = { width: 500, height: 600 };
    for (const [x, sign, at] of [
      [110, signs[0], 100],
      [220, signs[1], 200],
    ] as const) {
      const [one, two, three, ...more] = clicks(map, x, 105);
      expect([one.thing, two.thing?.style, two.sign, three.sign]).toEqual([
        undefined,
        'item-2',
        undefined,
        sign,
      ]);
      expect(more).toEqual([]);
      expect(thereOn(three, map, size).map(({ area }) => area)).toEqual([
        { x: at, y: 100, width: 40, height: 12 },
      ]);
      // It is found again where the pages have been made anew, and else what it was in.
      expect(renewed(three, map, size)).toEqual(three);
      const without = page(running(text([{ ...line, words }], { style: 'item-2' })));
      expect(renewed(three, without, size)).toEqual(two);
      expect(holderOf(three)).toEqual(one);
    }
    // Beside them the text and no more.
    expect(last(map, 160, 105).sign).toBeUndefined();
  });

  it('the words behind an empty box, which are seen through it', () => {
    const map = page(running(text([lineOf(100, 100, 0, 6)])), box('ground', { height: 400 }));
    expect(last(map, 160, 105)).toMatchObject({ box: { name: 'text' }, thing: { kind: 'text' } });
    // Where no word is, the box that is in front.
    expect(first(map, 160, 400).box?.name).toBe('ground');
  });

  it('the words of a box that the text goes round, though the room of a paragraph covers it', () => {
    const heading = text([lineOf(310, 100, 0, 1)], {
      place: { element: 'b', steps: ['name'] },
      x: 310,
      width: 80,
    });
    const drawn = box('drawn', {
      carries: 'element',
      ...{ x: 305, y: 95, width: 90, height: 40 },
      things: [heading],
    });
    const map = page(drawn, running(text([lineOf(100, 100, 0, 4), lineOf(100, 114, 24, 4)])));
    expect(last(map, 320, 105)).toMatchObject({
      box: { name: 'drawn' },
      thing: { place: { element: 'b' } },
    });
    expect(last(map, 120, 105)).toMatchObject({
      box: { name: 'text' },
      thing: { place: { element: 'a' } },
    });
  });
});
