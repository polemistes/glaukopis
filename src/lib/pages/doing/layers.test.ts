import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap } from '$lib/api/pages';
import type { Says } from '$lib/api/text';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { newForBox, PAGE_NUMBER } from '$lib/document/boxes';
import { lineOf, tableAt } from '../fixtures';
import { boxName } from '../told';
import { waysAt } from '../ways';
import { isOn, layersAt, layersOf } from './layers';

const project = new Project(null);
project.begin('The sea');
const tides = project.addChild(PROJECT, {
  title: 'The tides',
  body: 'Twice a day the sea rises, and twice it falls again.',
})!;
const number = newForBox(project, PROJECT, { name: '@page-number', blocks: PAGE_NUMBER });
const about = { project, called: {}, at: PROJECT, pages: [], single: false, boxed: {} };
const size = { width: 400, height: 600 };

const text = (from: number): MapThing => ({
  kind: 'text',
  place: { element: tides, steps: [{ block: 0 }] },
  style: 'text',
  x: 50,
  y: 50,
  width: 100,
  height: 12,
  lines: [lineOf(50, 50, from, 2)],
});
const box = (name: string, more: Partial<MapBox> = {}): MapBox => ({
  name,
  carries: 'nothing',
  x: 50,
  y: 50,
  width: 100,
  height: 20,
  things: [],
  ...more,
});
const map = (...boxes: MapBox[]): PageMap => ({ number: 3, stamp: 1, left: false, boxes });

describe('what a box is called', () => {
  it('is what is in it, or what it waits for, and else a line or a shape where it is seen', () => {
    const names = [
      box('a', { carries: 'element', said: tides }),
      box('a', { carries: 'figure', waits: 'image' }),
      box('a', { carries: 'element', waits: 'element' }),
      box('a'),
      box('a', { ground: '#b0412f' }),
      box('a', { height: 1, border: '#1f2528' }),
    ].map(boxName);
    expect(names).toEqual(['Text box', 'Image box', 'Element box', 'Box', 'Shape', 'Line']);
  });
});

describe('what lies on a page', () => {
  it('is told from front to back, by what each is and its first words', () => {
    const picture: MapThing = { ...text(0), kind: 'picture', style: 'figure', lines: undefined };
    const layers = layersOf(
      map(
        box('text', { carries: 'text', things: [text(12)] }),
        box('side', { carries: 'element', said: tides, things: [text(0)] }),
        box('number', { carries: 'element', said: number }),
        box('owl', { carries: 'figure', things: [picture] }),
        box('rule', { height: 1, border: '#1f2528' }),
        box('circle', { ground: '#b0412f', shape: 'round' }),
        box('shape'),
      ),
      about,
    );
    expect(layers.map(({ name, words }) => [name, words])).toEqual([
      ['Box', null],
      ['Shape', null],
      ['Line', null],
      ['Image', null],
      ['Text box', 'Page number'],
      ['Text box', 'The tides'],
      // The words that the text has on this page, and no more of them than are shown.
      ['Text box', 'the sea rises, and twice it…'],
    ]);
    expect(layers[0].way).toEqual({ page: 3, box: { name: 'shape', nth: 0 } });
  });

  it('is of a text with a field alone what that says, or what it is called where that is not known', () => {
    const words = (says: Says, told?: string) => {
      const said = newForBox(project, PROJECT, { blocks: [paragraph([{ kind: 'field', says }])] });
      const called = told ? { [said]: told } : {};
      return layersOf(map(box('a', { carries: 'element', said })), { ...about, called })[0].words;
    };
    expect([words('title', 'The sea'), words('page')]).toEqual(['The sea', 'Page number']);
  });

  it('is said once where the name and the first words are the same', () => {
    const notes = project.addChild(PROJECT, { title: 'Text box', body: '' })!;
    const [layer] = layersOf(map(box('a', { carries: 'element', said: notes })), about);
    expect([layer.name, layer.words]).toEqual(['Text box', null]);
  });

  it('has several boxes of one name each by itself, but those beside their lines once', () => {
    const notes = [0, 1, 2].map((n) => box('notes', { carries: 'notes', byLine: true, y: 50 + n }));
    const layers = layersOf(map(...notes, box('a'), box('a')), about);
    expect(layers.map(({ way }) => way.box)).toEqual([
      { name: 'a', nth: 1 },
      { name: 'a', nth: 0 },
      { name: 'notes', nth: 0 },
    ]);
  });

  it('is at a point as a click finds it there, also turned, and last the page', () => {
    // Lying from 50 to 150, and from 50 to 70; turned a quarter it stands from 90 to 110, and from 10 to 110.
    const all = map(box('under'), box('turned', { turn: 90 }));
    const at = (x: number, y: number) =>
      layersAt(waysAt(all, x, y), all, size, about).map(({ way }) => way.box?.name);
    expect(at(100, 60)).toEqual(['turned', 'under', undefined]);
    expect(at(60, 60)).toEqual(['under', undefined]);
    expect(at(100, 20)).toEqual(['turned', undefined]);
    expect(at(60, 20)).toEqual([undefined]);
    expect(isOn({ page: 3 }, all, size, 1, 1)).toBe(true);
  });

  it('has the cell, the table and the image of a text before its box, and not what a box holds by itself', () => {
    const picture: MapThing = { ...text(0), kind: 'picture', style: 'figure', lines: undefined };
    const names = (...boxes: MapBox[]) => {
      const all = map(...boxes);
      return layersAt(waysAt(all, 60, 60), all, size, about).map(({ name }) => name);
    };
    const running = (things: MapThing[]) => box('text', { carries: 'text', things, height: 90 });
    expect(names(running([picture]))).toEqual(['Image', 'Text box', 'Page 3']);
    expect(names(running(tableAt(50)))).toEqual(['Cell', 'Table', 'Text box', 'Page 3']);
    expect(names(box('owl', { carries: 'figure', things: [picture] }), running([]))).toEqual([
      'Text box',
      'Image',
      'Page 3',
    ]);
    const held = box('table', { carries: 'figure', things: tableAt(50) });
    expect(names(held)).toEqual(['Cell', 'Table', 'Page 3']);
  });
});
