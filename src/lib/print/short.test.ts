import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap, PageOf, Trouble } from '$lib/api/pages';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { foundOf, oversOf, pagesOfOvers, shortOf, shortWords, type Short } from './short';

/** A document of an element with a name, and one without, which the pages call by what it is. */
function document() {
  const project = new Project(null);
  project.begin('The Sea');
  const tides = project.addChild(PROJECT, { title: 'The tides', body: 'Twice a day.' })!;
  const nameless = project.addChild(PROJECT, { title: '', body: 'The wind.' })!;
  const pages: PageOf[] = [
    { stamp: 1, width: 400, height: 600, label: 'iii' },
    { stamp: 2, width: 400, height: 600, label: '' },
  ];
  return { naming: { project, pages, called: { [nameless]: 'Chapter 2' } }, tides, nameless };
}

const over = (page: number, box: string, more: Partial<Trouble> = {}): Trouble =>
  ({ kind: 'over', page, box, lines: 2, others: 0, wide: false, ...more }) as Trouble;

const thing = (kind: MapThing['kind'], element?: string): MapThing => ({
  kind,
  place: { element, steps: [] } as unknown as MapThing['place'],
  style: '',
  x: 0,
  y: 0,
  width: 10,
  height: 10,
});

const box = (name: string, carries: MapBox['carries'], things: MapThing[] = []): MapBox => ({
  name,
  carries,
  x: 20,
  y: 30,
  width: 100,
  height: 50,
  things,
});

const map = (number: number, boxes: MapBox[]): PageMap => ({
  number,
  stamp: number,
  left: false,
  boxes,
});

describe('the boxes that do not show all that is in them', () => {
  it('are those the engine tells of as full, in the order of their pages, and nothing else', () => {
    const trouble: Trouble[] = [
      over(3, 'b'),
      { kind: 'font', family: 'Garamond', instead: 'Libertinus' },
      over(1, 'a'),
      { kind: 'broken', page: 2, rule: 'foot', place: { element: 'x', steps: [] } as never },
      over(3, 'c'),
    ];
    const overs = oversOf(trouble);
    expect(overs.map((one) => `${one.page} ${one.box}`)).toEqual(['1 a', '3 b', '3 c']);
    expect(pagesOfOvers(overs)).toEqual([1, 3]);
  });

  it('are found in the maps of their pages, where they are there', () => {
    const overs = oversOf([
      over(1, 'a', { contains: 'e' }),
      over(2, 'gone', { lines: 0, others: 1 }),
    ]);
    const maps = [map(1, [box('text', 'text'), box('a', 'element')]), map(2, [])];
    const short = shortOf(overs, maps);
    expect(short).toEqual([
      { page: 1, box: 'a', contains: 'e', lines: true, shown: maps[0].boxes[1] },
      { page: 2, box: 'gone', lines: false },
    ]);
  });
});

describe('a box that does not show all that is in it, in words', () => {
  it('is said by the element it contains, as the pages call it, and its page as it is printed', () => {
    const { naming, tides, nameless } = document();
    const of = (more: Partial<Short>): Short => ({ page: 1, box: 'a', lines: true, ...more });
    expect(shortWords(naming, of({ contains: tides }))).toBe(
      'Page iii: the box of “The tides” does not show all its text.',
    );
    expect(shortWords(naming, of({ page: 2, contains: nameless }))).toBe(
      'Page 2: the box of “Chapter 2” does not show all its text.',
    );
    expect(shortWords(naming, of({ contains: tides, lines: false }))).toBe(
      'Page iii: the box of “The tides” does not show all that is in it.',
    );
  });

  it('says a picture, a table or a formula by what it is and the element it is written in', () => {
    const { naming, tides } = document();
    const figure = (kind: MapThing['kind'], element?: string): Short => ({
      page: 1,
      box: 'f',
      contains: 'figure-1',
      lines: false,
      shown: box('f', 'figure', [thing(kind, element), thing('caption', element)]),
    });
    expect(shortWords(naming, figure('table', tides))).toBe(
      'Page iii: a table in “The tides” does not fit in its box.',
    );
    expect(shortWords(naming, figure('picture', tides))).toBe(
      'Page iii: a picture in “The tides” does not fit in its box.',
    );
    expect(shortWords(naming, figure('formula'))).toBe(
      'Page iii: a formula does not fit in its box.',
    );
  });

  it('says the running text by the element that stands first in it, and any other box as a box', () => {
    const { naming, tides } = document();
    const text: Short = {
      page: 1,
      box: 'text',
      lines: true,
      shown: box('text', 'text', [thing('text', tides)]),
    };
    expect(shortWords(naming, text)).toBe(
      'Page iii: the box of “The tides” does not show all its text.',
    );
    const words: Short = { page: 2, box: 'number', lines: true, shown: box('number', 'words') };
    expect(shortWords(naming, words)).toBe('Page 2: a box does not show all that is in it.');
  });
});

describe('where a box that does not show all that is in it is shown', () => {
  it('is the box on its page, or the whole page where the box is not known', () => {
    const { naming } = document();
    const shown = box('a', 'element');
    expect(foundOf({ page: 1, box: 'a', lines: true, shown }, naming.pages)).toEqual({
      page: 1,
      x: 20,
      y: 30,
      width: 100,
      height: 50,
    });
    expect(foundOf({ page: 2, box: 'a', lines: true }, naming.pages)).toEqual({
      page: 2,
      x: 0,
      y: 0,
      width: 400,
      height: 600,
    });
  });
});
