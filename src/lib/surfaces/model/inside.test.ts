import { describe, expect, it } from 'vitest';
import {
  BEGINS,
  boxesIn,
  EDGES,
  expandable,
  GAP,
  HEAD,
  layInside,
  measureKey,
  PAD,
  targetInside,
  textHeight,
  type InsideSource,
  type Says,
} from './inside';

/** A tree by what stands under each, with what each says and which are expanded. */
function source(
  tree: Record<string, string[]>,
  more: {
    says?: Record<string, Partial<Says>>;
    expanded?: string[];
    measured?: Record<string, number>;
  } = {},
): InsideSource {
  return {
    under: (id) => tree[id] ?? [],
    expanded: (id) => more.expanded?.includes(id) ?? false,
    says: (id) => ({ named: true, words: 0, picture: null, ...more.says?.[id] }),
    measured: (key) => more.measured?.[key],
  };
}

/** A card with a name and no text, collapsed: its head, and its two edges. */
const NAMED = HEAD + EDGES;

describe('an expanded card laid out inside', () => {
  it('lays what the card holds one under another, in their order, under its own text', () => {
    const inside = layInside(source({ root: ['a', 'b', 'c'] }), 'root', 320);
    expect(inside.boxes.map((b) => [b.id, b.parent, b.index, b.depth])).toEqual([
      ['a', 'root', 0, 1],
      ['b', 'root', 1, 1],
      ['c', 'root', 2, 1],
    ]);
    // Without a text of its own, the first stands a little under the head.
    expect(inside.boxes.map((b) => b.top)).toEqual([
      PAD,
      PAD + NAMED + GAP,
      PAD + 2 * (NAMED + GAP),
    ]);
    expect(inside.boxes.every((b) => b.left === PAD && b.width === 320 - 2 * PAD)).toBe(true);
    expect(inside.height).toBe(PAD + 3 * NAMED + 2 * GAP + PAD);
  });

  it('puts the cards under the text of the card itself, as high as that was measured', () => {
    const tree = { root: ['a'] };
    const reckoned = layInside(source(tree, { says: { root: { words: 40 } } }), 'root', 320);
    expect(reckoned.own).toBe(textHeight(40, 320));
    expect(reckoned.boxes[0].top).toBe(reckoned.own);
    const measured = layInside(
      source(tree, { measured: { [measureKey('root', 'ground')]: 77 } }),
      'root',
      320,
    );
    expect(measured.boxes[0].top).toBe(77);
  });

  it('shows what an expanded card inside holds as cards inside it, narrower, and it as a frame round them', () => {
    const inside = layInside(
      source({ root: ['a', 'b'], a: ['a1', 'a2'], a2: ['deep'] }, { expanded: ['a', 'a2'] }),
      'root',
      320,
    );
    expect(inside.boxes.map((b) => b.id)).toEqual(['a', 'a1', 'a2', 'deep', 'b']);
    const [a, a1, a2, deep, b] = inside.boxes;
    expect([a.frame, a1.frame, a2.frame, deep.frame, b.frame]).toEqual([
      true,
      false,
      true,
      false,
      false,
    ]);
    expect(a1.depth).toBe(2);
    expect(deep.depth).toBe(3);
    // Each stands within the frame of the one it stands under.
    for (const [outer, inner] of [
      [a, a1],
      [a, a2],
      [a2, deep],
    ]) {
      expect(inner.left).toBeGreaterThan(outer.left);
      expect(inner.left + inner.width).toBeLessThan(outer.left + outer.width);
      expect(inner.top).toBeGreaterThan(outer.top + HEAD);
      expect(inner.top + inner.height).toBeLessThan(outer.top + outer.height);
    }
    // What comes after an expanded one stands under all of it.
    expect(b.top).toBe(a.top + a.height + GAP);
  });

  it('holds a collapsed one that is not expanded as one card, whatever stands under it', () => {
    const inside = layInside(source({ root: ['a'], a: ['a1', 'a2'] }), 'root', 320);
    expect(inside.boxes.map((b) => b.id)).toEqual(['a']);
    expect(inside.boxes[0]).toMatchObject({ frame: false, expanded: false, holds: 2 });
  });

  it('makes a card as high as it was measured, and reckons it from its words until then', () => {
    const tree = { root: ['long', 'short'] };
    const says = { long: { words: 400 }, short: { words: 3 } };
    const reckoned = layInside(source(tree, { says }), 'root', 320);
    // Collapsed, a long text is cut at how it begins.
    expect(reckoned.boxes[0].height).toBe(HEAD + BEGINS + EDGES);
    expect(reckoned.boxes[1].height).toBeLessThan(reckoned.boxes[0].height);
    const measured = layInside(
      source(tree, { says, measured: { [measureKey('long', 'collapsed')]: 90 } }),
      'root',
      320,
    );
    expect(measured.boxes[0].height).toBe(90 + EDGES);
    // Expanded, it is measured as another thing: all of its text.
    const open = layInside(
      source(tree, {
        says,
        expanded: ['long'],
        measured: { [measureKey('long', 'collapsed')]: 90, [measureKey('long', 'whole')]: 700 },
      }),
      'root',
      320,
    );
    expect(open.boxes[0]).toMatchObject({ expanded: true, frame: false, height: 700 + EDGES });
  });

  it('has an arrow only where a card has more to show: elements under it, or a text that is no picture', () => {
    expect(expandable({ named: true, words: 0, picture: null }, 0)).toBe(false);
    expect(expandable({ named: true, words: 12, picture: null }, 0)).toBe(true);
    expect(expandable({ named: true, words: 1, picture: { ratio: 1 } }, 0)).toBe(false);
    expect(expandable({ named: true, words: 0, picture: null }, 3)).toBe(true);
  });

  it('gives only the cards that a stretch of what scrolls shows, a frame with them', () => {
    const many = Array.from({ length: 1000 }, (_, i) => `e${i}`);
    const inside = layInside(source({ root: many }), 'root', 320);
    expect(inside.boxes.length).toBe(1000);
    const step = NAMED + GAP;
    const seen = boxesIn(inside, 500 * step + PAD, 500 * step + PAD + 400);
    expect(seen.length).toBeLessThan(20);
    expect(seen[0].id).toBe('e500');
    // A frame is among them as long as any of it is in the stretch.
    const framed = layInside(source({ root: ['a'], a: many }, { expanded: ['a'] }), 'root', 320);
    const within = boxesIn(framed, 5000, 5400);
    expect(within[0].id).toBe('a');
    expect(within.length).toBeLessThan(20);
  });
});

