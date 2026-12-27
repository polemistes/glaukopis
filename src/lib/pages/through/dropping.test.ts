import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap, PageOf } from '$lib/api/pages';
import { ELEMENTS_OF } from '$lib/projects/elements-of';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';
import { writeBody } from '$lib/project/model/blocks';
import { elementWith } from '../adding/picture';
import { drawBox, drawnBy, drawnIn } from '../drawn-boxes';
import {
  AWAY,
  boxUnder,
  columnAt,
  elementDragged,
  giveImage,
  giveToBox,
  imageDragged,
  imageFileDragged,
  newBoxAt,
  newBoxSaid,
  SHOWN_HIGH,
  takesImage,
} from './dropping';

function document() {
  const project = new Project(null);
  project.begin('The North');
  const add = (over: string, title: string) =>
    project.addChild(over, { title, body: `What ${title} says.` })!;
  const [aurora, dogs] = ['The aurora', 'The dogs let loose'].map((title) => add(PROJECT, title));
  return { project, aurora, dogs };
}

const box = (name: string, more: Partial<MapBox> = {}): MapBox => ({
  name,
  carries: 'nothing',
  path: `pages/text/boxes/${name}`,
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  things: [],
  ...more,
});

/** A page at the right, its text in two columns, with a box over it at the foot. */
const page = (boxes: MapBox[] = []): PageMap => ({
  number: 4,
  stamp: 1,
  left: false,
  design: 'text',
  margins: { inner: 50, outer: 40, top: 60, foot: 70 },
  boxes: [
    box('text', {
      carries: 'text',
      x: 50,
      y: 60,
      width: 310,
      height: 470,
      columns: [
        [50, 150],
        [210, 150],
      ],
    }),
    ...boxes,
  ],
});
const size = { width: 400, height: 600 };

describe('what is dragged onto the pages', () => {
  const { project, aurora } = document();
  const id = 'project-1';

  it('is an element of the document from the text or the list', () => {
    const fromText = { kind: 'elements', data: { project, at: PROJECT, ids: [aurora] }, label: '' };
    const fromList = { kind: ELEMENTS_OF, data: { project: id, ids: [aurora] }, label: '' };
    for (const payload of [fromText, fromList])
      expect(elementDragged(payload, project, id, PROJECT)).toBe(aurora);
  });

  it('is nothing of another document, of the document itself, or of what is no element', () => {
    const other = new Project(null);
    const list = (ids: string[], project = id) => ({
      kind: ELEMENTS_OF,
      data: { project, ids },
      label: '',
    });
    expect(elementDragged(list([aurora], 'another'), project, id, PROJECT)).toBeNull();
    expect(elementDragged(list([PROJECT]), project, id, PROJECT)).toBeNull();
    const text = { kind: 'elements', data: { project: other, ids: [aurora] }, label: '' };
    expect(elementDragged(text, project, id, PROJECT)).toBeNull();
    expect(elementDragged({ kind: 'references', data: [], label: '' }, project, id, PROJECT)).toBe(
      null,
    );
    // An element that does not stand in the document whose pages these are.
    expect(elementDragged(list([aurora]), project, id, 'elsewhere')).toBeNull();
  });
});

