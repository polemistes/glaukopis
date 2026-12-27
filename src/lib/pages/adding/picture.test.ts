import { describe, expect, it } from 'vitest';
import type { MapThing, PageMap } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { drawBox, drawnIn } from '../drawn-boxes';
import { saidOf } from './adding';
import { newForBox } from '$lib/document/boxes';
import { anotherImage, elementWith, figureInto, nearestText, placeFor } from './picture';

/** A document of two elements, the first of three paragraphs. */
function document() {
  const project = new Project(null);
  project.begin('The North');
  const a = project.addChild(PROJECT, { title: 'The aurora', body: 'One.\nTwo.\nThree.' })!;
  const b = project.addChild(PROJECT, { title: 'The bear', body: 'Four.' })!;
  return { project, a, b };
}

const text = (element: string | null, steps: MapThing['place']['steps'], y: number): MapThing => ({
  kind: 'text',
  place: { element, steps },
  style: 'text',
  x: 50,
  y,
  width: 300,
  height: 30,
  lines: [{ x: 50, y, base: y + 9, width: 300, height: 12, words: [[50, 40, 0, 4]] }],
});

const page = (things: MapThing[]): PageMap => ({
  number: 1,
  stamp: 1,
  left: false,
  design: 'text',
  margins: { inner: 50, outer: 40, top: 60, foot: 70 },
  boxes: [{ name: 'text', carries: 'text', x: 50, y: 60, width: 300, height: 500, things }],
});

const picture = { hash: 'h1', name: 'moon.png', extension: 'png', width: 600 };

describe('where a picture that is drawn goes into the text', () => {
  it('is after the paragraph nearest to where it was drawn', () => {
    const { project, a } = document();
    const map = page([
      text(a, ['name'], 60),
      text(a, [{ block: 0 }], 100),
      text(a, [{ block: 1 }], 200),
    ]);
    const drawn = { x: 60, y: 190, width: 100, height: 60 };
    expect(nearestText(map, drawn)?.place.steps).toEqual([{ block: 1 }]);
    expect(placeFor(project, map, null, drawn)).toEqual({
      element: a,
      index: 2,
      steps: [{ block: 2 }],
    });
  });

  it('is before the paragraph where that goes on to the next page', () => {
    const { project, a } = document();
    const map = page([text(a, [{ block: 0 }], 100), text(a, [{ block: 1 }], 500)]);
    const next = page([text(a, [{ block: 1 }], 60), text(a, [{ block: 2 }], 100)]);
    const drawn = { x: 60, y: 480, width: 100, height: 60 };
    expect(placeFor(project, map, next, drawn)).toMatchObject({ element: a, index: 1 });
  });

  it('is at the start of the text where the name of an element is nearest', () => {
    const { project, b } = document();
    const map = page([text(b, ['name'], 60)]);
    expect(placeFor(project, map, null, { x: 60, y: 70, width: 20, height: 20 })).toMatchObject({
      element: b,
      index: 0,
    });
  });

  it('is beside something and its captions, and parts none of them from it', () => {
    const project = new Project(null);
    project.begin('The North');
    const a = project.addChild(PROJECT, { title: 'The aurora', body: 'One.' })!;
    const paragraph = (name: string, text: string): Block => ({
      kind: 'paragraph',
      name,
      content: [{ kind: 'text', text, marks: {} }],
      indent: 0,
    });
    const cell = { content: [paragraph('text', 'A cell.')], colspan: 1, rowspan: 1, header: false };
    const rows = [[cell]];
    const table: Block = { kind: 'table', id: 't1', rows, width: 100 };
    const blocks = [
      paragraph('table-caption', 'Table 1. '),
      table,
      paragraph('text', 'Two.'),
      elementWith(picture).blocks[0],
      paragraph('caption', 'Figure 1. '),
      paragraph('caption', 'Source. '),
      paragraph('text', 'Three.'),
    ];
    project.transact(() => writeBody(project.fragment(a, 'body')!, blocks));
    const map = page([0, 4, 5].map((block) => text(a, [{ block }], 100 + 50 * block)));
    const at = (y: number, next: PageMap | null = null) =>
      placeFor(project, map, next, { x: 60, y, width: 100, height: 10 });
    // Near the caption of the table it goes before that, and near those of the image after both.
    expect(at(90)).toEqual({ element: a, index: 0, steps: [{ block: 0 }] });
    for (const y of [310, 360])
      expect(at(y)).toEqual({ element: a, index: 6, steps: [{ block: 6 }] });
    // Where they go on on the next page it is before the image itself.
    expect(at(360, page([text(a, [{ block: 5 }], 60)]))?.index).toBe(3);
  });

  it('is never in what is the same on every page, as its number, however near that is', () => {
    const { project, a, b } = document();
    const map = page([text(a, ['name'], 60)]);
    const number = { ...map.boxes[0], name: 'number', carries: 'element' as const, y: 500 };
    const things = [text(b, [{ block: 0 }], 500)];
    const drawn = { x: 60, y: 480, width: 100, height: 60 };
    const with_ = (same: boolean) => ({
      ...map,
      boxes: [...map.boxes, { ...number, same, things }],
    });
    expect(placeFor(project, with_(false), null, drawn)?.element).toBe(b);
    expect(placeFor(project, with_(true), null, drawn)?.element).toBe(a);
  });

  it('is nowhere where the page has no text of the writer’s', () => {
    const { project } = document();
    const made = text(null, [{ made: 0 }], 100);
    expect(
      placeFor(project, page([made]), null, { x: 60, y: 100, width: 20, height: 20 }),
    ).toBeNull();
    expect(placeFor(project, page([]), null, { x: 60, y: 100, width: 20, height: 20 })).toBeNull();
  });
});

