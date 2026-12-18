import { describe, expect, it } from 'vitest';
import type { MapBox, MapLine, MapThing, PageMap } from '$lib/api/pages';
import { tableAt } from './fixtures';
import { inwards, pathOf, renewed, same, stepOf, thereOn, wayAt, type Way } from './ways';

const size = { width: 400, height: 600 };

/** A line of words of 40 points with a space of 10 between them. */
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
    x: 50,
    y,
    width: 300,
    height: lines.length * 14,
    lines,
    ...more,
  }) satisfies MapThing;
const box = (things: MapThing[], more: Partial<MapBox> = {}): MapBox => ({
  name: 'text',
  carries: 'text',
  x: 50,
  y: 60,
  width: 300,
  height: 450,
  things,
  ...more,
});
const page = (number: number, ...boxes: MapBox[]): PageMap => ({
  number,
  stamp: number,
  left: number % 2 === 0,
  margins: { inner: 50, outer: 50, top: 60, foot: 90 },
  boxes,
});

const first = text(0, 60, [line(50, 60, 0, 6), line(50, 74, 36, 6), line(50, 88, 72, 2)]);
const second = text(1, 130, [line(50, 130, 0, 6)]);
const one = page(1, box([first, second]));

/** What clicks at some points come to take, one after another. */
function clicks(map: PageMap, ...points: [number, number][]): Way {
  let taken: Way | null = null;
  for (const [x, y] of points) taken = inwards(taken, wayAt(map, size, x, y));
  return taken!;
}
const steps = (way: Way, element?: string) => pathOf(way, element).map(stepOf);

describe('what a click takes', () => {
  it('the paragraph first, then the line, then the word, which stays', () => {
    const at: [number, number] = [110, 66];
    expect(stepOf(clicks(one, at))).toBe('thing');
    const lined = clicks(one, at, at);
    expect([stepOf(lined), lined.line]).toEqual(['line', { from: 0, to: 35, nth: 0 }]);
    const word = clicks(one, at, at, at);
    expect([stepOf(word), word.word]).toEqual(['word', { from: 6, to: 11, nth: 0 }]);
    expect(same(clicks(one, at, at, at, at), word)).toBe(true);
  });

  it('a box that holds an image by itself first, then the image; and an image in the text at once', () => {
    const image = {
      kind: 'picture',
      place: { element: 'a', steps: [{ block: 2 }] },
      style: 'figure',
      x: 260,
      y: 300,
      width: 80,
      height: 60,
    } satisfies MapThing;
    const held = box([image], {
      name: 'drawn',
      carries: 'figure',
      x: 260,
      y: 300,
      width: 80,
      height: 60,
    });
    const map = page(1, box([first, second]), held);
    const at: [number, number] = [300, 330];
    expect([stepOf(clicks(map, at)), clicks(map, at).box?.name]).toEqual(['box', 'drawn']);
    expect(stepOf(clicks(map, at, at))).toBe('thing');
    expect(clicks(map, at, at).thing?.kind).toBe('picture');
    // From a paragraph, the box again.
    expect(stepOf(clicks(map, [110, 66], at))).toBe('box');
    const inText = page(1, box([first, { ...image, x: 50, y: 150 }]));
    expect(stepOf(clicks(inText, [90, 180]))).toBe('thing');
  });

  it('the space, between two words', () => {
    const at: [number, number] = [95, 66];
    const space = clicks(one, at, at, at);
    expect([stepOf(space), space.space]).toEqual(['space', { from: 5, to: 6, nth: 0 }]);
    expect(thereOn(space, one, size)[0].area).toMatchObject({ x: 90, y: 60, width: 10 });
    // And from it to a word of the same line, one step and not two.
    expect(stepOf(inwards(space, wayAt(one, size, 110, 66)))).toBe('word');
  });

  it('what stands beside what is taken, as far in as both are of the same', () => {
    const other = clicks(one, [110, 66], [110, 66], [110, 66], [110, 80]);
    expect([stepOf(other), other.line?.from]).toEqual(['line', 36]);
    const another = clicks(one, [110, 66], [110, 66], [110, 136]);
    expect([stepOf(another), another.thing?.place.steps]).toEqual(['thing', [{ block: 1 }]]);
  });

  it('a margin, the box where nothing stands in it, and the page where nothing is at all', () => {
    expect(clicks(one, [20, 300])).toEqual({ page: 1, margin: 'inner' });
    expect(clicks(one, [380, 300])).toEqual({ page: 1, margin: 'outer' });
    expect(clicks(page(2, box([first])), [20, 300])).toEqual({ page: 2, margin: 'outer' });
    expect(clicks(one, [200, 20])).toEqual({ page: 1, margin: 'top' });
    expect(clicks(one, [200, 590])).toEqual({ page: 1, margin: 'foot' });
    expect(clicks(one, [200, 480])).toEqual({ page: 1, box: { name: 'text', nth: 0 } });
    expect(clicks(page(1), [200, 300])).toEqual({ page: 1 });
    expect(clicks({ ...page(1), margins: undefined }, [20, 300])).toEqual({ page: 1 });
  });

  it('the paragraph, where the page or its box was taken by the path', () => {
    for (const taken of [{ page: 1 }, { page: 1, box: { name: 'text', nth: 0 } }])
      expect(stepOf(inwards(taken, wayAt(one, size, 110, 66)))).toBe('thing');
    for (const over of ['document', 'element'] as const)
      expect(stepOf(inwards({ over, page: 1 }, wayAt(one, size, 110, 66)))).toBe('thing');
  });

  it('a line of a paragraph that goes on from the page before, where that is taken', () => {
    const next = page(2, box([text(1, 60, [line(50, 60, 36, 6)])]));
    const taken = clicks(one, [110, 136]);
    const on = inwards(taken, wayAt(next, size, 110, 66));
    expect([stepOf(on), on.page]).toEqual(['line', 2]);
  });
});

