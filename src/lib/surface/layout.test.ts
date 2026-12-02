import { describe, expect, it } from 'vitest';
import {
  APART,
  CARD_HEIGHT,
  CARD_WIDTH,
  countUnder,
  FRAME_HEAD,
  FRAME_HEIGHT,
  FRAME_PAD,
  FRAME_WIDTH,
  framesAsLaid,
  inLines,
  laySurface,
  LINE,
  nextFramePlace,
  PILE,
  placeBeside,
  readOrder,
  spreadPlaces,
  STACK_FOOT,
  STACK_HEAD,
  STACK_HEIGHT,
  STACK_WIDTH,
  stackHeight,
  type Point,
  type SurfaceSource,
} from './layout';

/** A tree by what stands under each: a chapter of three sections, the second with two parts. */
const TREE: Record<string, string[]> = {
  book: ['one', 'two', 'note'],
  one: ['s1', 's2', 's3'],
  s2: ['p1', 'p2'],
  two: [],
  note: [],
};

function source(
  places: Record<string, Record<string, Point>> = {},
  more: Partial<SurfaceSource> = {},
  tree = TREE,
): SurfaceSource {
  return {
    at: 'book',
    under: (id) => tree[id] ?? [],
    placed: (on, id) => places[on]?.[id] ?? null,
    ...more,
  };
}

describe('the surface of an element', () => {
  it('lays nothing out of what has no place: it waits in the pile at the top left corner, in the order of the tree', () => {
    const laid = laySurface(source());
    expect(laid.things).toEqual([]);
    expect(laid.piles).toEqual([
      {
        frame: null,
        at: { x: 0, y: 0 },
        width: STACK_WIDTH,
        height: stackHeight(3),
        holds: TREE.book,
      },
    ]);
  });

  it('lays what is placed where it is, a card of the usual size, a stack with how many it holds', () => {
    const laid = laySurface(source({ book: { one: { x: 300, y: 40 }, two: { x: 10, y: 400 } } }));
    expect(laid.things.map((t) => [t.id, t.at, t.width, t.height, t.stack, t.count])).toEqual([
      ['one', { x: 300, y: 40 }, STACK_WIDTH, stackHeight(3), true, 5],
      ['two', { x: 10, y: 400 }, CARD_WIDTH, CARD_HEIGHT, false, 0],
    ]);
    expect(laid.things[0].holds).toEqual(['s1', 's2', 's3']);
    expect(laid.piles[0].holds).toEqual(['note']);
  });

  it('gives a card or a stack the size the writer gave it, and a stack no higher than the usual however many it holds', () => {
    const many = { book: Array.from({ length: 1000 }, (_, i) => `x${i}`) };
    const laid = laySurface(source({}, {}, many));
    expect(laid.piles[0].holds.length).toBe(1000);
    expect(laid.piles[0].height).toBe(STACK_HEIGHT);
    const sized = laySurface(
      source(
        { book: { one: { x: 0, y: 0 }, two: { x: 0, y: 0 } } },
        {
          sizeOf: (id) => (id === 'one' ? { width: 400, height: 500 } : { width: 333 }),
        },
      ),
    );
    expect(sized.things.map((t) => [t.width, t.height])).toEqual([
      [400, 500],
      [333, CARD_HEIGHT],
    ]);
    expect(stackHeight(1)).toBe(STACK_HEAD + LINE + STACK_FOOT);
  });

  it('lays no pile where nothing waits, and puts the pile where it was placed', () => {
    const all = { one: { x: 0, y: 0 }, two: { x: 0, y: 0 }, note: { x: 0, y: 0 } };
    expect(laySurface(source({ book: all })).piles).toEqual([]);
    const moved = laySurface(source({ book: { [PILE]: { x: -500, y: 70 } } }));
    expect(moved.piles[0].at).toEqual({ x: -500, y: 70 });
  });

  it('counts what stands under an element at every depth', () => {
    expect(countUnder((id) => TREE[id] ?? [], 'book')).toBe(8);
  });
});

