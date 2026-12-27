import { describe, expect, it } from 'vitest';
import type { MapBox, MapLine, MapThing, PageMap } from '$lib/api/pages';
import { PT_PER, type Dial, type DialId, type Taken } from './adjusting';
import { draggedTo, edgeAt, edgesOf } from './dragging';
import { tableAt } from './fixtures';
import { thereOn, type Way } from './ways';

const size = { stamp: 1, width: 400, height: 600, label: '1' };
const thing = (more: Partial<MapThing> = {}): MapThing => ({
  kind: 'text',
  place: { element: 'a', steps: [{ block: 0 }] },
  style: 'text',
  x: 50,
  y: 60,
  width: 300,
  height: 100,
  lines: [],
  ...more,
});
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
const page = (more: Partial<PageMap> = {}): PageMap => ({
  number: 1,
  stamp: 1,
  left: false,
  margins: { inner: 50, outer: 70, top: 60, foot: 90 },
  boxes: [box([thing()])],
  ...more,
});
const dial = (id: DialId, value: number, unit: 'mm' | 'pt' = 'mm'): Dial => ({
  id,
  name: id,
  of: 'length',
  value,
  unit,
  step: 1,
  least: 0,
  less: '',
  more: '',
  here: [],
  paths: null,
});
const taken = (way: Partial<Way>, map = page()): Taken => {
  const whole: Way = { page: 1, ...way };
  return { way: whole, page: size, map, there: thereOn(whole, map, size)[0] };
};
const ALL = ['inner', 'outer', 'top', 'foot', 'hungWidth', 'columnWidth', 'space', 'boxWidth'];
const edges = (way: Partial<Way>, map = page(), dials = ALL.map((id) => dial(id, 50))) =>
  edgesOf(taken(way, map), dials).map(({ side, at, by }) => [side, at, by]);