describe('the path', () => {
  it('leads from the page to what is taken, and from the page to the document', () => {
    const at: [number, number] = [110, 66];
    expect(steps(clicks(one, at, at, at))).toEqual(['page', 'box', 'thing', 'line', 'word']);
    expect(steps(clicks(one, [20, 300]), 'a')).toEqual(['page', 'margin']);
    expect(steps({ page: 1 }, 'a')).toEqual(['document', 'element', 'page']);
    expect(steps({ page: 1 })).toEqual(['document', 'page']);
    expect(steps({ over: 'element', element: 'a', page: 1 }, 'a')).toEqual(['document', 'element']);
    expect(steps({ over: 'document', page: 1 }, 'a')).toEqual(['document']);
  });

  it('leads to a kind from the document, and a kind stands on no page', () => {
    const kind: Way = { over: 'kind', kind: { id: 'k1', family: 'paragraph' }, page: 3 };
    expect(steps(kind, 'a')).toEqual(['document', 'kind']);
    expect(same(kind, { ...kind, kind: { id: 'k2', family: 'paragraph' } })).toBe(false);
    expect(same(kind, { ...kind, page: 1 })).toBe(true);
  });

  it('gives back what it led through', () => {
    const word = clicks(one, [110, 66], [110, 66], [110, 66]);
    const back = pathOf(word);
    expect(same(back[3], clicks(one, [110, 66], [110, 66]))).toBe(true);
    expect(same(back[2], clicks(one, [110, 66]))).toBe(true);
  });
});

