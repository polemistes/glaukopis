import { describe, expect, it } from 'vitest';
import type { MapBox, PageMap } from '$lib/api/pages';
import { ELEMENTS_OF } from '$lib/projects/elements-of';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';
import { drawBox, drawnBy, drawnIn } from '../drawn-boxes';
import {
  AWAY,
  boxUnder,
  columnAt,
  elementDragged,
  elementTaken,
  giveToBox,
  imageDragged,
  imageFileDragged,
  newBoxAt,
  newBoxSaid,
  OUT_OF_THE_TEXT,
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

  it('is an element of the document from the text, the list or the pages', () => {
    const fromText = { kind: 'elements', data: { project, at: PROJECT, ids: [aurora] }, label: '' };
    const fromList = { kind: ELEMENTS_OF, data: { project: id, ids: [aurora] }, label: '' };
    const fromPages = { kind: OUT_OF_THE_TEXT, data: { project: id, ids: [aurora] }, label: '' };
    for (const payload of [fromText, fromList, fromPages])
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

describe('what is taken that can be dragged out of the text', () => {
  const name = {
    kind: 'text' as const,
    place: { element: 'e1', steps: ['name' as const] },
    style: 'h',
  };
  it('is an element taken by its name or by the path', () => {
    expect(elementTaken({ page: 1, box: { name: 'text', nth: 0 }, thing: name })).toBe('e1');
    expect(elementTaken({ over: 'element', element: 'e2', page: 1 })).toBe('e2');
  });
  it('is nothing else: a paragraph, a line of the name, a box, the document', () => {
    const paragraph = { ...name, place: { element: 'e1', steps: [{ block: 0 }] } };
    const at = { page: 1, box: { name: 'text', nth: 0 } };
    expect(elementTaken({ ...at, thing: paragraph })).toBeNull();
    expect(elementTaken({ ...at, thing: name, line: { from: 0, to: 4, nth: 0 } })).toBeNull();
    expect(elementTaken(at)).toBeNull();
    expect(elementTaken({ over: 'document', page: 1 })).toBeNull();
    expect(elementTaken(null)).toBeNull();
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
});

describe('an image of the library dragged onto the pages', () => {
  it('is the first of those dragged that is an image, and only a box that waits for one or has one takes it', () => {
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
    expect(takesImage(box('mark', { carries: 'image' }))).toBe(true);
    expect(takesImage(box('aside', { carries: 'element', waits: 'element' }))).toBe(false);
  });
});
