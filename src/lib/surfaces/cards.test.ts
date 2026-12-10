import { describe, expect, it } from 'vitest';
import { APART, CARD_HEIGHT, CARD_WIDTH, type OwnSize, type Point } from '$lib/surface/layout';
import {
  EXPANDED_LEAST,
  HOLDING_MOST,
  layCards,
  readingOrder,
  TEXT_MOST,
  WIDER,
  type CardsSource,
} from './cards';
import { EDGES, HEAD, measureKey, type Says } from './inside';

/** A surface by what stands under each element, with what is kept of each. */
function source(
  tree: Record<string, string[]>,
  more: {
    places?: Record<string, Point>;
    sizes?: Record<string, OwnSize>;
    expandedSizes?: Record<string, OwnSize>;
    says?: Record<string, Partial<Says>>;
    expanded?: string[];
    measured?: Record<string, number>;
  } = {},
): CardsSource {
  return {
    top: 'top',
    under: (id) => tree[id] ?? [],
    places: more.places ?? {},
    sizeOf: (id) => more.sizes?.[id],
    expandedSizeOf: (id) => more.expandedSizes?.[id],
    expanded: (id) => more.expanded?.includes(id) ?? false,
    says: (id) => ({ named: true, words: 0, picture: null, ...more.says?.[id] }),
    measured: (key) => more.measured?.[key],
  };
}

const card = (cards: ReturnType<typeof layCards>, id: string) => cards.find((c) => c.id === id)!;

describe('a surface of cards laid out', () => {
  it('lays each thing under the top on the ground where its place is, of the usual size or its own', () => {
    const cards = layCards(
      source(
        { top: ['a', 'b'], b: ['b1', 'b2'], b2: ['deep'] },
        {
          places: { a: { x: 10, y: 20 }, b: { x: 400, y: 0 } },
          sizes: { a: { width: 300, height: 200 } },
        },
      ),
    );
    expect(cards.map((c) => c.id)).toEqual(['a', 'b']);
    expect(card(cards, 'a')).toMatchObject({ at: { x: 10, y: 20 }, width: 300, height: 200 });
    // One that holds elements is collapsed a card as any, and says how many it holds at every depth.
    expect(card(cards, 'b')).toMatchObject({
      at: { x: 400, y: 0 },
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      expanded: false,
      expandable: true,
      count: 3,
      inside: null,
    });
  });

  it('lays what has no place in lines under all that has, and never leaves it out', () => {
    const cards = layCards(
      source(
        { top: ['a', 'b', 'c'] },
        { places: { a: { x: 100, y: 50 } }, sizes: { a: { height: 300 } } },
      ),
    );
    expect(card(cards, 'a').placed).toBe(true);
    expect(card(cards, 'b')).toMatchObject({ at: { x: 100, y: 350 + APART }, placed: false });
    expect(card(cards, 'c')).toMatchObject({
      at: { x: 100 + CARD_WIDTH + APART, y: 350 + APART },
      placed: false,
    });
    // On a surface where nothing has a place, from the origin.
    expect(layCards(source({ top: ['x'] }))[0].at).toEqual({ x: 0, y: 0 });
  });

  it('makes an expanded card of text as high as its text, up to a most, and no wider', () => {
    const tree = { top: ['short', 'long'] };
    const says = { short: { words: 20 }, long: { words: 2000 } };
    const cards = layCards(
      source(tree, {
        says,
        expanded: ['short', 'long'],
        measured: { [measureKey('short', 'ground')]: 90 },
      }),
    );
    expect(card(cards, 'short')).toMatchObject({
      expanded: true,
      width: CARD_WIDTH,
      // No lower than it was collapsed.
      height: CARD_HEIGHT,
      inside: null,
    });
    const taller = layCards(
      source(tree, {
        says,
        expanded: ['short'],
        measured: { [measureKey('short', 'ground')]: 250 },
      }),
    );
    expect(card(taller, 'short').height).toBe(HEAD + 250 + EDGES);
    expect(card(cards, 'long').height).toBe(TEXT_MOST);
  });

  it('makes an expanded card that holds elements a little wider and a good deal higher, with their cards inside', () => {
    const many = Array.from({ length: 200 }, (_, i) => `e${i}`);
    const cards = layCards(
      source({ top: ['few', 'many'], few: ['f1', 'f2'], many }, { expanded: ['few', 'many'] }),
    );
    const few = card(cards, 'few');
    expect(few.width).toBe(CARD_WIDTH + WIDER);
    expect(few.inside!.boxes.map((b) => b.id)).toEqual(['f1', 'f2']);
    expect(HEAD + few.inside!.height + EDGES).toBeLessThan(CARD_HEIGHT);
    expect(few.height).toBe(CARD_HEIGHT);
    const big = card(cards, 'many');
    expect(big.height).toBe(HOLDING_MOST);
    expect(big.inside!.height).toBeGreaterThan(HOLDING_MOST);
    expect(big.inside!.boxes.length).toBe(200);
  });

  it('keeps a size of its own for a card expanded, which is then exactly its size', () => {
    const cards = layCards(
      source(
        { top: ['a'], a: ['a1'] },
        {
          expanded: ['a'],
          sizes: { a: { width: 200, height: 100 } },
          expandedSizes: { a: { width: 500, height: 700 } },
        },
      ),
    );
    expect(card(cards, 'a')).toMatchObject({ width: 500, height: 700 });
    // Collapsed again, it has the size it had collapsed.
    const collapsed = layCards(
      source(
        { top: ['a'], a: ['a1'] },
        {
          sizes: { a: { width: 200, height: 100 } },
          expandedSizes: { a: { width: 500, height: 700 } },
        },
      ),
    );
    expect(card(collapsed, 'a')).toMatchObject({ width: 200, height: 100 });
  });

  it('does not expand what has no more to show: a picture, or a card with neither text nor elements', () => {
    const cards = layCards(
      source(
        { top: ['bare', 'picture'] },
        {
          expanded: ['bare', 'picture'],
          says: { picture: { named: false, words: 1, picture: { ratio: 2 } } },
        },
      ),
    );
    expect(card(cards, 'bare')).toMatchObject({ expandable: false, expanded: false });
    const picture = card(cards, 'picture');
    expect(picture).toMatchObject({ expandable: false, expanded: false, picture: true });
    // A picture is as high as its picture is at its card's width.
    expect(picture.height).toBeLessThan(CARD_HEIGHT);
    expect(picture.height).toBeGreaterThanOrEqual(EXPANDED_LEAST);
  });

  it('reads the surface from the top down and from the left, each thing followed by all under it', () => {
    const tree = { top: ['low', 'right', 'left'], left: ['l1', 'l2'], l1: ['deep'] };
    const cards = layCards(
      source(tree, {
        places: {
          low: { x: 0, y: 500 },
          right: { x: 600, y: 20 },
          left: { x: 0, y: 0 },
        },
      }),
    );
    expect(readingOrder(cards, (id) => (tree as Record<string, string[]>)[id] ?? [])).toEqual([
      'left',
      'l1',
      'deep',
      'l2',
      'right',
      'low',
    ]);
  });
});
