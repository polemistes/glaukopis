import { describe, expect, it } from 'vitest';
import type { DesignShown, MapBox, PageLaid, PageMap, PagesRequest } from '$lib/api/pages';
import { designOf } from '$lib/document/designs';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { writeLaid } from '../laying';
import { designName } from '../names';
import {
  holdsOf,
  laidOver,
  laidWord,
  ownDiffers,
  saidOfDesign,
  smallOf,
  waitingIn,
  withLaid,
} from './designs';

const box = (more: Partial<MapBox>): MapBox => ({
  name: 'b',
  carries: 'nothing',
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  things: [],
  ...more,
});

const shown = (name: string, called?: string): DesignShown => ({
  name,
  called,
  width: 300,
  height: 400,
  boxes: [],
});

describe('the designs of pages', () => {
  it('are called what the writer called them, by the words of the type, or by their names made plain', () => {
    expect(designName('design-a1', 'Two texts and a song')).toBe('Two texts and a song');
    expect(designName('opening')).toBe('Opening');
    expect(designName('two-columns')).toBe('Two columns');
    expect(designName('picture_only')).toBe('Picture only');
    // One that was made by hand and has no name.
    expect(designName('design-a1')).toBe('Custom');
  });

  it('put together what is said of one whole and by the paths under it', () => {
    const said = {
      'pages/page-a': { own: true, based: 'text', boxes: { one: { carries: 'nothing' } } },
      'pages/page-a/boxes/one/carries': { element: 'x' },
      'pages/page-a/boxes/two~1three/top': 20,
      'pages/page-ab/top': 3,
    };
    expect(saidOfDesign(said, 'page-a')).toEqual({
      own: true,
      based: 'text',
      boxes: { one: { carries: { element: 'x' } }, 'two/three': { top: 20 } },
    });
    // What is put together is a copy.
    expect(said['pages/page-a'].boxes.one.carries).toBe('nothing');
  });

  it('tell a page of its own that says no more than what it is made on from one that does', () => {
    const only = {
      'pages/page-a': {
        own: true,
        based: 'design-x',
        boxes: { one: { carries: { element: 'e' }, empty: false } },
      },
    };
    expect(ownDiffers(only, 'page-a')).toBe(false);
    expect(ownDiffers({ ...only, 'pages/page-a/boxes/one/top': 12 }, 'page-a')).toBe(true);
    expect(
      ownDiffers({ 'pages/page-a': { own: true, based: 'text', boxes: { text: null } } }, 'page-a'),
    ).toBe(true);
    expect(ownDiffers({ 'pages/page-a': { own: true, based: 'text', top: 40 } }, 'page-a')).toBe(
      true,
    );
  });

  it('are named in the bar by what the page is made by', () => {
    const designs = [shown('text'), shown('design-x', 'Two texts and a song')];
    const only = { 'pages/page-a': { own: true, based: 'design-x' } };
    expect(laidWord({ design: 'opening' }, {}, designs)).toEqual({
      word: 'Opening',
      name: 'opening',
    });
    expect(laidWord({ design: 'page-a', own: true, based: 'design-x' }, only, designs)).toEqual({
      word: 'Two texts and a song',
      name: 'design-x',
    });
    const more = { 'pages/page-a': { own: true, based: 'design-x', top: 3 } };
    expect(laidWord({ design: 'page-a', own: true, based: 'design-x' }, more, designs)).toEqual({
      word: 'Custom',
      name: null,
    });
    // One that cannot be laid by hand by what its map says; one that is left empty is made by none.
    expect(laidWord(undefined, {}, designs, 'design-x').word).toBe('Two texts and a song');
    expect(laidWord(undefined, {}, designs)).toEqual({ word: '', name: null });
  });

  it('hold for this page, or for every page like it, or for the first page of every element of a division', () => {
    const every = (laid: PageLaid) => holdsOf(laid, [shown('design-a1', 'Two texts')])[1].label;
    expect(holdsOf({ design: 'text' }, []).map((h) => [h.every, h.label])).toEqual([
      [false, 'This page'],
      [true, 'Every page of “Text”'],
    ]);
    expect(every({ design: 'opening', first: true, every: 'Chapter' })).toBe(
      'The first page of every chapter',
    );
    // Of one laid by hand they are those of the design that its own is made on; and one that has no name is told by the page.
    expect(every({ design: 'page-a', own: true, based: 'design-a1' })).toBe(
      'Every page of “Two texts”',
    );
    expect(every({ design: 'page-a' })).toBe('Every page like this');
    // Not the first page: every page like it, whatever division it is of.
    expect(every({ design: 'text', every: 'Chapter' })).toBe('Every page of “Text”');
  });
});

