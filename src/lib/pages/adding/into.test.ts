import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { afterSelected, goesAt, placeIn, takesImage } from './into';
import { blocksInto, elementWith, figureIn } from './picture';

/** A document of two elements, the first of three paragraphs. */
function document() {
  const project = new Project(null);
  project.begin('The North');
  const a = project.addChild(PROJECT, { title: 'The aurora', body: 'One.\nTwo.\nThree.' })!;
  const b = project.addChild(PROJECT, { title: 'The bear', body: 'Four.' })!;
  return { project, a, b };
}

const text = (
  element: string | null,
  steps: MapThing['place']['steps'],
  y: number,
  x = 50,
): MapThing => ({
  kind: 'text',
  place: { element, steps },
  style: 'text',
  ...{ x, y, width: 300, height: 30 },
  lines: [{ x, y, base: y + 9, width: 300, height: 12, words: [[x, 40, 0, 4]] }],
});
const box = (name: string, things: MapThing[], more: Partial<MapBox> = {}): MapBox => ({
  ...{ name, carries: 'text', x: 50, y: 60, width: 300, height: 500, things },
  ...more,
});
const page = (...boxes: MapBox[]): PageMap => ({
  number: 1,
  stamp: 1,
  left: false,
  design: 'text',
  margins: { inner: 50, outer: 40, top: 60, foot: 70 },
  boxes,
});
/** Where something goes in the first box of a page, let go of so far down, or after the last that stands there. */
function at(project: Project, map: PageMap, y?: number, next: PageMap | null = null) {
  const point = y === undefined ? undefined : { x: 100, y };
  const into = placeIn(project, PROJECT, { map, next }, map.boxes[0], point);
  return into && { element: into.element, index: into.index, line: into.line.y };
}

describe('where an image goes into the text of a box', () => {
  it('is over the paragraph that it was let go of on, or under it, whichever is nearer', () => {
    const { project, a } = document();
    const map = page(box('text', [text(a, [{ block: 0 }], 100), text(a, [{ block: 1 }], 200)]));
    expect(at(project, map, 210)).toEqual({ element: a, index: 1, line: 200 });
    expect(at(project, map, 220)).toEqual({ element: a, index: 2, line: 230 });
    // Between two it is beside the nearest, and under the last of them after that.
    expect(at(project, map, 140)).toEqual({ element: a, index: 1, line: 130 });
    expect(at(project, map, 500)).toEqual({ element: a, index: 2, line: 230 });
  });

  it('is after the last that stands there, where the box is selected', () => {
    const { project, a } = document();
    const map = page(box('text', [text(a, ['name'], 60), text(a, [{ block: 0 }], 100)]));
    expect(at(project, map)).toEqual({ element: a, index: 1, line: 130 });
  });

  it('is before the paragraph where that goes on on the next page, or in the next column', () => {
    const { project, a } = document();
    const map = page(box('text', [text(a, [{ block: 0 }], 100), text(a, [{ block: 1 }], 500)]));
    const next = page(box('text', [text(a, [{ block: 1 }], 60)]));
    expect(at(project, map, 529, next)).toMatchObject({ index: 1, line: 500 });
    const columns = page(
      box('text', [text(a, [{ block: 1 }], 500), text(a, [{ block: 1 }], 60, 400)]),
    );
    expect(at(project, columns, 529)).toMatchObject({ index: 1, line: 500 });
    // What is the same on every page goes on on none.
    const same = page(box('head', [text(a, [{ block: 1 }], 60)], { same: true }));
    expect(at(project, same, 89, next)).toMatchObject({ index: 2 });
  });

  it('is at the start of the text where the name of an element is nearest', () => {
    const { project, b } = document();
    expect(at(project, page(box('text', [text(b, ['name'], 60)])), 70)).toMatchObject({
      element: b,
      index: 0,
    });
  });

  it('is beside something and its captions, and parts none of them from it', () => {
    const project = new Project(null);
    project.begin('The North');
    const a = project.addChild(PROJECT, { title: 'The aurora', body: 'One.' })!;
    const paragraph = (name: string, text: string): Block => ({
      ...{ kind: 'paragraph', name, indent: 0 },
      content: [{ kind: 'text', text, marks: {} }],
    });
    const cell = { content: [paragraph('text', 'A cell.')], colspan: 1, rowspan: 1, header: false };
    const blocks: Block[] = [
      paragraph('table-caption', 'Table 1. '),
      { kind: 'table', id: 't1', rows: [[cell]], width: 100 },
      paragraph('text', 'Two.'),
      elementWith({ hash: 'h1', name: 'moon.png', extension: 'png' }).blocks[0],
      paragraph('caption', 'Figure 1. '),
      paragraph('caption', 'Source. '),
      paragraph('text', 'Three.'),
    ];
    project.transact(() => writeBody(project.fragment(a, 'body')!, blocks));
    const map = page(
      box(
        'text',
        [0, 4, 5].map((block) => text(a, [{ block }], 100 + 50 * block)),
      ),
    );
    // Near the caption of the table it goes before that, and near those of the image after both.
    expect(at(project, map, 129)?.index).toBe(0);
    for (const y of [301, 379]) expect(at(project, map, y)?.index).toBe(6);
    // Where they go on on the next page it is before the image itself.
    const next = page(box('text', [text(a, [{ block: 5 }], 60)]));
    expect(at(project, map, 379, next)?.index).toBe(3);
  });

  it('is the start of a text that nothing is written in yet, and nowhere where there is none of the writer’s', () => {
    const { project } = document();
    const empty = project.addChild(PROJECT, { title: '' })!;
    const of = { carries: 'element' as const, said: empty };
    expect(at(project, page(box('b', [], of)))).toMatchObject({ element: empty, index: 0 });
    expect(at(project, page(box('text', [text(null, [{ made: 0 }], 100)])), 110)).toBeNull();
    expect(at(project, page(box('text', [])), 110)).toBeNull();
    const bare = new Project(null);
    bare.begin('The North');
    expect(at(bare, page(box('text', [])), 110)).toMatchObject({ element: PROJECT, index: 0 });
  });
});