describe('where it stands', () => {
  it('a thing in every column and on every page it goes on in', () => {
    const both = page(
      1,
      box([text(0, 60, [line(50, 60, 0, 2)])]),
      box([text(0, 60, [line(220, 60, 12, 2)], { x: 220 })], { name: 'text-2', x: 220 }),
    );
    const taken = clicks(both, [60, 66]);
    expect(thereOn(taken, both, size).map((there) => there.area.x)).toEqual([50, 220]);
    expect(thereOn(taken, page(2, box([first])), size)).toHaveLength(1);
    expect(thereOn({ ...taken, thing: undefined }, page(2, box([first])), size)).toEqual([]);
  });

  it('what of the page that faces it reaches onto a page, there too', () => {
    const picture = {
      ...text(0, -9, []),
      kind: 'picture' as const,
      x: -9,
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
    const left = page(4, across);
    const taken = clicks(left, [100, 40]);
    expect(taken.page).toBe(4);
    const right = { ...page(5, box([first])), facing: { page: 4, left: 300, boxes: [across] } };
    expect(thereOn(taken, right, size).map((there) => there.area.x)).toEqual([-309]);
    expect(
      thereOn({ page: 4, box: { name: 'picture', nth: 0 } }, right, size)[0].area,
    ).toMatchObject({ x: -309, width: 618 });
    // Found again after a change on its own page alone.
    expect(renewed(taken, right, size)).toBeNull();
  });

  it('an element on its own pages alone, and the document on all', () => {
    const on = (way: Way) =>
      ['a', 'b', undefined].map((on) => thereOn(way, one, { ...size, on }).length);
    expect(on({ over: 'element', element: 'a', page: 1 })).toEqual([1, 0, 0]);
    expect(on({ over: 'document', page: 1 })).toEqual([1, 1, 1]);
  });

  it('of what is turned, what it is turned about, the outermost first', () => {
    const turned = page(1, box([{ ...second, turn: 5 }], { turn: 30 }));
    const [there] = thereOn(
      { page: 1, box: { name: 'text', nth: 0 }, thing: { ...second, kind: 'text' } },
      turned,
      size,
    );
    expect(there.area.turns).toEqual([
      { x: 200, y: 285, by: 30 },
      { x: 200, y: 137, by: 5 },
    ]);
  });

  it('notes that citations made, and words in the margin, are told from each other', () => {
    const steps = [{ block: 0 }];
    const made = (at: number, y: number): MapThing => ({
      ...text(0, y, [
        { ...line(50, y, 0, 3), words: [0, 1, 2].map((i) => [50 + i * 50, 40, at, at + 1]) },
      ]),
      kind: 'note',
      place: { element: 'a', steps },
      style: 'note',
    });
    const map = page(1, box([first, made(7, 400), made(20, 420)]));
    const note = clicks(map, [60, 426]);
    expect(note.thing?.cited).toBe(20);
    expect(thereOn(note, map, size).map((there) => there.area.y)).toEqual([420]);
    // All its words came from the one citation, and are still one and another.
    const word = clicks(map, [110, 426], [110, 426], [110, 426]);
    expect(thereOn(word, map, size)[0].area).toMatchObject({ x: 100, width: 40 });
    const space = clicks(map, [145, 426], [145, 426], [145, 426]);
    expect(thereOn(space, map, size)[0].area).toMatchObject({ x: 140, width: 10 });
  });
});

describe('a table', () => {
  const caption = text(2, 150, [line(50, 150, 0, 3)], {
    kind: 'caption',
    place: { element: 'a', steps: [{ block: 2 }, 'caption'] },
  });
  const map = page(1, box([first, ...tableAt(170), caption, second]));
  const cell = (row: number, n: number) => ({ cell: [row, n] as [number, number] });

  it('gives what is in it the table and the cell on its way, and the first click takes the paragraph', () => {
    const at: [number, number] = [60, 200];
    const taken = clicks(map, at);
    expect(steps(taken)).toEqual(['page', 'box', 'table', 'cell', 'thing']);
    expect([taken.table?.kind, taken.cell]).toEqual(['table', [1, 0]]);
    expect(steps(clicks(map, at, at, at))).toEqual([
      'page',
      'box',
      'table',
      'cell',
      'thing',
      'line',
      'word',
    ]);
    // The words stand at the left of their cell: beside them it is their paragraph all the same.
    expect(clicks(map, [130, 204]).thing?.place.steps.at(-1)).toEqual({ block: 0 });
    expect(steps(clicks(map, [60, 155]))).toEqual(['page', 'box', 'thing']);
  });

  it('is left by the steps between, and come into again by a click', () => {
    const at: [number, number] = [60, 200];
    const [, , table, its] = pathOf(clicks(map, at, at));
    expect([stepOf(table), stepOf(its)]).toEqual(['table', 'cell']);
    expect(thereOn(table, map, size)[0].area).toMatchObject({ x: 50, y: 170, width: 300 });
    const [there] = thereOn(its, map, size);
    expect(there.area).toEqual({ x: 50, y: 194, width: 100, height: 24 });
    expect([there.thing?.kind, there.cell?.column]).toEqual(['table', 0]);
    for (const taken of [table, its])
      expect(stepOf(inwards(taken, wayAt(map, size, ...at)))).toBe('thing');
    // From a word in one cell to another cell of the table, its paragraph.
    const other = inwards(clicks(map, at, at, at), wayAt(map, size, 260, 204));
    expect([stepOf(other), other.cell]).toEqual(['thing', [1, 2]]);
  });

  it('is taken by a cell where that has no words there, and itself where no cell is', () => {
    const empty = clicks(map, [200, 206]);
    expect([steps(empty), empty.cell]).toEqual([
      ['page', 'box', 'table', 'cell'],
      [1, 1],
    ]);
    expect(stepOf(inwards(empty, wayAt(map, size, 200, 206)))).toBe('cell');
    // Over the words of a cell, and at the line between two.
    expect(steps(clicks(map, [60, 196]))).toEqual(['page', 'box', 'table', 'cell']);
    expect(steps(clicks(map, [60, 195]))).toEqual(['page', 'box', 'table']);
    expect(steps(clicks(map, [149, 200]))).toEqual(['page', 'box', 'table']);
    const bare = tableAt(170);
    const apart = { ...bare[0], cells: bare[0].cells!.map((c) => ({ ...c, y: c.y + 2 })) };
    expect(steps(clicks(page(1, box([apart])), [60, 171]))).toEqual(['page', 'box', 'table']);
    const narrow = { ...bare[0], x: 120, width: 150 };
    expect(steps(clicks(page(1, box([narrow])), [60, 200]))).toEqual(['page', 'box', 'table']);
  });

  it('has one cell in two places where its head is printed again, and marks it in both', () => {
    const both = page(
      1,
      box(tableAt(400, [0, 1])),
      box(tableAt(60, [0, 2]), { name: 'text-2', y: 20 }),
    );
    const next = page(2, box(tableAt(60, [0, 2])));
    const at: [number, number] = [60, 410];
    const word = clicks(both, at, at, at);
    const its = pathOf(word)[3];
    expect(stepOf(its)).toBe('cell');
    expect(thereOn(its, both, size).map((there) => there.area.y)).toEqual([400, 60]);
    expect(thereOn(word, next, size)).toHaveLength(1);
    expect(same(its, pathOf(clicks(next, [60, 70]))[3])).toBe(true);
    expect(same(its, pathOf(clicks(next, [260, 70]))[3])).toBe(false);
    // Of two pieces of it in one box, what is in one is of the cell there.
    const columns = page(
      1,
      box([...tableAt(60, [0, 1]), ...tableAt(300, [0, 2])], { height: 500 }),
    );
    expect(clicks(columns, [60, 310]).cell).toEqual([0, 0]);
  });

  it('is found again in pages made anew, and a cell that has come to another page is not there', () => {
    const at: [number, number] = [60, 200];
    const its = pathOf(clicks(map, at))[3];
    const anew = page(3, box(tableAt(60, [0, 1])));
    expect(renewed(its, anew, size)).toMatchObject({ page: 3, cell: [1, 0] });
    expect(renewed(its, page(3, box(tableAt(60, [0, 2]))), size)).toBeNull();
    expect(renewed(clicks(map, at), anew, size)?.cell).toEqual([1, 0]);
  });

  it('has no part in a note that is called in it', () => {
    const steps = [{ block: 2 }, cell(1, 0), { block: 0 }, { note: 5 }];
    const note: MapThing = {
      ...text(0, 420, [line(50, 420, 0, 4)]),
      kind: 'note',
      place: { element: 'a', steps },
    };
    const taken = clicks(page(1, box([...tableAt(170), note])), [60, 426]);
    expect(pathOf(taken).map(stepOf)).toEqual(['page', 'box', 'thing']);
    expect(taken.thing).toMatchObject({ kind: 'note' });
  });
});

describe('when the pages are made anew', () => {
  const word = clicks(one, [110, 80], [110, 80], [110, 80]);
  /** The same paragraph with its lines ended elsewhere. */
  const anew = page(
    3,
    box([text(0, 60, [line(50, 60, 0, 5), line(50, 74, 30, 5), line(50, 88, 60, 4)])]),
  );

  it('a word is the same on the line it has come to, and that line is its line', () => {
    const now = renewed(word, anew, size)!;
    expect([now.page, stepOf(now), now.word]).toEqual([3, 'word', word.word]);
    expect(now.line).toEqual({ from: 30, to: 59, nth: 0 });
  });

  it('a line is the one its first letter has come to', () => {
    const { word: _, ...taken } = word;
    expect(renewed(taken, anew, size)!.line).toEqual({ from: 30, to: 59, nth: 0 });
  });

  it('of a space that a line now ends at, the line is left', () => {
    const at: [number, number] = [245, 66];
    const space = clicks(one, at, at, at);
    expect(space.space).toEqual({ from: 23, to: 24, nth: 0 });
    expect(stepOf(renewed(space, anew, size)!)).toBe('space');
    const ended = page(1, box([text(0, 60, [line(50, 60, 0, 4), line(50, 74, 24, 10)])]));
    expect(stepOf(renewed(space, ended, size)!)).toBe('line');
  });

  it('what is there no more is not found', () => {
    expect(renewed(word, page(1, box([second])), size)).toBeNull();
    expect(renewed({ page: 1, box: { name: 'aside', nth: 0 } }, one, size)).toBeNull();
    expect(renewed({ page: 1, margin: 'top' }, page(2), size)).toEqual({ page: 2, margin: 'top' });
  });
});

/** Pages that the engine made of the documents it is tried on (`look_at_maps` in `crates/core/src/pages/map_tests.rs`). */
describe('on the pages the typesetting is tried on', () => {
  const files = import.meta.glob<PageMap>('/tests/page-maps/*.json', {
    eager: true,
    import: 'default',
  });
  expect(Object.keys(files).length).toBeGreaterThan(6);
  for (const [file, map] of Object.entries(files))
    it(`everything on ${file.split('/').at(-1)} can be taken, and its path is right`, () => {
      const { margins } = map;
      // The map does not say how large its page is: as far as anything on it reaches, with the margin.
      const right = Math.max(...map.boxes.map((b) => b.x + b.width));
      const foot = Math.max(...map.boxes.map((b) => b.y + b.height));
      const size = { width: right + 10, height: foot + 10 };
      expect(margins && Object.values(margins).every((m) => m > 0)).toBe(true);

      const turned = (about: {
        x: number;
        y: number;
        width: number;
        height: number;
        turn?: number;
      }) => {
        const a = ((about.turn ?? 0) * Math.PI) / 180;
        const [cx, cy] = [about.x + about.width / 2, about.y + about.height / 2];
        return ([x, y]: [number, number]): [number, number] => [
          cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
          cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
        ];
      };
      let [words, spaces, cells, numbers] = [0, 0, 0, 0];
      for (const box of map.boxes)
        for (const thing of box.things) {
          const seen = (x: number, y: number) => turned(box)(turned(thing)([x, y]));
          if (thing.cells) {
            // A cell is taken by the room that is under its words, or over them, and its table is on its way.
            for (const cell of thing.cells) {
              const at = seen(cell.x + cell.width / 2, cell.y + cell.height - 1.6);
              const way = wayAt(map, size, ...at);
              expect(way.table?.place).toEqual(thing.place);
              expect(way.cell).toEqual(cell.at);
              cells++;
            }
            continue;
          }
          if (!thing.lines) {
            const at = seen(thing.x + thing.width / 2, thing.y + thing.height / 2);
            const taken = clicks(map, at, at, at);
            // Words may stand on a picture: those are in front of it.
            if (map.boxes.indexOf(box) === map.boxes.length - 1)
              expect(stepOf(taken)).toBe('thing');
            continue;
          }
          for (const line of thing.lines)
            line.words.forEach(([x, width], i) => {
              const y = line.y + line.height / 2;
              const at = seen(x + width / 2, y);
              const word = clicks(map, at, at, at);
              const inTable = thing.place.steps.some((s) => typeof s === 'object' && 'cell' in s);
              // The number of a name is taken by itself, and goes no further in: where it stands with its name, there.
              const name = thing.place.steps.length === 1 && thing.place.steps[0] === 'name';
              if (name && line.words[0][2] === 0 && line.words[0][3] === 0) {
                const own = (one: MapLine['words'][number]) => one[2] !== 0 || one[3] !== 0;
                const before = thing
                  .lines!.slice(0, thing.lines!.indexOf(line))
                  .some((l) => l.words.some(own));
                if (!before && !line.words.slice(0, i + 1).some(own)) {
                  expect(steps(word)).toEqual(['page', 'box', 'thing']);
                  expect(word.thing).toMatchObject({
                    place: { element: thing.place.element, steps: ['number'] },
                    style: `${thing.style}-sign`,
                  });
                  const there = thereOn(word, map, size);
                  expect(
                    there.some((t) => t.area.x <= x && t.area.x + t.area.width >= x + width),
                  ).toBe(true);
                  numbers++;
                  return;
                }
              }
              expect(steps(word)).toEqual([
                'page',
                'box',
                ...(inTable ? ['table', 'cell'] : []),
                'thing',
                'line',
                'word',
              ]);
              expect(word.box?.name).toBe(box.name);
              expect(word.thing).toMatchObject({ kind: thing.kind, style: thing.style });
              const there = thereOn(word, map, size);
              expect(there.some((t) => t.area.x === x && t.area.width === width)).toBe(true);
              words++;

              const next = line.words[i + 1];
              const gap = next ? next[0] - x - width : 0;
              if (gap <= 0.07 * line.height) return;
              const between = seen(x + width + gap / 2, y);
              const space = clicks(map, between, between, between);
              expect(stepOf(space)).toBe('space');
              const stands = thereOn(space, map, size).map((t) => t.area);
              expect(stands.some((a) => Math.abs(a.x - x - width) < 0.01)).toBe(true);
              spaces++;
            });
        }
      expect(words).toBeGreaterThan(8);
      // The pages whose names have numbers.
      expect(numbers > 0).toBe(/article-1|thesis-11/.test(file));
      // The two pages that have a table on them.
      expect(cells > 20).toBe(/article-1|thesis-11/.test(file));
      expect(spaces).toBeGreaterThan(3);
      // Every box that nothing stands in is taken itself, where nothing is in front of it.
      for (const [i, box] of map.boxes.entries()) {
        if (box.things.length || i < map.boxes.length - 1) continue;
        const at = [box.x + box.width / 2, box.y + box.height / 2] as [number, number];
        expect(clicks(map, at).box?.name).toBe(box.name);
      }
    });
});