describe('a page made by a design before it is chosen', () => {
  const laid = {
    letGo: ['page-a'],
    say: { 'uses/all/then': ['page-b', 'text'], 'pages/page-b': { own: true, based: 'two' } },
    page: 2,
  };

  it('is asked for with what would be written, as it would be written', () => {
    const project = new Project(null);
    project.begin('The North');
    project.sayDesign(PROJECT, {
      'pages/page-a': { own: true, based: 'text' },
      'pages/page-a/boxes/one/carries': { element: 'x' },
      'styles/text/size': 11,
    });
    const before = project.designSaid(PROJECT);
    const over = laidOver(before, laid);
    writeLaid(project, PROJECT, laid);
    expect(over).toEqual(project.designSaid(PROJECT));
  });

  it('has that in the place of what the document says now, the last of the changes', () => {
    const project = new Project(null);
    project.begin('The North');
    project.sayDesign(PROJECT, { 'styles/text/size': 11 });
    const said = project.designSaid(PROJECT);
    const asked = {
      key: 'k',
      style: 's',
      ...designOf(project, PROJECT),
    } as unknown as PagesRequest;
    expect(asked.changes?.at(-1)).toEqual(said);
    const changes = withLaid(asked, said, laid).changes!;
    expect(changes).toHaveLength(asked.changes!.length);
    expect(changes.at(-1)).toEqual(laidOver(said, laid));
    // The request itself is as it was.
    expect(asked.changes?.at(-1)).toEqual(said);
  });

  it('has it after the rest where the document says nothing yet', () => {
    const asked = {
      key: 'k',
      style: 's',
      changes: [{ single: true }],
    } as unknown as PagesRequest;
    const changes = withLaid(asked, {}, laid).changes!;
    expect(changes).toEqual([{ single: true }, laid.say]);
    expect(withLaid({ key: 'k', style: 's' } as unknown as PagesRequest, {}, laid).changes).toEqual(
      [laid.say],
    );
  });
});

describe('a page laid by hand', () => {
  const map = (boxes: MapBox[]): PageMap =>
    ({
      number: 4,
      stamp: 1,
      left: false,
      design: 'page-a',
      own: true,
      boxes,
    }) as unknown as PageMap;

  it('is shown small as its boxes, each column with lines, without what stands by its line', () => {
    const small = smallOf(
      map([
        box({
          name: 'text',
          carries: 'text',
          columns: [
            [10, 40],
            [60, 40],
          ],
        }),
        box({ name: 'notes', carries: 'notes', byLine: true }),
        box({ name: 'one', carries: 'element', x: 5, width: 30 }),
      ]),
      300,
      400,
    );
    expect(small).toMatchObject({ name: 'page-a', width: 300, height: 400 });
    expect(small.boxes.map((b) => [b.name, b.columns])).toEqual([
      [
        'text',
        [
          [10, 40],
          [60, 40],
        ],
      ],
      ['one', [[5, 30]]],
    ]);
  });

  it('has its boxes that contain nothing waiting, but for one too small to hold anything', () => {
    const waiting = waitingIn(
      map([
        box({ name: 'notes', carries: 'notes' }),
        box({ name: 'first' }),
        box({ name: 'rule', height: 1 }),
        box({ name: 'circle', ground: '#b0412f', shape: 'round' }),
        box({ name: 'song', carries: 'element', waits: 'element', ground: '#eeeeee' }),
        box({ name: 'first', y: 200 }),
        box({ name: 'text', carries: 'text' }),
      ]),
    );
    expect(waiting.map(({ box, nth }) => [box.name, nth])).toEqual([
      ['first', 0],
      ['song', 0],
      ['first', 1],
    ]);
  });
});
