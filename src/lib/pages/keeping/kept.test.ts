import { describe, expect, it } from 'vitest';
import type { MapThing, PageMap, PageOf, Spot } from '$lib/api/pages';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { lineOf } from '../fixtures';
import { arePagesKept, givenArea, isKept, keepPages, keptIn, keptTold, letPagesGo } from './kept';

/** A document of two chapters, the first in three paragraphs. */
function document() {
  const project = new Project(null);
  project.begin('The book');
  const one = project.addChild(PROJECT, { title: 'One', body: 'First.\n\nSecond.\n\nThird.' })!;
  const two = project.addChild(PROJECT, { title: 'Two', body: 'The other chapter.' })!;
  return { project, one, two };
}

const spot = (element: string, block: number, at = 0): Spot => ({
  element,
  steps: [{ block }],
  at,
});

const page = (more: Partial<PageOf> = {}): PageOf => ({
  stamp: 1,
  width: 400,
  height: 600,
  label: '',
  ...more,
});

/** One step of undo, as the bar makes it. */
function change(project: Project, what: () => void) {
  project.checkpoint();
  project.transact(what);
  project.checkpoint();
}

describe('keeping the pages', () => {
  it('remembers where each page with text begins, with its number', () => {
    const { project, one, two } = document();
    const pages = [
      page({ begins: spot(one, 0) }),
      page(),
      page({ begins: spot(one, 2, 3) }),
      page({ begins: spot(two, 0) }),
    ];
    expect(arePagesKept(project, PROJECT)).toBe(false);
    change(project, () => keepPages(project, PROJECT, pages));
    expect(arePagesKept(project, PROJECT)).toBe(true);
    const kept = keptIn(project, PROJECT)
      .map((k) => [k.element, k.from, k.said.page])
      .sort((a, b) => Number(a[2]) - Number(b[2]));
    expect(kept).toEqual([
      [one, { steps: [{ block: 0 }], at: 0 }, 1],
      [one, { steps: [{ block: 2 }], at: 3 }, 3],
      [two, { steps: [{ block: 0 }], at: 0 }, 4],
    ]);
  });

  it('is kept once, and let go of in one step of undo, which brings it back', () => {
    const { project, one } = document();
    const pages = [page({ begins: spot(one, 0) }), page({ begins: spot(one, 1) })];
    change(project, () => keepPages(project, PROJECT, pages));
    change(project, () => keepPages(project, PROJECT, pages));
    expect(keptIn(project, PROJECT)).toHaveLength(2);
    change(project, () => letPagesGo(project, PROJECT));
    expect(arePagesKept(project, PROJECT)).toBe(false);
    project.undo();
    expect(keptIn(project, PROJECT)).toHaveLength(2);
  });

  it('is of the document alone, and leaves what was adjusted by hand', () => {
    const { project, one, two } = document();
    project.adjust(one, { on: 'paragraph', from: { steps: [{ block: 1 }], at: 0 }, said: {} });
    change(project, () => keepPages(project, one, [page({ begins: spot(one, 0) })]));
    expect(arePagesKept(project, one)).toBe(true);
    expect(arePagesKept(project, two)).toBe(false);
    change(project, () => letPagesGo(project, one));
    expect(project.adjustmentsOf(one).map((a) => a.on)).toEqual(['paragraph']);
    expect(project.adjustmentsOf(one).some(isKept)).toBe(false);
  });
});

describe('what is told since the pages were kept', () => {
  it('says each paragraph given a line by its page, and that no page moved', () => {
    const { one } = document();
    const told = keptTold([
      page({ label: 'iii', given: [{ at: spot(one, 1), lines: -1, why: 'kept' }] }),
      page({ given: [{ at: spot(one, 2), lines: 1, why: 'end' }] }),
      page({ given: [{ at: spot(one, 2), lines: 1, why: 'even' }] }),
    ]);
    expect(told.map((line) => line.kind)).toEqual(['given', 'given', 'given', 'still']);
    expect(told[0]).toMatchObject({ page: 1, at: spot(one, 1) });
    expect(told[0].words).toContain('iii');
    expect(told[0].words).toContain('closer');
    expect(told[1].words).toContain('2');
    expect(told[1].words).toContain('wider');
    expect(told[2].words).toContain('facing pages');
    expect(new Set(told.map((line) => line.words)).size).toBe(4);
  });

  it('says the pages that moved, each run of them once', () => {
    const told = keptTold([
      page(),
      page({ moved: true }),
      page({ moved: true }),
      page({ moved: true }),
      page(),
      page({ moved: true }),
    ]);
    expect(told.map((line) => [line.kind, 'page' in line ? line.page : 0])).toEqual([
      ['moved', 2],
      ['moved', 6],
    ]);
    expect(told[0].words).toMatch(/2.*4/);
    expect(told[1].words).toContain('6');
  });
});

describe('a paragraph given a line, on its page', () => {
  it('is all of it that stands there, and nothing of another', () => {
    const thing = (block: number, y: number): MapThing => ({
      kind: 'text',
      place: { element: 'a', steps: [{ block }] },
      style: 'text',
      x: 50,
      y,
      width: 300,
      height: 24,
      lines: [lineOf(50, y, 0, 6), lineOf(50, y + 12, 36, 4)],
    });
    const map = {
      number: 1,
      boxes: [{ name: 'text', carries: 'text', things: [thing(0, 40), thing(1, 64)] }],
    } as unknown as PageMap;
    expect(givenArea(map, { at: spot('a', 1), lines: -1, why: 'kept' })).toEqual({
      x: 50,
      y: 64,
      width: 300,
      height: 24,
    });
    expect(givenArea(map, { at: spot('b', 1), lines: -1, why: 'kept' })).toBeNull();
  });
});