describe('a drag over the inside of a card', () => {
  const tree = { root: ['a', 'b', 'c'], b: ['b1', 'b2'] };

  it('goes before a card over its upper half and after it over its lower half', () => {
    const inside = layInside(source(tree), 'root', 320);
    const a = inside.boxes[0];
    expect(targetInside(inside, 'root', a.top + 3)).toMatchObject({
      kind: 'line',
      parent: 'root',
      index: 0,
    });
    expect(targetInside(inside, 'root', a.top + a.height - 3)).toMatchObject({
      kind: 'line',
      parent: 'root',
      index: 1,
    });
  });

  it('goes into a collapsed card that holds elements over its middle, and beside it at its edges', () => {
    const inside = layInside(source(tree), 'root', 320);
    const b = inside.boxes.find((x) => x.id === 'b')!;
    expect(targetInside(inside, 'root', b.top + b.height / 2)).toEqual({ kind: 'into', id: 'b' });
    expect(targetInside(inside, 'root', b.top + 2)).toMatchObject({ parent: 'root', index: 1 });
    expect(targetInside(inside, 'root', b.top + b.height - 2)).toMatchObject({
      parent: 'root',
      index: 2,
    });
  });

  it('stands between the two nearest cards of an expanded card inside, and before it over the top of its head', () => {
    const inside = layInside(source(tree, { expanded: ['b'] }), 'root', 320);
    const b = inside.boxes.find((x) => x.id === 'b')!;
    const [b1, b2] = inside.boxes.filter((x) => x.parent === 'b');
    expect(targetInside(inside, 'root', b.top + 4)).toMatchObject({ parent: 'root', index: 1 });
    expect(targetInside(inside, 'root', b.top + HEAD - 4)).toMatchObject({ parent: 'b', index: 0 });
    expect(targetInside(inside, 'root', b2.top + b2.height - 2)).toMatchObject({
      parent: 'b',
      index: 2,
    });
    // Under the last of them, still within the frame: last in it.
    expect(targetInside(inside, 'root', b.top + b.height - 2)).toMatchObject({
      parent: 'b',
      index: 2,
    });
    const line = targetInside(inside, 'root', b1.top + b1.height - 2);
    expect(line).toMatchObject({ kind: 'line', parent: 'b', index: 1, left: b1.left });
  });

  it('passes over what is dragged, and all under it', () => {
    const inside = layInside(source(tree, { expanded: ['b'] }), 'root', 320);
    const b1 = inside.boxes.find((x) => x.id === 'b1')!;
    const leftOut = (id: string) => id === 'b';
    // Over a card that stands under what is dragged: it is the card on the ground it goes within.
    const target = targetInside(inside, 'root', b1.top + 2, leftOut);
    expect(target).toMatchObject({ kind: 'line', parent: 'root' });
  });

  it('stands last where the pointer is under all the cards, and first in a card whose cards are all dragged', () => {
    const inside = layInside(source(tree), 'root', 320);
    expect(targetInside(inside, 'root', inside.height - 1)).toMatchObject({
      parent: 'root',
      index: 3,
    });
    const all = targetInside(inside, 'root', 40, () => true);
    expect(all).toMatchObject({ kind: 'line', parent: 'root', index: 3 });
  });
});