describe('where an image goes into a table', () => {
  /** A text with a table of two cells, the first with a line in it, and a paragraph under that. */
  function withTable() {
    const project = new Project(null);
    project.begin('The North');
    const a = project.addChild(PROJECT, { title: 'The aurora', body: '' })!;
    const words = (text: string): Block => ({
      ...{ kind: 'paragraph', name: 'text', indent: 0 },
      content: text ? [{ kind: 'text', text, marks: {} }] : [],
    });
    const cell = (text: string) => ({
      content: [words(text)],
      colspan: 1,
      rowspan: 1,
      header: false,
    });
    const table: Block = {
      kind: 'table',
      id: 't',
      rows: [[cell('A cell.'), cell('')]],
      width: 100,
    };
    project.transact(() => writeBody(project.fragment(a, 'body')!, [table, words('Two.')]));
    const at = { x: 50, y: 100, width: 300, height: 40 };
    const cells = [0, 1].map((n) => ({
      at: [0, n],
      ...at,
      x: 50 + 150 * n,
      width: 150,
      column: n,
    }));
    const there = { place: { element: a, steps: [{ block: 0 }] }, style: 'table', cells };
    const inside = text(a, [{ block: 0 }, { cell: [0, 0] }, { block: 0 }], 105);
    const map = page(
      box('text', [
        { ...at, ...there, kind: 'table' } as MapThing,
        { ...inside, width: 150, height: 12 },
        text(a, [{ block: 1 }], 150),
      ]),
    );
    const goes = (x: number, y: number) =>
      goesAt(project, PROJECT, { map, next: null }, { x, y })?.into;
    return { project, a, map, goes };
  }
  const kinds = (project: Project, a: string) => {
    const [table, ...more] = project.blocksOf(a);
    const cells = table.kind === 'table' ? table.rows[0] : [];
    return [...cells.map(({ content }) => content), more].map((all) => all.map(({ kind }) => kind));
  };

  it('is in the cell that it was let go of in, and as wide a part of that as it is large', () => {
    const { project, a, goes } = withTable();
    const small = { hash: 'h1', name: 'moon.png', extension: 'png', width: 238 };
    const put = (x: number, y: number) => {
      const into = goes(x, y)!;
      blocksInto(project, into, figureIn(project, into, small));
    };
    put(100, 130);
    expect(kinds(project, a)).toEqual([['paragraph', 'figure'], ['paragraph'], ['paragraph']]);
    // One in which nothing is written has it in the place of its empty paragraph.
    put(300, 130);
    expect(kinds(project, a)).toEqual([['paragraph', 'figure'], ['figure'], ['paragraph']]);
    const [table] = project.blocksOf(a);
    expect(table.kind === 'table' && table.rows[0][1].content[0]).toMatchObject({ width: 50 });
    // Beside the table it is in the text.
    put(100, 146);
    expect(kinds(project, a).at(-1)).toEqual(['figure', 'paragraph']);
  });

  it('is in the cell that is selected, and after the table where that is', () => {
    const { project, a, map } = withTable();
    const [table] = map.boxes[0].things;
    const of = { kind: 'table' as const, place: table.place, style: 'table' };
    const way = { page: 1, box: { name: 'text', nth: 0 }, table: of };
    const after = (more = {}) =>
      afterSelected(project, { map, next: null }, { ...way, ...more })?.into;
    expect(after({ cell: [0, 0] })).toMatchObject({ index: 1, share: 0.5 });
    expect(after()).toMatchObject({ element: a, index: 1 });
    // Not among the others: all that the project has would be compared with itself.
    expect(after()?.holder === project.fragment(a, 'body')).toBe(true);
    const word = map.boxes[0].things[2];
    const text = { kind: 'text' as const, place: word.place, style: 'text' };
    expect(after({ table: undefined, thing: text })).toBeUndefined();
  });
});

