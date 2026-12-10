import { describe, expect, it } from 'vitest';
import { LET_GO } from '$lib/surface/geometry';
import { CARD_HEIGHT, CARD_WIDTH, type Point } from '$lib/surface/layout';
import { layCards, type CardsSource } from './cards';
import { dropAt, UNDER, type Dragged } from './dropping';
import { HEAD } from './inside';

function source(
  tree: Record<string, string[]>,
  places: Record<string, Point>,
  expanded: string[] = [],
): CardsSource {
  return {
    top: 'top',
    under: (id) => tree[id] ?? [],
    places,
    sizeOf: () => null,
    expandedSizeOf: () => null,
    expanded: (id) => expanded.includes(id),
    says: () => ({ named: true, words: 0, picture: null }),
    measured: () => undefined,
  };
}

const tree = { top: ['card', 'holder', 'open'], holder: ['h1'], open: ['o1', 'o2', 'o3'] };
const places = { card: { x: 0, y: 0 }, holder: { x: 400, y: 0 }, open: { x: 800, y: 0 } };
const cards = layCards(source(tree, places, ['open']));

const dragged = (id: string, at: Point | null = null): Dragged => ({
  id,
  at,
  width: CARD_WIDTH,
  height: CARD_HEIGHT,
});

function drop(point: Point, what: Dragged[], more: { by?: Point; scroll?: number } = {}) {
  const ids = new Set(what.map((d) => d.id));
  return dropAt({
    cards,
    point,
    dragged: what,
    by: more.by ?? { x: 0, y: 0 },
    scrollOf: () => more.scroll ?? 0,
    leftOut: (id) => ids.has(id),
  })!;
}

describe('what a drag on a surface of cards will do', () => {
  it('lays what is dragged on the ground where nothing lies: as it lay, moved as the pointer was', () => {
    const r = drop({ x: 100, y: 900 }, [dragged('card', { x: 0, y: 0 })], {
      by: { x: 60, y: 700 },
    });
    expect(r.drop).toEqual({ kind: 'ground', ids: ['card'], points: { card: { x: 60, y: 700 } } });
    expect(r.shown).toEqual({
      kind: 'outline',
      boxes: [{ at: { x: 60, y: 700 }, width: CARD_WIDTH, height: CARD_HEIGHT }],
    });
  });

  it('lays what lay inside another one under another from the pointer', () => {
    const r = drop({ x: 100, y: 900 }, [dragged('o1'), dragged('o2')]);
    expect(r.drop).toEqual({
      kind: 'ground',
      ids: ['o1', 'o2'],
      points: {
        o1: { x: 100 - LET_GO.x, y: 900 - LET_GO.y },
        o2: { x: 100 - LET_GO.x + UNDER, y: 900 - LET_GO.y + UNDER },
      },
    });
  });

  it('gathers what is dropped on a card that holds nothing, the card first', () => {
    const r = drop({ x: 50, y: 50 }, [dragged('o1')]);
    expect(r.drop).toEqual({ kind: 'gather', onto: 'card', ids: ['o1'] });
    expect(r.shown).toEqual({ kind: 'lit', id: 'card' });
  });

  it('puts what is dropped on a collapsed card that holds elements into it, last', () => {
    const r = drop({ x: 450, y: 50 }, [dragged('card', { x: 0, y: 0 })]);
    expect(r.drop).toEqual({ kind: 'into', ids: ['card'], parent: 'holder', index: null });
    expect(r.shown).toEqual({ kind: 'lit', id: 'holder' });
  });

  it('puts what is dropped on the head of an expanded card into it, last', () => {
    const r = drop({ x: 850, y: HEAD - 5 }, [dragged('card', { x: 0, y: 0 })]);
    expect(r.drop).toEqual({ kind: 'into', ids: ['card'], parent: 'open', index: null });
    expect(r.shown).toEqual({ kind: 'lit', id: 'open' });
  });

  it('shows a line between two cards inside an expanded card, and puts it there', () => {
    const open = cards.find((c) => c.id === 'open')!;
    const [, o2] = open.inside!.boxes;
    const r = drop({ x: 850, y: HEAD + o2.top + 2 }, [dragged('card', { x: 0, y: 0 })]);
    expect(r.drop).toEqual({ kind: 'into', ids: ['card'], parent: 'open', index: 1 });
    expect(r.shown).toMatchObject({ kind: 'line', card: 'open', left: o2.left, width: o2.width });
  });

  it('reads where the pointer is in what scrolls by how far the card is scrolled', () => {
    const open = cards.find((c) => c.id === 'open')!;
    const [, , o3] = open.inside!.boxes;
    // Scrolled so that the third card stands where the first stood.
    const r = drop({ x: 850, y: HEAD + open.inside!.boxes[0].top + 2 }, [dragged('card')], {
      scroll: o3.top - open.inside!.boxes[0].top,
    });
    expect(r.drop).toMatchObject({ kind: 'into', parent: 'open', index: 2 });
  });

  it('passes over what is dragged: a card dragged within itself lies on the ground', () => {
    const r = drop({ x: 850, y: 100 }, [dragged('open', places.open)], { by: { x: 5, y: 5 } });
    expect(r.drop).toMatchObject({ kind: 'ground', ids: ['open'] });
  });

  it('lays what is brought from elsewhere in lines from the pointer', () => {
    const r = dropAt({
      cards,
      point: { x: 0, y: 900 },
      dragged: [dragged('n1'), dragged('n2')],
      by: { x: 0, y: 0 },
      scrollOf: () => 0,
      leftOut: () => false,
      inLines: true,
    })!;
    expect(r.drop.kind).toBe('ground');
    const points = (r.drop as { points: Record<string, Point> }).points;
    expect(points.n2.y).toBe(points.n1.y);
    expect(points.n2.x).toBeGreaterThan(points.n1.x + CARD_WIDTH);
  });
});
