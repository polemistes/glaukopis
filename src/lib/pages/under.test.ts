import { describe, expect, it } from 'vitest';
import type { MapBox, MapLine, MapThing, PageMap } from '$lib/api/pages';
import { tableAt } from './fixtures';
import { cameFrom, facingAt, firstUnder, inTable, under } from './under';

/** A line of words of 40 points with a space of 10 between them, from a place in the text. */
const line = (x: number, y: number, from: number, words: number): MapLine => ({
  x,
  y,
  base: y + 9,
  width: words * 50 - 10,
  height: 12,
  words: Array.from({ length: words }, (_, i) => [x + i * 50, 40, from + i * 6, from + i * 6 + 5]),
});
const text = (block: number, y: number, lines: MapLine[], more: Partial<MapThing> = {}) =>
  ({
    kind: 'text',
    place: { element: 'a', steps: [{ block }] },
    style: 'text',
    x: 100,
    y,
    width: 300,
    height: lines.length * 14 + 10,
    lines,
    ...more,
  }) satisfies MapThing;
const box = (things: MapThing[], more: Partial<MapBox> = {}): MapBox => ({
  name: 'text',
  carries: 'text',
  x: 100,
  y: 100,
  width: 300,
  height: 400,
  things,
  ...more,
});
/** A box with an element that is an image and nothing else, which fills it. */
const imageBox = (
  name: string,
  rect: { x: number; y: number; width: number; height: number },
): MapBox => {
  const place = { element: name, steps: [{ block: 0 }] };
  const things: MapThing[] = [{ kind: 'picture', place, style: 'figure', ...rect }];
  return { ...box(things), name, carries: 'element', said: name, ...rect };
};
const page = (...boxes: MapBox[]): PageMap => ({
  number: 1,
  stamp: 1,
  left: false,
  boxes,
});

const paragraph = text(0, 100, [line(100, 100, 0, 6), line(100, 114, 36, 3)]);