describe('where what is dragged goes on a page', () => {
  it('is the box in front under the pointer, but never the running text', () => {
    const map = page([box('low', { y: 400 }), box('high', { y: 420, x: 20 })]);
    expect(boxUnder(map, 50, 450)?.name).toBe('high');
    expect(boxUnder(map, 10, 450)?.name).toBe('low');
    expect(boxUnder(map, 200, 200)).toBeNull();
    expect(boxUnder(page([box('n', { byLine: true })]), 50, 50)).toBeNull();
  });

  it('is else a box as wide as the column under the pointer, or the nearest', () => {
    const map = page();
    expect(columnAt(map, size, 100)).toEqual({ x: 50, width: 150 });
    expect(columnAt(map, size, 250)).toEqual({ x: 210, width: 150 });
    expect(columnAt(map, size, 390)).toEqual({ x: 210, width: 150 });
    // One column alone is the box of the text, and a page without a text the room between its margins.
    const one = { ...map, boxes: [{ ...map.boxes[0], columns: undefined }] };
    expect(columnAt(one, size, 10)).toEqual({ x: 50, width: 310 });
    expect(columnAt({ ...map, boxes: [], left: true }, size, 10)).toEqual({ x: 40, width: 310 });
    expect(newBoxAt(map, size, 250, 200)).toEqual({
      x: 210,
      width: 150,
      y: 200,
      height: SHOWN_HIGH,
    });
    // It begins within the room of the text.
    expect(newBoxAt(map, size, 250, 590).y).toBe(600 - 70 - SHOWN_HIGH);
  });

  it('is drawn with no height, so that it is as high as what is in it, and the text goes round it', () => {
    const map = page();
    const said = newBoxSaid(map, size, newBoxAt(map, size, 250, 200), 'e1');
    expect(said).toEqual({
      carries: { element: 'e1' },
      inner: 160,
      top: 140,
      width: 150,
      away: AWAY,
    });
  });
});

describe('an element given to a box that is there', () => {
  it('is said of a box that was drawn, which then goes with the element', () => {
    const { project, aurora, dogs } = document();
    const map = page();
    const name = drawBox(project, PROJECT, map, { carries: 'nothing', inner: 0, top: 0 })!;
    expect(giveToBox(project, PROJECT, map, box(name, { drawn: true }), dogs)).toBe(true);
    expect(drawnBy(project, name)!.said.carries).toEqual({ element: dogs });
    expect(drawnIn(project)).toHaveLength(1);
    expect(aurora).toBeTruthy();
  });

  it('is said of a box of the design for the pages of its design, in the document', () => {
    const { project, dogs } = document();
    const map = { ...page(), design: 'opening' };
    giveToBox(project, PROJECT, map, box('aside', { path: 'pages/text/boxes/aside' }), dogs);
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/opening/boxes/aside/carries': { element: dogs },
    });
  });

  it('is in the box on both sides of the spine where something else of that is otherwise at the left', () => {
    const { project, dogs } = document();
    const [both, left] = ['pages/text/boxes/aside', 'pages/text/left/boxes/aside'];
    const said = { [both]: { inner: 3 }, [`${left}/inner`]: 9 };
    project.sayDesign(PROJECT, said);
    const map = { ...page(), left: true };
    giveToBox(project, PROJECT, map, box('aside', { path: left }), dogs);
    const carries = { element: dogs };
    expect(project.designSaid(PROJECT)).toEqual({ ...said, [`${both}/carries`]: carries });
    // On a page laid by hand it is on that whichever side that comes to stand on, also where the others have another at the left.
    const own = { 'pages/own': { own: true, based: 'text' }, [`${left}/carries`]: 'nothing' };
    project.sayDesign(PROJECT, own);
    giveToBox(
      project,
      PROJECT,
      { ...map, own: true, design: 'own' },
      box('aside', { path: left }),
      dogs,
    );
    expect(project.designSaid(PROJECT)).toMatchObject({
      'pages/own/boxes/aside/carries': carries,
      'pages/own/left/boxes/aside/carries': carries,
    });
  });

  it('is the same on every page that has the box where it is an image, and goes on where it is a text again', () => {
    const { project, dogs } = document();
    const map = { ...page(), design: 'opening' };
    const owl = project.addChild(PROJECT, { title: 'Owl' })!;
    const blocks = elementWith({ hash: 'a1', name: 'owl.png', extension: 'png' }).blocks;
    project.transact(() => writeBody(project.fragment(owl, 'body')!, blocks));
    const path = 'pages/text/boxes/aside';
    giveToBox(project, PROJECT, map, box('aside', { path }), owl);
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/opening/boxes/aside/carries': { element: owl },
      'pages/opening/boxes/aside/same': true,
    });
    const things = [{ kind: 'picture' }] as MapBox['things'];
    const shown = box('aside', { path, carries: 'element', said: owl, same: true, things });
    giveToBox(project, PROJECT, map, shown, dogs);
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/opening/boxes/aside/carries': { element: dogs },
    });
  });
});