describe('the frames of folders', () => {
  const FOLDERS: Record<string, string[]> = {
    top: ['F', 'G', 'H'],
    F: ['a', 'b'],
    G: ['c'],
    H: [],
  };
  const folders = (
    places: Record<string, Record<string, Point>> = {},
    more: Partial<SurfaceSource> = {},
  ) => source(places, { at: 'top', frames: true, ...more }, FOLDERS);

  it('stand in a row in the order of the tree where none was placed, each of the usual size', () => {
    const laid = laySurface(folders());
    expect(laid.frames.map((f) => [f.id, f.at, f.width, f.height, f.placed])).toEqual([
      ['F', { x: 0, y: 0 }, FRAME_WIDTH, FRAME_HEIGHT, false],
      ['G', { x: FRAME_WIDTH + APART, y: 0 }, FRAME_WIDTH, FRAME_HEIGHT, false],
      ['H', { x: 2 * (FRAME_WIDTH + APART), y: 0 }, FRAME_WIDTH, FRAME_HEIGHT, false],
    ]);
    // What each holds waits in its pile, at the top left corner of its frame.
    expect(laid.piles.map((p) => [p.frame, p.at, p.holds])).toEqual([
      ['F', { x: FRAME_PAD, y: FRAME_HEAD + FRAME_PAD }, ['a', 'b']],
      ['G', { x: FRAME_WIDTH + APART + FRAME_PAD, y: FRAME_HEAD + FRAME_PAD }, ['c']],
    ]);
  });

  it('lay what is placed in a frame in the frame’s measure, and those never placed to the right of the placed', () => {
    const laid = laySurface(
      folders(
        { top: { G: { x: 100, y: 50 } }, G: { c: { x: 30, y: 60 } } },
        {
          sizeOf: (id) => (id === 'G' ? { width: 500, height: 300 } : null),
        },
      ),
    );
    const g = laid.frames.find((f) => f.id === 'G')!;
    expect([g.at, g.width, g.height, g.placed, g.sized]).toEqual([
      { x: 100, y: 50 },
      500,
      300,
      true,
      true,
    ]);
    expect(laid.things.find((t) => t.id === 'c')).toMatchObject({
      at: { x: 130, y: 110 },
      frame: 'G',
    });
    expect(laid.frames.map((f) => [f.id, f.at.x, f.at.y])).toEqual([
      ['G', 100, 50],
      ['F', 100 + 500 + APART, 50],
      ['H', 100 + 500 + APART + FRAME_WIDTH + APART, 50],
    ]);
  });

  it('are never smaller than what they hold, with a margin', () => {
    const laid = laySurface(
      folders(
        { top: { F: { x: 0, y: 0 } }, F: { a: { x: 900, y: 700 } } },
        {
          sizeOf: (id) => (id === 'F' ? { width: 300, height: 200 } : null),
        },
      ),
    );
    const f = laid.frames.find((x) => x.id === 'F')!;
    expect([f.width, f.height]).toEqual([
      900 + CARD_WIDTH + FRAME_PAD,
      700 + CARD_HEIGHT + FRAME_PAD,
    ]);
  });

  it('give their places and sizes all at once, and the place of a folder made after them', () => {
    const laid = laySurface(folders({ top: { F: { x: 10, y: 20 } } }));
    const { places, sizes } = framesAsLaid(laid);
    expect(places).toEqual({
      F: { x: 10, y: 20 },
      G: { x: 10 + FRAME_WIDTH + APART, y: 20 },
      H: { x: 10 + 2 * (FRAME_WIDTH + APART), y: 20 },
    });
    expect(sizes.G).toEqual({ width: FRAME_WIDTH, height: FRAME_HEIGHT });
    expect(nextFramePlace(laid)).toEqual({ x: 10 + 3 * FRAME_WIDTH + 2 * APART + APART, y: 20 });
    expect(nextFramePlace(laySurface(folders()))).toBeNull();
  });

  it('are read in the order of their places, each with what it holds, the pile last', () => {
    const laid = laySurface(
      folders({
        top: { F: { x: 1000, y: 0 }, G: { x: 0, y: 0 }, H: { x: 0, y: 2000 } },
        F: { b: { x: 30, y: 60 } },
      }),
    );
    expect(readOrder(laid, (id) => FOLDERS[id] ?? [])).toEqual(['c', 'b', 'a']);
  });
});

describe('what is placed beside', () => {
  it('lies to the right in the same line, past whatever lies there, over nothing placed', () => {
    const of = { x: 0, y: 100, width: 200, height: 150 };
    const size = { width: 200, height: 150 };
    expect(placeBeside(of, size, [])).toEqual({ x: 200 + APART, y: 100 });
    const there = { x: 200 + APART, y: 120, width: 260, height: 100 };
    const further = { x: 200 + APART + 260 + APART, y: 90, width: 100, height: 50 };
    expect(placeBeside(of, size, [there, further])).toEqual({
      x: further.x + 100 + APART,
      y: 100,
    });
    // What lies in another line is let be.
    expect(placeBeside(of, size, [{ x: 240, y: 400, width: 500, height: 100 }])).toEqual({
      x: 200 + APART,
      y: 100,
    });
  });
});

describe('what is laid in lines', () => {
  it('lies from a point, left to right, a new line after so many, under the highest of the line before', () => {
    const size = { width: 100, height: 50 };
    expect(inLines({ x: 10, y: 20 }, [size, { width: 100, height: 80 }, size], 2)).toEqual([
      { x: 10, y: 20 },
      { x: 10 + 100 + APART, y: 20 },
      { x: 10, y: 20 + 80 + APART },
    ]);
  });

  it('spreads what waits under what is placed, in the measure of what it lies on', () => {
    const laid = laySurface(source({ book: { two: { x: 50, y: 100 } } }));
    const size = () => ({ width: CARD_WIDTH, height: CARD_HEIGHT });
    expect(spreadPlaces(laid, null, size)).toEqual({
      one: { x: 50, y: 100 + CARD_HEIGHT + APART },
      note: { x: 50 + CARD_WIDTH + APART, y: 100 + CARD_HEIGHT + APART },
    });
    // In a frame: in the frame's measure, as many in a line as it is wide for.
    const framed = laySurface(
      source(
        { top: { F: { x: 1000, y: 1000 } } },
        { at: 'top', frames: true },
        {
          top: ['F'],
          F: ['a', 'b', 'c', 'd'],
        },
      ),
    );
    const places = spreadPlaces(framed, 'F', size);
    // Nothing placed: they begin under the pile, as high as it may be.
    const y0 = FRAME_HEAD + FRAME_PAD + STACK_HEIGHT + APART;
    const perLine = Math.floor(
      (FRAME_WIDTH - FRAME_PAD - FRAME_PAD + APART) / (CARD_WIDTH + APART),
    );
    expect(places.a).toEqual({ x: FRAME_PAD, y: y0 });
    expect(places.d.y).toBe(y0 + Math.floor(3 / perLine) * (CARD_HEIGHT + APART));
  });

  it('reads what is placed from the top down and from the left, then the pile, each with what it holds', () => {
    const laid = laySurface(source({ book: { two: { x: 500, y: 0 }, note: { x: 0, y: 30 } } }));
    expect(readOrder(laid, (id) => TREE[id] ?? [])).toEqual([
      'note',
      'two',
      'one',
      's1',
      's2',
      'p1',
      'p2',
      's3',
    ]);
  });
});