describe('what stands under a point of a page', () => {
  it('is the picture that a text goes round, and what is said of it, and not that text', () => {
    const round = text(
      0,
      100,
      [line(100, 100, 0, 2), line(100, 114, 12, 2), line(100, 170, 24, 6)],
      {
        height: 90,
      },
    );
    const picture = {
      ...text(1, 100, []),
      kind: 'picture' as const,
      x: 220,
      width: 150,
      height: 40,
    };
    const { lines: _, ...shown } = picture;
    const caption = text(1, 144, [line(220, 144, 0, 2)], {
      x: 220,
      width: 150,
      height: 14,
    });
    for (const things of [
      [shown, caption, round],
      [round, shown, caption],
    ]) {
      const map = page(box(things));
      expect(under(map, 300, 120)?.thing?.kind).toBe('picture');
      expect(under(map, 240, 150)?.thing).toBe(caption);
      expect(under(map, 110, 120)?.thing?.kind).toBe('text');
      expect(under(map, 250, 176)?.thing?.kind).toBe('text');
    }
  });

  it('is found inwards: the box, the thing, the line and the word', () => {
    const way = under(page(box([paragraph])), 160, 105);
    expect(way?.box.name).toBe('text');
    expect(way?.thing).toBe(paragraph);
    expect(way?.line).toBe(paragraph.lines[0]);
    expect(way?.word).toEqual([150, 40, 6, 11]);
    expect(cameFrom(way)).toEqual({
      spot: { element: 'a', steps: [{ block: 0 }], at: 6 },
      to: 11,
    });
  });

  it('is the nearest word beside a word, at the height of the line', () => {
    const map = page(box([paragraph]));
    // Between two words, nearer to the second; and after the end of a short last line.
    expect(under(map, 147, 105)?.word?.[2]).toBe(6);
    expect(under(map, 390, 120)?.word?.[2]).toBe(48);
    // Between two lines, the nearer.
    expect(under(map, 110, 112.5)?.line).toBe(paragraph.lines[0]);
  });

  it('is no word under the last line, nor in the margin', () => {
    const map = page(box([paragraph]));
    const below = under(map, 110, 132);
    expect(below?.thing).toBe(paragraph);
    expect(below?.line).toBeUndefined();
    expect(cameFrom(below)).toBeNull();
    expect(cameFrom(under(map, 110, 300))).toBeNull();
    expect(under(map, 110, 300)?.box.name).toBe('text');
    expect(under(map, 20, 105)).toBeNull();
  });

  it('is the line at that height beside a text that is set in', () => {
    const quote = text(1, 200, [line(140, 200, 0, 4)], { x: 140, width: 200 });
    const way = under(page(box([paragraph, quote])), 105, 206);
    expect(way?.thing).toBe(quote);
    expect(way?.word?.[2]).toBe(0);
  });

  it('is the picture on a picture, also where text goes round it', () => {
    const picture: MapThing = {
      kind: 'picture',
      place: { element: 'a', steps: [{ block: 1 }] },
      style: 'figure',
      x: 200,
      y: 100,
      width: 100,
      height: 80,
    };
    const way = under(page(box([paragraph, picture])), 250, 105);
    expect(way?.thing).toBe(picture);
    expect(cameFrom(way)).toEqual({ spot: { element: 'a', steps: [{ block: 1 }], at: 0 }, to: 0 });
  });

  it('is what is in front, and through a box that has nothing there what is behind it', () => {
    const note = text(7, 100, [line(100, 100, 0, 2)]);
    const front = box([note], { name: 'margin', height: 100 });
    expect(under(page(box([paragraph]), front), 110, 105)?.thing).toBe(note);
    const ground = box([], { name: 'ground', carries: 'nothing' });
    expect(under(page(box([paragraph]), ground), 110, 105)?.thing).toBe(paragraph);
    // Where none has anything, the one in front.
    expect(under(page(box([paragraph]), ground), 110, 400)?.box.name).toBe('ground');
  });

  it('is the words of a box that the running text goes round, though the room of a paragraph covers it', () => {
    const heading = text(0, 100, [line(310, 100, 0, 1)], {
      place: { element: 'b', steps: ['name'] },
      x: 310,
      width: 80,
    });
    const drawn = box([heading], {
      name: 'drawn',
      carries: 'element',
      x: 305,
      y: 95,
      width: 90,
      height: 40,
    });
    // The running text comes after it in the map, and its lines stop short of it.
    const round = text(0, 100, [line(100, 100, 0, 4), line(100, 114, 24, 4)]);
    const map = page(drawn, box([round]));
    expect(under(map, 320, 105)?.thing).toBe(heading);
    expect(under(map, 120, 105)?.thing).toBe(round);
  });

  it('is an empty box that lies over a text, and not the line beside it; and a line, from near it', () => {
    const quote = text(1, 200, [line(140, 200, 0, 4)], { x: 140, width: 200 });
    const drawn = box([], {
      name: 'drawn',
      carries: 'nothing',
      x: 350,
      y: 190,
      width: 40,
      height: 40,
    });
    expect(under(page(box([paragraph, quote]), drawn), 370, 206)?.box.name).toBe('drawn');
    // Where no box is in front, the line beside the text that is set in, as before.
    expect(under(page(box([paragraph, quote]), drawn), 105, 206)?.thing).toBe(quote);
    const rule = box([], {
      name: 'rule',
      carries: 'nothing',
      x: 120,
      y: 450,
      width: 200,
      height: 1,
    });
    expect(under(page(box([paragraph]), rule), 200, 451.8)?.box.name).toBe('rule');
    expect(under(page(box([paragraph]), rule), 200, 455)?.box.name).toBe('text');
  });

  it('is an empty box in the middle of a paragraph, which the lines go round, and not the paragraph', () => {
    // The lines stand at the left of it, and the room of the paragraph covers it.
    const round = text(
      0,
      100,
      [0, 1, 2, 3].map((n) => line(100, 100 + n * 14, n * 18, 3)),
    );
    const drawn = box([], {
      name: 'drawn',
      carries: 'nothing',
      drawn: true,
      x: 260,
      y: 105,
      width: 100,
      height: 40,
    });
    // In front of the text, and behind it, as a box drawn on a page stands in the map.
    for (const map of [page(box([round]), drawn), page(drawn, box([round]))]) {
      expect(under(map, 300, 120)?.box.name).toBe('drawn');
      expect(under(map, 300, 120)?.thing).toBeUndefined();
      expect(under(map, 120, 115)?.thing).toBe(round);
    }
    // A ground that the lines go over is not taken between two of them: the paragraph is.
    const ground = box([], { name: 'ground', carries: 'nothing' });
    expect(under(page(box([round]), ground), 120, 113)?.thing).toBe(round);
  });

  it('is an empty box that lies in front of a picture, an image or a table, and not what it covers', () => {
    const drawn = box([], {
      name: 'drawn',
      carries: 'nothing',
      drawn: true,
      x: 150,
      y: 150,
      width: 100,
      height: 60,
    });
    const image = imageBox('image', { x: 0, y: 0, width: 500, height: 400 });
    expect(under(page(image, drawn), 200, 180)?.box.name).toBe('drawn');
    // Beside it the image, and behind the image the box is covered.
    expect(under(page(image, drawn), 100, 100)?.box.name).toBe('image');
    expect(under(page(drawn, image), 200, 180)?.box.name).toBe('image');
    const picture: MapThing = {
      kind: 'picture',
      place: { element: 'a', steps: [{ block: 1 }] },
      style: 'figure',
      x: 100,
      y: 100,
      width: 300,
      height: 200,
    };
    expect(under(page(box([picture]), drawn), 200, 180)?.box.name).toBe('drawn');
    expect(under(page(box([picture]), drawn), 120, 120)?.thing).toBe(picture);
    expect(under(page(box(tableAt(150), { x: 50 }), drawn), 200, 160)?.box.name).toBe('drawn');
    expect(under(page(box(tableAt(150), { x: 50 }), drawn), 60, 160)?.table).toBeDefined();
  });

  it('is found in a box that is turned, and in a thing turned within it', () => {
    // Turned a quarter about its middle, (250, 300): what was at the left end of the first line is at the right.
    const turned = page(box([paragraph], { turn: 90 }));
    const at = (x: number, y: number): [number, number] => [250 - (y - 300), 300 + (x - 250)];
    expect(under(turned, ...at(160, 105))?.word?.[2]).toBe(6);
    expect(under(turned, ...at(390, 120))?.word?.[2]).toBe(48);
    // Lying down, it takes of the page what it did not, and gives what it had.
    expect(under(turned, 60, 300)?.box).toBeDefined();
    expect(under(turned, 110, 110)).toBeNull();

    const twice = { ...paragraph, turn: 180 };
    const within = page(box([twice]));
    // Half round about the middle of the paragraph, (250, 119).
    expect(under(within, 500 - 160, 238 - 105)?.word?.[2]).toBe(6);
  });
});

