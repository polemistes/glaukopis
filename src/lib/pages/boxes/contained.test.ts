import { describe, expect, it, vi } from 'vitest';
import type { DesignShown } from '$lib/api/design';
import { documents } from '$lib/document/documents.svelte';
import type { MapBox, PageOf, Trouble } from '$lib/api/pages';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { newForBox, PAGE_NUMBER } from '$lib/document/boxes';
import {
  containsNow,
  elementsOf,
  found,
  isInText,
  isNumberBox,
  newStyle,
  offersContains,
  pagesTold,
  placesForNew,
  runsOn,
  textStylesOf,
  type ElementRow,
} from './contained';

/** A document of three elements, the second with one under it, and one left out. */
function document() {
  const project = new Project(null);
  project.begin('The North');
  const add = (over: string, title: string) =>
    project.addChild(over, { title, body: `What ${title} says, in a few words.` })!;
  const [a, b, c] = ['The aurora', 'The bear', 'The log'].map((title) => add(PROJECT, title));
  const under = add(b, 'Its tracks');
  const out = add(PROJECT, 'Left out');
  project.setExcluded(out, true);
  return { project, a, b, c, under, out };
}

const about = (project: Project) => ({ project, at: PROJECT, called: {} });

const box = (carries: MapBox['carries'], more: Partial<MapBox> = {}): MapBox => ({
  name: 'b1',
  carries,
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  things: [],
  ...more,
});

const pages = (...labels: string[]): PageOf[] =>
  labels.map((label, i) => ({ stamp: i, width: 400, height: 600, label }));

describe('what a box can contain', () => {
  /** The names of the elements, those that it cannot contain in brackets. */
  const names = (rows: readonly ElementRow[]) =>
    rows.map(({ name, free }) => (free ? name : `(${name})`));

  it('is the elements of the document in the order of the tree, with what is not printed, the top not among them', () => {
    const { project, a, b, c, under, out } = document();
    const rows = elementsOf(about(project));
    expect(rows.map((row) => [row.id, row.depth])).toEqual([
      [a, 0],
      [b, 0],
      [under, 1],
      [c, 0],
      [out, 0],
    ]);
    expect(names(rows)).toEqual(['The aurora', 'The bear', 'Its tracks', 'The log', 'Left out']);
  });

  it('is only what is not printed, where the text of the document runs through boxes', () => {
    const { project, out } = document();
    const more = project.addChild(out, { title: 'Under it' })!;
    const rows = elementsOf({ ...about(project), runs: true });
    expect(names(rows)).toEqual([
      '(The aurora)',
      '(The bear)',
      '(Its tracks)',
      '(The log)',
      'Left out',
      'Under it',
    ]);
    expect(isInText(project, more, PROJECT)).toBe(false);
    const begins = { element: null, steps: [], at: 0 };
    const [first, second] = pages('1', '2').map((page) => ({ ...page, begins }));
    expect(runsOn(pages('1'), [])).toBe(false);
    expect(runsOn([first], [])).toBe(true);
    // From a page on it has no box: from the first, as that of a poster, it runs through none.
    const without = (page: number): Trouble => ({ kind: 'over', page, box: '' });
    expect(runsOn([first, second], [without(1)])).toBe(false);
    expect(runsOn([first, second], [without(2)])).toBe(true);
  });

  it('is nothing that is in another box, nor what that is in or has in its text', () => {
    const { project, b, under, out } = document();
    const with_ = (id: string, more: Parameters<typeof elementsOf>[1] = {}) =>
      names(elementsOf({ ...about(project), boxed: { [id]: [1, 1] } }, more));
    expect(with_(b)).toEqual(['The aurora', '(The bear)', '(Its tracks)', 'The log', 'Left out']);
    expect(with_(under)).toEqual([
      'The aurora',
      '(The bear)',
      '(Its tracks)',
      'The log',
      'Left out',
    ]);
    // What the box itself contains can be chosen again, and what is in it instead, unless another box has it too.
    expect(with_(b, { now: b })).not.toContain('(Its tracks)');
    expect(with_(b, { now: b, alone: false })).toContain('(Its tracks)');
    // What is not printed is no part of the text it stands in.
    project.move([out], b);
    expect(with_(b)).toContain('Left out');
  });

  it('is never Boxes, but what stands in it', () => {
    const { project } = document();
    const made = newForBox(project, PROJECT, { name: 'An owl' });
    const rows = elementsOf({ ...about(project), runs: true });
    expect(names(rows).slice(-2)).toEqual(['(Boxes)', 'An owl']);
    expect(rows.at(-1)?.id).toBe(made);
    // New texts can go in any element but there, which is what is said where none is chosen.
    expect(names(placesForNew(about(project))).slice(-2)).toEqual(['Left out', 'An owl']);
  });

  it('is found by the words of a name, in any case and order', () => {
    const { project, under } = document();
    const rows = elementsOf(about(project));
    expect(found(rows, 'TRACKS its').map((row) => row.id)).toEqual([under]);
    expect(found(rows, '  ')).toBe(rows);
    expect(found(rows, 'whale')).toEqual([]);
  });

  it('is told of a box as the map has it', () => {
    expect(containsNow(box('element', { said: 'e1' }))).toEqual({ element: 'e1' });
    expect(containsNow(box('text', { drawn: true }))).toBe('text');
    expect(containsNow(box('notes'))).toBeNull();
  });

  it('is chosen in the panel of a box that was drawn, and of one of the design that has an element or nothing', () => {
    expect(offersContains(box('text', { drawn: true }))).toBe(true);
    expect(offersContains(box('element', { said: 'e1' }))).toBe(true);
    expect(offersContains(box('nothing'))).toBe(true);
    expect(offersContains(box('figure', { waits: 'image' }))).toBe(true);
    expect(offersContains(box('text'))).toBe(false);
    expect(offersContains(box('notes'))).toBe(false);
    expect(offersContains(box('figure', { said: 'f1', drawn: true }))).toBe(false);
    expect(offersContains(undefined)).toBe(false);
  });

  it('is the number of the page where the text of the element has that in it', () => {
    const { project, a } = document();
    const number = newForBox(project, PROJECT, { name: '@page-number', blocks: PAGE_NUMBER });
    const is = (said: string) => isNumberBox(project, box('element', { said }));
    expect([is(number), is(a), is('gone')]).toEqual([true, false, false]);
    expect(isNumberBox(project, box('number'))).toBe(false);
  });
});

