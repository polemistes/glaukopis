import { describe, expect, it } from 'vitest';
import { dropAt, laidOutAt, landing, OUTLINES, UNDER, type Dragged } from './dropping';
import { letGoAt } from './geometry';
import { APART, CARD_HEIGHT, CARD_WIDTH, PER_LINE, type Laid } from './layout';

const loose = (id: string, stack = false): Dragged => ({
  id,
  at: null,
  width: CARD_WIDTH,
  height: CARD_HEIGHT,
  stack,
});
const placed = (id: string, x: number, y: number): Dragged => ({ ...loose(id), at: { x, y } });
const point = { x: 500, y: 400 };
const from = letGoAt(point);

/** Whether two boxes of the usual size lie over each other. */
const overlap = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.abs(a.x - b.x) < CARD_WIDTH && Math.abs(a.y - b.y) < CARD_HEIGHT;

describe('where what is dragged lies, let go on ground', () => {
  it('moves what has a place as the pointer moved, and lays the rest one under another from the pointer', () => {
    const at = landing([loose('a'), placed('b', 10, 20), loose('c')], { x: 5, y: 7 }, point);
    expect(at).toEqual([from, { x: 15, y: 27 }, { x: from.x + UNDER, y: from.y + UNDER }]);
  });

  it('lays what is brought from elsewhere in lines, none over another, and leaves what has a place where it lies', () => {
    const dragged = [...Array.from({ length: PER_LINE + 2 }, (_, i) => loose(`n${i}`))];
    const at = landing([placed('p', 10, 20), ...dragged], { x: 0, y: 0 }, point, true);
    expect(at[0]).toEqual({ x: 10, y: 20 });
    const lines = at.slice(1);
    expect(lines[0]).toEqual(from);
    expect(lines[1]).toEqual({ x: from.x + CARD_WIDTH + APART, y: from.y });
    expect(lines[PER_LINE]).toEqual({ x: from.x, y: from.y + CARD_HEIGHT + APART });
    for (let i = 0; i < lines.length; i++)
      for (let j = i + 1; j < lines.length; j++) expect(overlap(lines[i], lines[j])).toBe(false);
  });
});

describe('what is only laid out', () => {
  const stack: Laid = {
    things: [
      {
        id: 's',
        at: { x: 400, y: 300 },
        width: 260,
        height: 300,
        stack: true,
        holds: ['x'],
        count: 1,
        folder: null,
        within: null,
      },
    ],
    pile: null,
  };
  const context = (dragged: Dragged[]) => ({
    laid: stack,
    point,
    dragged,
    by: { x: 0, y: 0 },
    scrollOf: () => 0,
    leftOut: () => false,
  });

  it('lies in lines on the ground where a drag of snippets would go into the stack under the pointer', () => {
    const dragged = [loose('a'), loose('b')];
    expect(dropAt(context(dragged))?.drop).toMatchObject({
      target: { kind: 'stack', parent: 's' },
    });
    const out = laidOutAt(dragged, point)!;
    expect(out.drop).toEqual({
      kind: 'move',
      ids: ['a', 'b'],
      target: {
        kind: 'ground',
        points: { a: from, b: { x: from.x + CARD_WIDTH + APART, y: from.y } },
      },
    });
    expect(out.shown).toMatchObject({ kind: 'outline' });
  });

  it('is nothing where there is nothing to lay out', () => {
    expect(laidOutAt([], point)).toBeNull();
  });

  it('shows one outline around very many', () => {
    const few = laidOutAt(
      Array.from({ length: OUTLINES }, (_, i) => loose(`n${i}`)),
      point,
    )!;
    expect(few.shown.kind === 'outline' && few.shown.boxes.length).toBe(OUTLINES);
    const many = laidOutAt(
      Array.from({ length: OUTLINES + 1 }, (_, i) => loose(`n${i}`)),
      point,
    )!;
    expect(many.shown.kind === 'outline' && many.shown.boxes).toEqual([
      {
        at: from,
        width: PER_LINE * CARD_WIDTH + (PER_LINE - 1) * APART,
        height:
          Math.ceil((OUTLINES + 1) / PER_LINE) * CARD_HEIGHT +
          (Math.ceil((OUTLINES + 1) / PER_LINE) - 1) * APART,
      },
    ]);
  });
});