describe('an image in a box of its own', () => {
  const behind = imageBox('behind', { x: 0, y: 0, width: 500, height: 700 });
  const mark = imageBox('mark', { x: 100, y: 100, width: 60, height: 60 });
  const map = page(behind, box([paragraph]), mark);

  it('is what is there where nothing stands before it', () => {
    const at = (x: number, y: number) => under(map, x, y)?.box.name;
    // In the margin, where the text has ended, and before the text.
    expect([at(20, 300), at(200, 400), at(110, 110)]).toEqual(['behind', 'behind', 'mark']);
    expect(under(map, 220, 105)?.thing).toBe(paragraph);
  });
});

describe('a table', () => {
  const things = tableAt(200);
  const caption = text(1, 180, [line(50, 180, 0, 2)]);
  const map = page(box([caption, ...things], { x: 50 }));

  it('has its text and its cells under the pointer, each with the cell it is in', () => {
    const way = under(map, 160, 212);
    expect([way?.table, way?.cell?.at, way?.thing]).toEqual([things[0], [0, 1], things[2]]);
    expect(way?.word).toEqual([155, 40, 0, 5]);
    expect(under(map, 60, 186)?.thing).toBe(caption);
    expect(under(map, 60, 186)?.table).toBeUndefined();
    const empty = under(map, 200, 236);
    expect([empty?.thing, empty?.cell?.at]).toEqual([undefined, [1, 1]]);
    expect(inTable(map.boxes[0], caption)).toBeNull();
  });

  it('leads back to the text in a cell, to the beginning of an empty one, and to itself', () => {
    const cell = (row: number, n: number) => [{ block: 2 }, { cell: [row, n] }, { block: 0 }];
    expect(cameFrom(under(map, 60, 236))).toEqual({
      spot: { element: 'a', steps: cell(1, 0), at: 0 },
      to: 5,
    });
    expect(cameFrom(under(map, 200, 236))).toEqual({
      spot: { element: 'a', steps: cell(1, 1), at: 0 },
      to: 0,
    });
    const bare = { ...things[0], cells: [] };
    expect(cameFrom(under(page(box([bare], { x: 50 })), 60, 206))).toEqual({
      spot: { element: 'a', steps: [{ block: 2 }], at: 0 },
      to: 0,
    });
  });

  it('is read by what is in its cells', () => {
    expect(firstUnder(page(box(things)), 0)).toMatchObject({
      steps: [{ block: 2 }, { cell: [0, 0] }, { block: 0 }],
    });
  });
});