describe('an image dropped on a box of a design', () => {
  const laid = { design: 'opening', once: false };
  const size = { stamp: 1, width: 400, height: 600, label: '1', laid } as unknown as PageOf;
  const as = (count: number) => ({
    pages: Array.from({ length: count }, () => size),
    asleep: new Set<string>(),
  });
  const owlIn = (project: Project) => {
    const owl = project.addChild(PROJECT, { title: 'Owl' })!;
    const { blocks } = elementWith({ hash: 'a1', name: 'owl.png', extension: 'png' });
    project.transact(() => writeBody(project.fragment(owl, 'body')!, blocks));
    return owl;
  };
  const path = 'pages/opening/boxes/cover';
  const opening = (aurora: string): PageMap => ({
    ...page(),
    design: 'opening',
    from: { element: aurora, steps: ['name'], at: 0 },
  });

  it('is for that page alone where others have the box too, each with an image of its own', () => {
    const { project, aurora } = document();
    const owl = owlIn(project);
    giveImage(project, PROJECT, opening(aurora), box('cover', { path }), owl, as(2));
    expect(project.designSaid(PROJECT)).toEqual({});
    expect(project.adjustmentsOf(aurora)).toMatchObject([
      { on: 'box', box: 'cover', said: { carries: { element: owl } } },
    ]);
  });

  it('is for all that come to be where its page is the only one of that design yet', () => {
    const { project, aurora } = document();
    const owl = owlIn(project);
    giveImage(project, PROJECT, opening(aurora), box('cover', { path }), owl, as(1));
    expect(project.designSaid(PROJECT)).toMatchObject({ [`${path}/carries`]: { element: owl } });
    expect(project.adjustmentsOf(aurora)).toEqual([]);
  });
});

describe('an image of the library dragged onto the pages', () => {
  it('is the first of those dragged that is an image, and only a box with nothing in it or an image takes it', () => {
    const isImage = (hash: string) => hash.startsWith('img');
    const files = { kind: 'library-files', data: ['pdf1', 'img2'], label: '' };
    expect(imageDragged(files, isImage)).toBe('img2');
    expect(imageDragged({ ...files, data: ['pdf1'] }, isImage)).toBeNull();
    expect(imageDragged({ kind: 'pictures', data: ['img3'], label: '' }, isImage)).toBe('img3');
    expect(imageDragged({ kind: 'elements', data: ['img3'], label: '' }, isImage)).toBeNull();
    // From outside Glaukopis, a file of this computer by its path: the first that is an image.
    const outside = { kind: 'files', data: ['/desk/Notes.pdf', '/desk/Harbour.JPG'], label: '' };
    expect(imageFileDragged(outside)).toBe('/desk/Harbour.JPG');
    expect(imageFileDragged({ ...outside, data: ['/desk/Notes.pdf'] })).toBeNull();
    expect(imageFileDragged({ ...outside, kind: 'pictures' })).toBeNull();
    expect(takesImage(box('cover', { carries: 'figure', waits: 'image' }))).toBe(true);
    expect(takesImage(box('aside', { carries: 'element', waits: 'element' }))).toBe(true);
    expect(takesImage(box('empty', { carries: 'nothing' }))).toBe(true);
    const thing = (kind: MapThing['kind']): MapThing => ({
      kind,
      place: { element: 'e1', steps: [{ block: 0 }] },
      style: 'figure',
      ...{ x: 0, y: 0, width: 10, height: 10 },
    });
    const [image, text] = [thing('picture'), thing('text')];
    const of = (things: MapThing[]) => box('b', { carries: 'element', said: 'e1', things });
    expect(takesImage(of([image]))).toBe(true);
    expect(takesImage(of([image, text]))).toBe(false);
    // One of the text that was placed stays what it is.
    expect(takesImage(box('placed', { carries: 'figure', said: 'f1', things: [image] }))).toBe(
      false,
    );
  });
});