describe('what an image goes into where it is let go of', () => {
  it('is what is in front there that can have it: a box with nothing in it, or a text', () => {
    const { project, a, b } = document();
    const map = page(
      box('text', [text(a, [{ block: 0 }], 100)]),
      box('aside', [text(b, [{ block: 0 }], 300)], {
        ...{ carries: 'element', said: b, y: 290, height: 50 },
      }),
      box('empty', [], { carries: 'nothing', y: 400, height: 50 }),
      box('number', [], { carries: 'number', y: 560, height: 20 }),
    );
    const goes = (y: number, x = 100) => goesAt(project, PROJECT, { map, next: null }, { x, y });
    expect(goes(110)).toMatchObject({ box: { name: 'text' }, into: { element: a } });
    expect(goes(310)).toMatchObject({ box: { name: 'aside' }, into: { element: b } });
    expect(goes(420)?.box.name).toBe('empty');
    expect(goes(420)?.into).toBeUndefined();
    // Beside all of them, and over what no image can stand in, there is none.
    expect([goes(110, 20), goes(570)]).toEqual([null, null]);
  });

  it('takes the place of what a box has that shows an image and nothing else', () => {
    const of = (carries: MapBox['carries'], things: MapThing[], more: Partial<MapBox> = {}) =>
      takesImage(box('b', things, { carries, said: 'e1', ...more }));
    const words = text('e1', [{ block: 1 }], 100);
    const image: MapThing = { ...words, kind: 'picture', lines: undefined };
    expect(of('figure', [], { waits: 'image' })).toBe(true);
    expect(of('element', [], { waits: 'element' })).toBe(true);
    expect(of('nothing', [])).toBe(true);
    expect(of('element', [image])).toBe(true);
    // One of a text that has a place of its own too.
    expect(of('figure', [image])).toBe(true);
    expect(of('element', [image, words])).toBe(false);
  });
});
