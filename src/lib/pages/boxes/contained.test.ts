import { describe, expect, it, vi } from 'vitest';
import type { DesignShown } from '$lib/api/design';
import { documents } from '$lib/document/documents.svelte';
import type { MapBox, PageOf } from '$lib/api/pages';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import {
  containsNow,
  elementsOf,
  found,
  headingShown,
  newStyle,
  offersContains,
  pagesTold,
  partsOf,
  showHeading,
  textStylesOf,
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
  it('is the elements of the document in the order of the tree, the top and what is left out not among them', () => {
    const { project, a, b, c, under } = document();
    const rows = elementsOf(about(project));
    expect(rows.map((row) => [row.id, row.depth])).toEqual([
      [a, 0],
      [b, 0],
      [under, 1],
      [c, 0],
    ]);
    expect(rows.map((row) => row.name)).toEqual([
      'The aurora',
      'The bear',
      'Its tracks',
      'The log',
    ]);
  });

  it('is found by the words of a name, in any case and order', () => {
    const { project, under } = document();
    const rows = elementsOf(about(project));
    expect(found(rows, 'TRACKS its').map((row) => row.id)).toEqual([under]);
    expect(found(rows, '  ')).toBe(rows);
    expect(found(rows, 'whale')).toEqual([]);
  });

  it('has the other parts of the document by what the writer calls them, said by their ids, and no label', () => {
    const { project, a } = document();
    project.holdType(PROJECT, {
      type: { id: 'book', name: 'Book' } as never,
      design: {
        levels: ['chapter'],
        others: ['preface', 'k7Q2'],
        parts: { k7Q2: { called: 'Key terms' } },
      } as never,
    });
    project.setKind(
      [a],
      project.createKind({ name: 'Try it', colour: 'teal', template: '', begins: '' }),
    );
    expect(partsOf(project, PROJECT)).toEqual([
      { id: 'preface', name: 'Preface' },
      { id: 'k7Q2', name: 'Key terms' },
    ]);
  });

  it('is told of a box as the map has it', () => {
    expect(containsNow(box('element', { said: 'e1' }))).toEqual({ element: 'e1' });
    expect(containsNow(box('part', { said: 'k7Q2' }))).toEqual({ part: 'k7Q2' });
    expect(containsNow(box('text', { drawn: true }))).toBe('text');
    expect(containsNow(box('words', { said: '{page}' }))).toBe('page');
    expect(containsNow(box('words', { said: 'The North' }))).toBeNull();
  });

  it('is chosen in the bar of a box that was drawn, and of one of the design that has an element, a part or nothing', () => {
    expect(offersContains(box('text', { drawn: true }))).toBe(true);
    expect(offersContains(box('words', { said: '{page}', drawn: true }))).toBe(true);
    expect(offersContains(box('element', { said: 'e1' }))).toBe(true);
    expect(offersContains(box('part', { said: 'Key terms' }))).toBe(true);
    expect(offersContains(box('text'))).toBe(false);
    expect(offersContains(box('notes'))).toBe(false);
    expect(offersContains(box('words', { said: '{page}' }))).toBe(false);
    expect(offersContains(box('image'))).toBe(false);
    expect(offersContains(box('figure', { said: 'f1', drawn: true }))).toBe(false);
    expect(offersContains(undefined)).toBe(false);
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

describe('the heading of an element in a box', () => {
  it('is as the document has it until something is said, and off is said of that element alone', () => {
    const { project, b, under } = document();
    expect(headingShown(project, b)).toBe(true);
    showHeading(project, b, false);
    expect(project.node(b)?.printed).toBe(false);
    expect(headingShown(project, b)).toBe(false);
    expect(project.node(under)?.printed).toBeNull();
    // On again, it is as the document has it, which prints a name.
    showHeading(project, b, true);
    expect(project.node(b)?.printed).toBeNull();
    expect(headingShown(project, b)).toBe(true);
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
