import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap, Step } from '$lib/api/pages';
import { lineOf, tableAt } from '../fixtures';
import { firstBy, flowIn, partBy, rowAt, rowBy, rowsOf, type Row } from './flow';

const text = (element: string, steps: Step[], x: number, ys: number[], words = 5): MapThing => ({
  kind: 'text',
  place: { element, steps },
  style: 'text',
  ...{ x, y: ys[0], width: 250, height: ys[ys.length - 1] - ys[0] + 12 },
  lines: ys.map((y, i) => lineOf(x, y, i * 30, words)),
});
const box = (things: MapThing[], more: Partial<MapBox> = {}): MapBox => ({
  ...{ name: 'text', carries: 'text', x: 50, y: 50, width: 300, height: 500, things },
  ...more,
});
const page = (...boxes: MapBox[]): PageMap => ({ number: 1, stamp: 1, left: false, boxes });
const at = (row: Row | null) => row && [row.box.name, row.line.x, row.line.y];
const from = (rows: Row[], y: number, x = 60, name = 'text') => rowAt(rows, { box: name, y, x })!;

describe('the lines of a page as the text runs', () => {
  it('are those that can be written in, of all the boxes that it runs through', () => {
    const made = text('a', [{ block: 0 }, { made: 1 }], 50, [50]);
    const note: MapThing = { ...text('a', [{ block: 1 }, { note: 3 }], 50, [500]), kind: 'note' };
    const number = text('a', ['number'], 50, [70]);
    const own = text('a', [{ block: 1 }], 50, [90, 104]);
    const second = box([text('a', [{ block: 2 }], 400, [50])], { name: 'then', x: 400 });
    const side = box([text('b', [{ block: 0 }], 50, [300])], { carries: 'element', said: 'b' });
    const rows = rowsOf(page(box([made, number, own, note]), side, second), 'text');
    expect(rows.map(at)).toEqual([
      ['text', 50, 90],
      ['text', 50, 104],
      ['then', 400, 50],
    ]);
    expect([flowIn(side), flowIn(second)]).toEqual(['element b', 'text']);
  });

  it('go down and up by where they stand, and on to the next box', () => {
    const rows = rowsOf(
      page(
        box([text('a', ['name'], 120, [50], 2), text('a', [{ block: 0 }], 50, [80, 94])]),
        box([text('a', [{ block: 1 }], 400, [50, 64])], { name: 'then', x: 400 }),
      ),
      'text',
    );
    expect(at(rowBy(rows, from(rows, 50), 1, 10))).toEqual(['text', 50, 80]);
    expect(at(rowBy(rows, from(rows, 94), 1, 10))).toEqual(['then', 400, 50]);
    expect(at(rowBy(rows, from(rows, 50, 410, 'then'), -1, 10))).toEqual(['text', 50, 94]);
    expect(rowBy(rows, from(rows, 50), -1, 10)).toBeNull();
    expect(at(firstBy(rows, 1, 10))).toEqual(['text', 120, 50]);
    expect(at(firstBy(rows, -1, 10))).toEqual(['then', 400, 64]);
  });

  it('go through the columns of a box', () => {
    const columns: [number, number][] = [
      [50, 140],
      [210, 140],
    ];
    const rows = rowsOf(
      page(
        box(
          [text('a', [{ block: 0 }], 50, [50, 64], 2), text('a', [{ block: 0 }], 210, [50, 64], 2)],
          {
            columns,
          },
        ),
      ),
      'text',
    );
    expect(at(rowBy(rows, from(rows, 64), 1, 10))).toEqual(['text', 210, 50]);
    expect(at(rowBy(rows, from(rows, 50, 220), 1, 10))).toEqual(['text', 210, 64]);
  });

  it('go through a table by its rows, to the cell that is under', () => {
    const rows = rowsOf(page(box([...tableAt(100), text('a', [{ block: 3 }], 50, [190])])), 'text');
    // From the middle cell of the head, over the empty one, to the cell that goes over two columns, and out of the table.
    const head = from(rows, 105, 160);
    expect(at(head)).toEqual(['text', 155, 105]);
    const next = rowBy(rows, head, 1, 110)!;
    expect(at(next)).toEqual(['text', 155, 129]);
    expect(at(rowBy(rows, next, 1, 110))).toEqual(['text', 55, 153]);
    expect(at(rowBy(rows, from(rows, 153), 1, 10))).toEqual(['text', 50, 190]);
    expect(at(rowBy(rows, from(rows, 153, 260), -1, 210))).toEqual(['text', 255, 129]);
  });
});

describe('the text after another', () => {
  const rows = rowsOf(
    page(
      box([
        text('a', [{ block: 0 }], 50, [50]),
        text('b', ['name'], 50, [80]),
        text('b', [{ block: 0 }], 50, [100]),
      ]),
    ),
    'text',
  );
  it('is that of the next element, or the name of one before its text', () => {
    const next = (element: string, part: 'title' | 'body', way: 1 | -1) => {
      const { next, seen } = partBy(rows, { element, part }, way);
      return [next && next.thing.place, seen];
    };
    expect(next('a', 'body', 1)).toEqual([{ element: 'b', steps: ['name'] }, true]);
    expect(next('b', 'title', 1)).toEqual([{ element: 'b', steps: [{ block: 0 }] }, true]);
    expect(next('b', 'title', -1)).toEqual([{ element: 'a', steps: [{ block: 0 }] }, true]);
    expect(next('b', 'body', 1)).toEqual([null, true]);
    expect(next('c', 'body', 1)).toEqual([null, false]);
  });
});