describe('the pages an element has its box on', () => {
  it('are said by the numbers the pages have, one or from the first to the last', () => {
    const all = pages('i', 'ii', '1', '2', '3');
    expect(pagesTold({ e1: [3, 3] }, all, 'e1')).toBe('p. 1');
    expect(pagesTold({ e1: [4, 5] }, all, 'e1')).toBe('p. 2–3');
    expect(pagesTold({ e1: [4, 5] }, all, 'e2')).toBeNull();
  });

  it('are counted where a page has no number', () => {
    expect(pagesTold({ e1: [2, 2] }, pages('', ''), 'e1')).toBe('p. 2');
  });
});

describe('the style of the text in a box', () => {
  it('is one of the kinds of paragraph at hand, never the text itself', () => {
    const { project } = document();
    const names = textStylesOf(project, PROJECT).map((style) => style.name);
    expect(names).toContain('quote');
    expect(names).not.toContain('text');
    expect(textStylesOf(project, PROJECT).find((style) => style.name === 'quote')?.label).toBe(
      'Quotation',
    );
  });

  it('may be a new one, which the design of the document has as the text is, and is offered from then on', () => {
    const { project } = document();
    expect(newStyle(project, PROJECT, '  Small print ')).toBe('Small print');
    expect(project.designSaid(PROJECT)['styles/Small print/based']).toBe('text');
    expect(textStylesOf(project, PROJECT).map((style) => style.name)).toContain('Small print');
  });

  it('is the one there is where a new one is given its name or what it is called', () => {
    const { project } = document();
    expect(newStyle(project, PROJECT, 'quotation')).toBe('quote');
    expect(newStyle(project, PROJECT, '   ')).toBeNull();
    expect(Object.keys(project.designSaid(PROJECT))).toEqual([]);
  });

  it('may be one of the type, of those the core says a paragraph can be set in, named as the pages name them', () => {
    const { project } = document();
    const told = ['text', 'standfirst', 'quote', 'heading-1', 'heading-chapter', 'caption', 'pull'];
    const shown = vi
      .spyOn(documents, 'shownAt')
      .mockReturnValue({ styles: told } as unknown as DesignShown);
    try {
      const rows = textStylesOf(project, PROJECT);
      const ofType = rows.filter((row) => row.ofType);
      // The text is never one; a kind of paragraph at hand is offered as such, once.
      expect(rows.filter((row) => row.name === 'quote')).toEqual([
        { name: 'quote', label: 'Quotation' },
      ]);
      expect(ofType.map((row) => row.name)).not.toContain('text');
      expect(ofType.find((row) => row.name === 'standfirst')?.label).toBe('Standfirst');
      expect(ofType.find((row) => row.name === 'caption')?.label).toBe('Caption');
      // Two that the pages call by one name are told apart by their own.
      expect(ofType.find((row) => row.name === 'heading-chapter')?.label).toBe(
        'Heading · heading-chapter',
      );
      expect(ofType.find((row) => row.name === 'pull')?.label).toBe('pull');
      expect(rows.indexOf(ofType[0])).toBeGreaterThan(
        rows.findIndex((row) => row.name === 'quote'),
      );
    } finally {
      shown.mockRestore();
    }
  });

  it('is offered as it is said, where it is none of the others', () => {
    const { project } = document();
    const named = textStylesOf(project, PROJECT, 'sidebar').find((s) => s.name === 'sidebar');
    expect(named?.label).toBe('sidebar');
  });
});