describe('a picture that is added', () => {
  it('is a figure in the text, and a box on the page that names it and goes with it', () => {
    const { project, a } = document();
    const map = page([text(a, [{ block: 0 }], 100)]);
    const into = placeFor(project, map, null, { x: 60, y: 120, width: 100, height: 60 })!;
    const figure = figureInto(project, into, picture)!;
    const blocks = project.blocksOf(a);
    expect(blocks.map((block) => block.kind)).toEqual([
      'paragraph',
      'figure',
      'paragraph',
      'paragraph',
    ]);
    expect(blocks[1]).toMatchObject({ kind: 'figure', id: figure, file: 'h1', extension: 'png' });
    const drawn = { rect: { x: 60, y: 120, width: 100, height: 60 } };
    const said = saidOf('picture', drawn, map, { width: 400 }, figure);
    const name = drawBox(project, PROJECT, map, said, { element: into.element, steps: into.steps });
    const [box] = drawnIn(project);
    expect(box).toMatchObject({ box: name, element: a, said: { carries: { figure } } });
    // Without a letter of the page: it stands where the text comes to the picture.
    expect(box.from).toBeUndefined();
  });

  it('is taken back by one undo, the figure and the box', () => {
    const { project, a } = document();
    const map = page([text(a, [{ block: 0 }], 100)]);
    project.checkpoint();
    const rect = { x: 60, y: 120, width: 100, height: 60 };
    project.transact(() => {
      const into = placeFor(project, map, null, rect)!;
      const figure = figureInto(project, into, picture)!;
      const said = saidOf('picture', { rect }, map, { width: 400 }, figure);
      drawBox(project, PROJECT, map, said, { element: a });
    });
    project.checkpoint();
    expect(drawnIn(project)).toHaveLength(1);
    project.undo();
    expect(drawnIn(project)).toHaveLength(0);
    expect(project.blocksOf(a).map((block) => block.kind)).toEqual([
      'paragraph',
      'paragraph',
      'paragraph',
    ]);
  });
});

describe('an image in an element of its own', () => {
  it('is called as its file, and becomes another with the name of that, unless the writer gave it one', () => {
    const project = new Project(null);
    project.begin('The North');
    const picture = (hash: string, name: string) => ({ hash, name, extension: 'jpg' });
    const id = newForBox(project, PROJECT, elementWith(picture('a', 'owl.at.night.jpg')));
    const now = () => [project.node(id)!.title, project.node(id)!.set.map((one) => one.file)];
    expect(now()).toEqual(['owl.at.night', ['a']]);
    anotherImage(project, id, picture('b', 'moon.jpg'));
    expect(now()).toEqual(['moon', ['b']]);
    project.setTitle(id, 'The mark');
    anotherImage(project, id, picture('c', 'sun.jpg'));
    expect(now()).toEqual(['The mark', ['c']]);
  });
});
