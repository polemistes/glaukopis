import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap } from '$lib/api/pages';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { lineOf } from '../fixtures';
import { isOn, layersAt, layersOf } from './layers';

const project = new Project(null);
project.begin('The sea');
const tides = project.addChild(PROJECT, {
  title: 'The tides',
  body: 'Twice a day the sea rises, and twice it falls again.',
})!;
const about = { project, called: {} };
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

describe('what lies on a page', () => {
  it('is told from front to back, by what each is and its first words', () => {
    const picture: MapThing = { ...text(0), kind: 'picture', style: 'figure', lines: undefined };
    const layers = layersOf(
      map(
        box('text', { carries: 'text', things: [text(12)] }),
        box('side', { carries: 'element', said: tides, things: [text(0)] }),
        box('number', { carries: 'words', said: '– {page} –' }),
        box('owl', { carries: 'figure', things: [picture] }),
        box('shape'),
      ),
      about,
    );
    expect(layers.map(({ name, words }) => [name, words])).toEqual([
      ['Box', null],
      ['Image', null],
      ['Page number', null],
      ['Text box', 'The tides'],
      // The words that the text has on this page, and no more of them than are shown.
      ['Text box', 'the sea rises, and twice it…'],
    ]);
    expect(layers[0].way).toEqual({ page: 3, box: { name: 'shape', nth: 0 } });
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

  it('is at a point where it stands there, also turned', () => {
    // Lying from 50 to 150, and from 50 to 70; turned a quarter it stands from 90 to 110, and from 10 to 110.
    const all = map(box('under'), box('turned', { turn: 90 }));
    const at = (x: number, y: number) =>
      layersAt(layersOf(all, about), all, size, x, y).map(({ way }) => way.box!.name);
    expect(at(100, 60)).toEqual(['turned', 'under']);
    expect(at(60, 60)).toEqual(['under']);
    expect(at(100, 20)).toEqual(['turned']);
    expect(at(60, 20)).toEqual([]);
    expect(isOn({ page: 3 }, all, size, 1, 1)).toBe(true);
  });
});
