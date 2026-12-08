import { describe, expect, it } from 'vitest';
import {
  APART,
  CARD_FOOT,
  CARD_HEIGHT,
  CARD_NAME,
  CARD_WIDTH,
  countUnder,
  inLines,
  keptIn,
  laySurface,
  LINE,
  PER_LINE,
  PICTURE_HIGH,
  PICTURE_INSET,
  PILE,
  placeBeside,
  readOrder,
  spreadPlaces,
  STACK_FOOT,
  STACK_HEAD,
  STACK_HEIGHT,
  STACK_WIDTH,
  stackHeight,
  type PictureShape,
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

/** What each stands under, read from a tree. */
function parents(tree: Record<string, string[]>): Map<string, string> {
  const out = new Map<string, string>();
  for (const [p, children] of Object.entries(tree)) for (const c of children) out.set(c, p);
  return out;
}

function source(
  places: Record<string, Point> = {},
  more: Partial<SurfaceSource> = {},
  tree = TREE,
): SurfaceSource {
  const up = parents(tree);
  return {
    at: 'book',
    under: (id) => tree[id] ?? [],
    parentOf: (id) => up.get(id),
    places,
    ...more,
  };
}

describe('the surface of an element', () => {
  it('lays nothing out of what has no place: it waits in the pile at the top left corner, in the order of the tree', () => {
    const laid = laySurface(source());
    expect(laid.things).toEqual([]);
    expect(laid.pile).toEqual({
      at: { x: 0, y: 0 },
      width: STACK_WIDTH,
      height: stackHeight(3),
      holds: TREE.book,
    });
  });

  it('lays what is placed where it is, a card of the usual size, a stack with how many it holds', () => {
    const laid = laySurface(source({ one: { x: 300, y: 40 }, two: { x: 10, y: 400 } }));
    expect(laid.things.map((t) => [t.id, t.at, t.width, t.height, t.stack, t.count])).toEqual([
      ['one', { x: 300, y: 40 }, STACK_WIDTH, stackHeight(3), true, 5],
      ['two', { x: 10, y: 400 }, CARD_WIDTH, CARD_HEIGHT, false, 0],
    ]);
    expect(laid.things[0].holds).toEqual(['s1', 's2', 's3']);
    expect(laid.pile?.holds).toEqual(['note']);
  });

  it('lays a line of a stack that has a place as a card, still a line of its stack, and never in the pile', () => {
    const laid = laySurface(
      source({ one: { x: 0, y: 0 }, p1: { x: 500, y: 0 }, s3: { x: 0, y: 900 } }),
    );
    expect(laid.things.map((t) => [t.id, t.within, t.folder])).toEqual([
      ['one', null, null],
      ['p1', 's2', null],
      ['s3', 'one', null],
    ]);
    // The stack still holds it.
    expect(laid.things[0].holds).toEqual(['s1', 's2', 's3']);
    expect(laid.pile?.holds).toEqual(['two', 'note']);
  });

  it('lays out nothing that no longer stands under the element, and never the element itself', () => {
    const laid = laySurface(
      source({ gone: { x: 0, y: 0 }, book: { x: 9, y: 9 }, two: { x: 1, y: 1 } }),
    );
    expect(laid.things.map((t) => t.id)).toEqual(['two']);
  });

  it('gives a card that is a picture the height of its picture at its width, with its name and the line of where it is kept, and nothing more', () => {
    const laid = (
      shape: PictureShape | null,
      size: { width?: number | null; height?: number | null } | null = null,
      footed = false,
    ) =>
      laySurface(
        source(
          { two: { x: 0, y: 0 } },
          { pictureOf: () => shape, sizeOf: () => size, footed: () => footed },
        ),
      ).things[0];
    const sides = 2 * PICTURE_INSET;
    // Twice as wide as high: the usual width, and as high as that makes the picture.
    expect(laid({ ratio: 2, named: false })).toMatchObject({
      width: CARD_WIDTH,
      height: sides + (CARD_WIDTH - sides) / 2,
    });
    // With a name over it and the line of where it is kept under it.
    expect(laid({ ratio: 2, named: true }, null, true)).toMatchObject({
      width: CARD_WIDTH,
      height: CARD_NAME + CARD_FOOT + sides + (CARD_WIDTH - sides) / 2,
    });
    // Higher than wide: narrower, so that the picture is no higher than the most a picture is.
    expect(laid({ ratio: 0.75, named: false })).toMatchObject({
      width: PICTURE_HIGH * 0.75 + sides,
      height: PICTURE_HIGH + sides,
    });
    // Smaller of itself than the usual card: no wider than it is.
    expect(laid({ ratio: 2, wide: 180, named: false })).toMatchObject({
      width: 180 + sides,
      height: 90 + sides,
    });
    // Never narrower than a card may be, however narrow the picture.
    expect(laid({ ratio: 0.25, named: false })).toMatchObject({
      width: 160,
      height: sides + (160 - sides) / 0.25,
    });
    // As wide as the writer made it: the height follows, whatever height is kept.
    expect(laid({ ratio: 2, named: false }, { width: 400, height: 999 })).toMatchObject({
      width: 400,
      height: sides + (400 - sides) / 2,
    });
    // A height of the writer's and no width: as wide as the height makes it.
    expect(laid({ ratio: 2, named: false }, { width: null, height: 108 })).toMatchObject({
      width: 208,
      height: 108,
    });
    // No shape known: the usual card.
    expect(laid(null)).toMatchObject({ width: CARD_WIDTH, height: CARD_HEIGHT });
  });

  it('never takes a stack for a picture', () => {
    const laid = laySurface(
      source({ one: { x: 0, y: 0 } }, { pictureOf: () => ({ ratio: 2, named: false }) }),
    ).things[0];
    expect(laid).toMatchObject({ stack: true, width: STACK_WIDTH });
  });

  it('gives a card or a stack the size the writer gave it, and a stack no higher than the usual however many it holds', () => {
    const many = { book: Array.from({ length: 1000 }, (_, i) => `x${i}`) };
    const laid = laySurface(source({}, {}, many));
    expect(laid.pile?.holds.length).toBe(1000);
    expect(laid.pile?.height).toBe(STACK_HEIGHT);
    const sized = laySurface(
      source(
        { one: { x: 0, y: 0 }, two: { x: 0, y: 0 } },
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
    expect(laySurface(source(all)).pile).toBeNull();
    const moved = laySurface(source({ [PILE]: { x: -500, y: 70 } }));
    expect(moved.pile?.at).toEqual({ x: -500, y: 70 });
  });

  it('counts what stands under an element at every depth', () => {
    expect(countUnder((id) => TREE[id] ?? [], 'book')).toBe(8);
  });
});

describe('the folders of Snippets', () => {
  const FOLDERS: Record<string, string[]> = {
    top: ['F', 'G', 'H'],
    F: ['a', 'b', 's'],
    s: ['s1', 's2'],
    G: ['c'],
    H: [],
  };
  const folders = (places: Record<string, Point> = {}, more: Partial<SurfaceSource> = {}) =>
    source(places, { at: 'top', folders: true, ...more }, FOLDERS);

  it('are never laid out: only what is kept in them, each with the folder it is kept in', () => {
    const laid = laySurface(
      folders({ F: { x: 0, y: 0 }, a: { x: 10, y: 10 }, s1: { x: 99, y: 0 }, c: { x: 5, y: 5 } }),
    );
    expect(laid.things.map((t) => [t.id, t.folder, t.within])).toEqual([
      ['a', 'F', null],
      ['s1', 'F', 's'],
      ['c', 'G', null],
    ]);
    expect(
      keptIn({ at: 'top', folders: true, parentOf: (id) => parents(FOLDERS).get(id) }, 'F'),
    ).toBeNull();
  });

  it('give one pile, of what is loose and has no place in every folder; none where what has no place does not wait', () => {
    const places = { a: { x: 0, y: 0 } };
    expect(laySurface(folders(places)).pile?.holds).toEqual(['b', 's', 'c']);
    const without = laySurface(folders(places, { waits: false }));
    expect(without.pile).toBeNull();
    expect(without.things.map((t) => t.id)).toEqual(['a']);
  });

  it('are read with what lies on the ground first, each with what it holds that does not lie, then the pile', () => {
    const laid = laySurface(
      folders({ s: { x: 0, y: 0 }, s2: { x: 500, y: 0 }, c: { x: 0, y: 900 } }),
    );
    expect(readOrder(laid, (id) => FOLDERS[id] ?? [])).toEqual(['s', 's1', 's2', 'c', 'a', 'b']);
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

  it('spreads what the pile shows under everything placed, so many in a line', () => {
    const laid = laySurface(source({ two: { x: 50, y: 100 }, p1: { x: 0, y: 400 } }));
    const size = () => ({ width: CARD_WIDTH, height: CARD_HEIGHT });
    expect(spreadPlaces(laid, size)).toEqual({
      one: { x: 0, y: 400 + CARD_HEIGHT + APART },
      note: { x: CARD_WIDTH + APART, y: 400 + CARD_HEIGHT + APART },
    });
    // Nothing placed: they begin under the pile, as high as it may be.
    const many = { book: Array.from({ length: PER_LINE + 1 }, (_, i) => `x${i}`) };
    const places = spreadPlaces(laySurface(source({}, {}, many)), size);
    expect(places.x0).toEqual({ x: 0, y: STACK_HEIGHT + APART });
    expect(places[`x${PER_LINE}`]).toEqual({ x: 0, y: STACK_HEIGHT + APART + CARD_HEIGHT + APART });
  });

  it('spreads what it is given under everything placed, or from the origin where there is nothing and no pile', () => {
    const size = () => ({ width: CARD_WIDTH, height: CARD_HEIGHT });
    const laid = laySurface(source({ two: { x: 50, y: 100 } }, { waits: false }));
    expect(laid.pile).toBeNull();
    expect(spreadPlaces(laid, size, ['p1', 'p2'])).toEqual({
      p1: { x: 50, y: 100 + CARD_HEIGHT + APART },
      p2: { x: 50 + CARD_WIDTH + APART, y: 100 + CARD_HEIGHT + APART },
    });
    expect(spreadPlaces(laySurface(source({}, { waits: false })), size, ['one'])).toEqual({
      one: { x: 0, y: 0 },
    });
    expect(spreadPlaces(laid, size)).toEqual({});
  });

  it('reads what is placed from the top down and from the left, then the pile, each with what it holds', () => {
    const laid = laySurface(source({ two: { x: 500, y: 0 }, note: { x: 0, y: 30 } }));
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
