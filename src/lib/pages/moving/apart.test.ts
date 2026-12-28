import { describe, expect, it } from 'vitest';
import type { MapLine } from '$lib/api/pages';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { backFrom, numberOf, placedApart, sayTogether, togetherSaid, writeTogether } from './apart';

const line = (y: number, words: MapLine['words']): MapLine => ({
  x: 50,
  base: y + 10,
  y,
  width: 200,
  height: 14,
  words,
});

describe('the number of a name on the page', () => {
  it('is the words before the name that came from no letter of it, on its line or over it', () => {
    // "2.1  Why there are two high waters": the number, then the words of the name.
    const before = {
      lines: [
        line(100, [
          [50, 20, 0, 0],
          [80, 30, 0, 3],
          [115, 40, 4, 9],
        ]),
      ],
    };
    expect(numberOf(before)).toEqual({ x: 50, y: 100, width: 20, height: 14 });
    // "Chapter 2" on a line of its own over "The tides".
    const over = {
      lines: [
        line(100, [
          [50, 50, 0, 0],
          [105, 10, 0, 0],
        ]),
        line(120, [[50, 30, 0, 3]]),
      ],
    };
    expect(numberOf(over)).toEqual({ x: 50, y: 100, width: 65, height: 14 });
    expect(numberOf({ lines: [line(100, [[50, 30, 0, 3]])] })).toBeNull();
  });
});

describe('the number and the name each by itself', () => {
  it('puts the boxes the core made as the number and the name stood to each other, the higher at the top', () => {
    const laid = {
      say: {
        'parts/chapter/together': 'apart',
        'pages/design-a1': {
          based: 'text',
          boxes: { 'number-2': { carries: 'number', top: 0 }, name: { carries: 'name' } },
        },
        'uses/chapter/page': 'design-a1',
      },
      page: 3,
    };
    const map = { left: false, margins: { inner: 50, outer: 50, top: 60, foot: 60 } };
    const placed = placedApart(
      laid,
      'a1',
      map,
      { width: 400, height: 600 },
      {
        number: { x: 70, y: 80, width: 100, height: 200 },
        name: { x: 50, y: 300, width: 300, height: 20 },
      },
    );
    const boxes = (placed.say['pages/design-a1'] as { boxes: Record<string, object> }).boxes;
    // By what it carries, whatever it is called: the page may have a box by the name "number".
    const number = boxes['number-2'];
    expect(number).toMatchObject({
      carries: 'number',
      inner: 20,
      top: 0,
      width: 104,
    });
    expect(number).not.toHaveProperty('height');
    expect(boxes.name).toMatchObject({ carries: 'name', inner: 0, top: 220, width: 304 });
    expect(placed.say['uses/chapter/page']).toBe('design-a1');
  });

  it('said of one element alone, is said by hand of its name, and no longer said without what else is said there', () => {
    const project = new Project(null);
    project.begin('The sea');
    const element = project.addChild(PROJECT, { title: 'The tides' })!;
    project.adjust(element, {
      on: 'paragraph',
      from: { steps: ['name'], at: 0 },
      said: { size: 30 },
    });
    sayTogether(project, element, 'apart');
    expect(togetherSaid(project, element)).toBe('apart');
    sayTogether(project, element, null);
    expect(togetherSaid(project, element)).toBeNull();
    expect(project.adjustmentsOf(element).map((one) => one.said)).toEqual([{ size: 30 }]);
  });

  it('is said beside what was asked of the lines of the name in the words that it had', () => {
    const project = new Project(null);
    project.begin('The sea');
    const element = project.addChild(PROJECT, { title: 'The tides' })!;
    const lines = {
      on: 'paragraph' as const,
      from: { steps: ['name' as const], at: 0 },
      said: { moreLines: 1 },
      asked: { words: 'The tides', width: 0, font: 'Alpha', size: 20 },
    };
    const id = project.adjust(element, lines);
    sayTogether(project, element, 'apart');
    expect(project.adjustmentsOf(element)).toHaveLength(2);
    expect(project.adjustmentsOf(element).find((one) => one.id === id)).toMatchObject(lines);
  });
});

describe('Set together of a level in the panel of levels', () => {
  it('each by itself, writes the box of the number with the line; another way, takes that box away again', () => {
    const project = new Project(null);
    project.begin('The sea');
    const laid = {
      say: {
        'pages/design-x': { based: 'text', boxes: { number: { carries: 'number', top: 0 } } },
        'uses/chapter/page': 'design-x',
      },
      page: 1,
    };
    writeTogether(project, PROJECT, 'chapter', 'apart', laid);
    expect(project.designSaid(PROJECT)).toMatchObject({
      'parts/chapter/together': 'apart',
      'uses/chapter/page': 'design-x',
    });
    writeTogether(project, PROJECT, 'chapter', 'over', null);
    const said = project.designSaid(PROJECT);
    expect(said['parts/chapter/together']).toBe('over');
    expect(said['pages/design-x/boxes/number']).toBeNull();
    // Where none of its elements is on the pages to lay a box by, the line alone.
    writeTogether(project, PROJECT, 'section', 'apart', null);
    expect(project.designSaid(PROJECT)['parts/section/together']).toBe('apart');
  });
});

describe('Back to the name', () => {
  it('lets the design made for the number go, and the first page of the level is what it was', () => {
    const project = new Project(null);
    project.begin('The sea');
    project.sayDesign(PROJECT, { 'uses/chapter/page': 'opening' });
    const made = {
      based: 'opening',
      boxes: { number: { carries: 'number' }, name: { carries: 'name' } },
      apart: { key: 'chapter', was: 'opening' },
    };
    project.sayDesign(PROJECT, {
      'pages/design-x': made,
      'pages/design-x/boxes/number/top': 30,
      'uses/chapter/page': 'design-x',
    });
    backFrom(project, PROJECT, 'design-x');
    expect(project.designSaid(PROJECT)).toEqual({ 'uses/chapter/page': 'opening' });
    // Where it was what the type has, nothing is said.
    project.sayDesign(PROJECT, {
      'pages/design-y': { ...made, apart: { key: 'chapter', was: null } },
    });
    project.sayDesign(PROJECT, { 'uses/chapter/page': 'design-y' });
    backFrom(project, PROJECT, 'design-y');
    expect(project.designSaid(PROJECT)).toEqual({});
  });

  it('has the first page come again as it did, and the pages after it be what they were', () => {
    const project = new Project(null);
    project.begin('The sea');
    const was = { design: 'text', repeats: 'one' };
    const made = (then: unknown) => ({
      'pages/design-x': { based: 'text', apart: { key: '#one', was, then } },
      'uses/#one/page': 'design-x',
      'uses/#one/then': [was, 'page-a'],
    });
    project.sayDesign(PROJECT, made(['page-a']));
    backFrom(project, PROJECT, 'design-x');
    const row = { 'uses/#one/page': was, 'uses/#one/then': ['page-a'] };
    expect(project.designSaid(PROJECT)).toEqual(row);
    project.sayDesign(PROJECT, made([]));
    backFrom(project, PROJECT, 'design-x');
    expect(project.designSaid(PROJECT)).toEqual({ 'uses/#one/page': was });
  });
});
