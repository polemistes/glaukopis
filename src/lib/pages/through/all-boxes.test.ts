import { describe, expect, it } from 'vitest';
import type { MapBox, PageMap } from '$lib/api/pages';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';
import { namesAt, placesOf, type Dial, type Taken } from '../adjusting';
import { drawBox, drawnBy } from '../drawn-boxes';
import { thereOn, type Way } from '../ways';
import { eachOnce, keptOf, saidOf, sayOfAll, type Kept } from './all-boxes';
import { textOf } from './text-of';

function document() {
  const project = new Project(null);
  project.begin('The North');
  const aurora = project.addChild(PROJECT, { title: 'The aurora', body: 'It shimmers.' })!;
  return { project, aurora };
}

const box = (name: string, more: Partial<MapBox> = {}): MapBox => ({
  name,
  carries: 'element',
  path: `pages/text/boxes/${name}`,
  x: 300,
  y: 60,
  width: 100,
  height: 200,
  things: [],
  ...more,
});
const page = (aurora: string, boxes: MapBox[]): PageMap => ({
  number: 5,
  stamp: 1,
  left: false,
  design: 'magazine',
  margins: { inner: 50, outer: 40, top: 60, foot: 70 },
  paths: Object.fromEntries(
    ['inner', 'outer', 'top', 'foot', 'width', 'height'].map((s) => [s, `pages/text/${s}`]),
  ) as PageMap['paths'],
  from: { element: aurora, steps: [{ block: 0 }], at: 0 },
  boxes,
});

describe('the text of a box', () => {
  it('is the element it contains, and nothing else', () => {
    expect(textOf(box('a', { said: 'e1' }))).toBe('e1');
    expect(textOf(box('a', { carries: 'text' }))).toBeNull();
    expect(textOf(undefined)).toBeNull();
  });
});

describe('the place where something holds for all boxes of a text', () => {
  it('is offered for a box that contains an element, after this page alone, named by the element', () => {
    const { project, aurora } = document();
    const map = page(aurora, [box('text', { carries: 'text' }), box('aside', { said: aurora })]);
    const size = { stamp: 1, width: 450, height: 600, label: '5' };
    const way: Way = { page: 5, box: { name: 'aside', nth: 0 } };
    const taken: Taken = { way, page: size, map, there: thereOn(way, map, size)[0], told: null };
    const about = { project, at: PROJECT, pages: [size], single: false, called: {} };
    const places = placesOf(taken, about);
    expect(places.slice(0, 2).map((place) => [place.at, place.name])).toEqual([
      ['here', 'Only this page'],
      ['through', 'All boxes of “The aurora”'],
    ]);
    expect(places[1].element).toBe(aurora);
    // The box of the running text has none such.
    const text: Way = { page: 5, box: { name: 'text', nth: 0 } };
    const there = thereOn(text, map, size)[0];
    expect(placesOf({ ...taken, way: text, there }, about).some((p) => p.at === 'through')).toBe(
      false,
    );
    // Nor has one with what is the same on every page, as a header.
    const told = { look: { same: true } } as unknown as Taken['told'];
    expect(placesOf({ ...taken, told }, about).some((p) => p.at === 'through')).toBe(false);
  });

  it('says a setting by the name it has at one box alone', () => {
    const dial = { here: ['ground'], paths: ['pages/text/boxes/aside/ground'] } as unknown as Dial;
    const place = { at: 'through' as const, element: 'e1', name: '' };
    expect(namesAt(dial, place)).toEqual(['ground']);
    expect(namesAt({ ...dial, at: ['column'] }, place)).toEqual([]);
  });
});

describe('what is said of all boxes of a text', () => {
  it('is said of each where it is kept, a box of a design once', () => {
    const { project, aurora } = document();
    const map = page(aurora, []);
    const drawn = drawBox(project, PROJECT, map, { carries: { element: aurora }, width: 90 })!;
    const boxes: Kept[] = [
      { page: 4, name: 'aside', path: 'pages/text/boxes/aside', design: 'magazine' },
      { page: 5, name: drawn, drawn: true },
      { page: 6, name: 'aside', path: 'pages/text/boxes/aside', design: 'magazine' },
    ];
    expect(eachOnce(boxes).map((one) => one.page)).toEqual([4, 5]);
    sayOfAll(project, PROJECT, boxes, { ground: '#f3e9d2' });
    expect(drawnBy(project, drawn)!.said).toMatchObject({ ground: '#f3e9d2', width: 90 });
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/magazine/boxes/aside/ground': '#f3e9d2',
    });
    expect(saidOf(project, PROJECT, boxes[0], ['ground', 'width'])).toEqual({ ground: '#f3e9d2' });
    expect(saidOf(project, PROJECT, boxes[1], ['ground'])).toEqual({ ground: '#f3e9d2' });
    // Said no more, it is gone from each.
    sayOfAll(project, PROJECT, boxes, { ground: undefined });
    expect('ground' in drawnBy(project, drawn)!.said).toBe(false);
    expect(project.designSaid(PROJECT)).toEqual({});
  });

  it('is kept of a box on a page by its name, its path and the design of the page', () => {
    const map = page('e1', []);
    expect(keptOf(map, box('aside', { drawn: true }))).toEqual({
      page: 5,
      name: 'aside',
      drawn: true,
      path: 'pages/text/boxes/aside',
      design: 'magazine',
    });
  });
});