describe('where one reads', () => {
  const map = page(
    box([text(9, 60, [line(100, 60, 0, 2)])], { name: 'head', carries: 'element', y: 60 }),
    box([paragraph, text(1, 140, [line(100, 140, 0, 6)])]),
  );
  it('is the first letter of the running text at the top of what is in view', () => {
    expect(firstUnder(map, 0)).toEqual({ element: 'a', steps: [{ block: 0 }], at: 0 });
    expect(firstUnder(map, 113)).toEqual({ element: 'a', steps: [{ block: 0 }], at: 36 });
    expect(firstUnder(map, 135)).toEqual({ element: 'a', steps: [{ block: 1 }], at: 0 });
    expect(firstUnder(map, 600)).toBeNull();
    // And of the texts in boxes of their own that which the page has alone.
    const own = { name: 'own', carries: 'element' as const, same: false };
    const texts = page(
      box([text(8, 60, [line(100, 60, 0, 1)])], { ...own, name: 'number', same: true }),
      box([paragraph], own),
    );
    expect(firstUnder(texts, 0)).toEqual({ element: 'a', steps: [{ block: 0 }], at: 0 });
    // A footer is the same on every page, and what stands beside the text is not.
    const things = [text(2, 600, [line(100, 600, 4, 2)])];
    const with_ = (more: Partial<MapBox>) =>
      page(...map.boxes, box(things, { name: 'foot', carries: 'element', y: 600, ...more }));
    expect(firstUnder(with_({}), 600)).toEqual({ element: 'a', steps: [{ block: 2 }], at: 4 });
    expect(firstUnder(with_({ same: true }), 600)).toBeNull();
  });
});

describe('what lies across two pages that face each other', () => {
  // A picture of the page at the left, from its left edge past the spine to the edge of this page, which is 300 wide.
  const picture = {
    ...text(1, 0, []),
    place: { element: 'f', steps: [{ block: 0 }] },
    kind: 'picture' as const,
    x: -9,
    y: -9,
    width: 618,
    height: 160,
  };
  const across = box([picture], {
    name: 'picture',
    carries: 'figure',
    x: -9,
    y: -9,
    width: 618,
    height: 160,
  });
  const map: PageMap = {
    ...page(box([text(0, 200, [line(30, 200, 0, 4)])], { x: 30, y: 200, width: 240, height: 70 })),
    number: 5,
    facing: { page: 4, left: 300, boxes: [across] },
  };

  it('is found on its own page by where it stands there', () => {
    expect(facingAt(map, 100, 50)).toEqual({ page: 4, x: 400, y: 50 });
  });

  it('and not where this page has something of its own', () => {
    expect(facingAt(map, 40, 205)).toBeNull();
    expect(facingAt(map, 100, 180)).toBeNull();
    expect(facingAt({ ...map, facing: undefined }, 100, 50)).toBeNull();
  });
});