describe('the edges that something is dragged by', () => {
  it('of a page are those of its margins, each towards the text; the page at the left has them on its other side', () => {
    expect(edges({})).toEqual([
      ['right', 50, 1],
      ['left', 330, -1],
      ['foot', 60, 1],
      ['top', 510, -1],
    ]);
    const left = page({ left: true });
    expect(edges({}, left).slice(0, 2)).toEqual([
      ['left', 350, -1],
      ['right', 70, 1],
    ]);
    expect(edges({}, page({ margins: undefined }))).toEqual([]);
  });

  it('of a box are none: it is moved and made larger by its sides, corners and inside', () => {
    const way = { box: { name: 'notes', nth: 0 } };
    const notes = page({ boxes: [box([], { name: 'notes', carries: 'notes' })] });
    expect(edges(way, notes)).toEqual([]);
  });

  it('of an image is the side that stands free, and both where it stands in the middle', () => {
    const at = (x: number, width: number, more: MapThing[] = []) => {
      const picture = thing({ kind: 'picture', style: 'figure', x, width, lines: undefined });
      const { kind, place, style } = picture;
      const map = page({ boxes: [box([...more, picture])] });
      return edges({ box: { name: 'text', nth: 0 }, thing: { kind, place, style } }, map);
    };
    expect(at(50, 100)).toEqual([['right', 150, 1]]);
    expect(at(250, 100)).toEqual([['left', 250, -1]]);
    expect(at(150, 100)).toEqual([
      ['left', 150, -2],
      ['right', 250, 2],
    ]);
    // In a cell the end of its column, which grows with it.
    const [table] = tableAt(60);
    const cell: [number, number] = [1, 1];
    const place = { ...table.place, steps: [...table.place.steps, { cell }, { block: 0 }] };
    const picture = thing({ kind: 'picture', style: 'figure', x: 160, width: 80, place });
    const way = {
      box: { name: 'text', nth: 0 },
      table: { kind: table.kind, place: table.place, style: table.style },
      cell,
      thing: { kind: picture.kind, place, style: picture.style },
    };
    expect(edges(way, page({ boxes: [box([table, picture])] }))).toEqual([['right', 240, 1]]);
    // In the first of two columns, at its right side.
    const columns = [thing({ width: 140 }), thing({ x: 210, width: 140 })];
    expect(at(90, 100, columns)).toEqual([['left', 90, -1]]);
  });

  it('goes as far as the column, whatever caption the thing has, which is only as wide as that', () => {
    const table = thing({ kind: 'table', style: 'table', x: 140, width: 120, lines: undefined });
    const caption = thing({ style: 'table-caption', x: 140, width: 120 });
    const { kind, place, style } = table;
    const way = { box: { name: 'text', nth: 0 }, table: { kind, place, style } } as Partial<Way>;
    const most = (more: Partial<MapBox>, ...others: MapThing[]) =>
      edgesOf(taken(way, page({ boxes: [box([caption, table, ...others], more)] })), [
        dial('hungWidth', 120),
      ]).map((edge) => edge.most);
    expect(most({})).toEqual([300, 300]);
    // The column of the box that it stands in, and the text beside which the margins of its element leave less.
    expect(
      most({
        columns: [
          [50, 140],
          [210, 140],
        ],
      }),
    ).toEqual([300, 300]);
    expect(
      most({
        columns: [
          [120, 160],
          [290, 60],
        ],
      }),
    ).toEqual([160, 160]);
    expect(most({}, thing({ x: 100, width: 200 }))).toEqual([200, 200]);
  });

  it('of a table is the side that stands free, and of a cell the end of its column', () => {
    const things = tableAt(60);
    const at = (way: Partial<Way>, wide: Partial<MapThing> = {}, dials?: Dial[]) => {
      const [table, ...texts] = things;
      const whole = { ...table, ...wide };
      const { kind, place, style } = whole;
      const of = { box: { name: 'text', nth: 0 }, table: { kind, place, style }, ...way };
      return edges(of, page({ boxes: [box([whole, ...texts])] }), dials);
    };
    expect(at({}, { width: 200 })).toEqual([['right', 250, 1]]);
    // As wide as the text, whose cells are no columns that it stands in.
    expect(at({})).toEqual([
      ['left', 50, -2],
      ['right', 350, 2],
    ]);
    expect(at({ cell: [1, 1] })).toEqual([['right', 250, 1]]);
    expect(at({ cell: [2, 0] }, {}, [])).toEqual([]);
  });

  it('of a space is its end, which is at the left where one reads from the right', () => {
    const line = (...words: [number, number, number, number][]): MapLine => ({
      x: 50,
      y: 60,
      base: 70,
      width: 300,
      height: 12,
      words,
    });
    const at = (of: MapLine) => {
      const { kind, place, style } = thing();
      const way = {
        box: { name: 'text', nth: 0 },
        thing: { kind, place, style },
        line: { from: 0, to: 11, nth: 0 },
        space: { from: 5, to: 6, nth: 0 },
      };
      return edges(way, page({ boxes: [box([thing({ lines: [of] })])] }));
    };
    expect(at(line([50, 40, 0, 5], [95, 40, 6, 11]))).toEqual([['right', 95, 1]]);
    expect(at(line([50, 40, 6, 11], [95, 40, 0, 5]))).toEqual([['left', 90, -1]]);
  });

  it('of what was made smaller with its text grows by as much more than it is moved', () => {
    const picture = thing({ kind: 'picture', style: 'figure', width: 100, scale: 0.5 });
    const { kind, place, style } = picture;
    const way = { box: { name: 'text', nth: 0 }, thing: { kind, place, style } };
    const [edge] = edgesOf(taken(way, page({ boxes: [box([picture])] })), [dial('hungWidth', 200)]);
    // It is dragged from what it is as it stands, in the measure in which it is said.
    expect([edge.at, edge.by, edge.was]).toEqual([150, 2, 200]);
    const to = draggedTo(edge, dial('width', 200, 'pt'), 10);
    // Twenty points more of it are ten on the page, where its edge is then.
    expect([to, edgeAt(edge, 200, to)]).toEqual([220, 160]);
  });
});

describe('a length that is dragged', () => {
  const [inner] = edgesOf(taken({}), [dial('inner', 50)]);
  const mm = (points: number) => Math.round((points / PT_PER.mm) * 1000) / 1000;

  it('goes by half millimetres, and that of a space by tenths of a point', () => {
    expect(mm(draggedTo(inner, dial('width', 50), 0))).toBe(17.5);
    expect(mm(draggedTo(inner, dial('width', 50), 10))).toBe(21);
    expect(draggedTo(inner, dial('width', 3, 'pt'), 0.43)).toBe(3.4);
    // Of what grows to both sides, twice as far as its side is moved.
    const both = { ...inner, by: -2 };
    expect(draggedTo(both, dial('width', 30, 'pt'), -5)).toBe(40);
    expect(edgeAt(both, 30, 40)).toBe(inner.at - 5);
  });

  it('is never nought, and leaves something between two margins', () => {
    expect(mm(draggedTo(inner, dial('width', 50), -500))).toBe(0.5);
    const most = draggedTo(inner, dial('width', 50), 500);
    expect(most).toBeLessThanOrEqual(400 - 70 - 10 * PT_PER.mm);
    expect(most).toBeGreaterThan(400 - 70 - 11 * PT_PER.mm);
  });
});
