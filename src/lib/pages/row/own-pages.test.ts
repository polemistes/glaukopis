import { describe, expect, it } from 'vitest';
import type { MapBox, PageMap, PageOf } from '$lib/api/pages';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { elementOnPage, hasOwnPages, letOwnPagesGo } from './own-pages';

describe('pages of its own', () => {
  it('are asked of the element whose name is on the page, or whose text goes on there', () => {
    const page = { stamp: 0, width: 400, height: 600, label: '1' } as PageOf;
    const map = (steps: unknown[][], beginsIn: string[] = []) =>
      ({
        boxes: [
          {
            name: 'text',
            carries: 'text',
            things: steps.map(([element, ...steps]) => ({ place: { element, steps } })),
          } as unknown as MapBox,
        ],
        beginsIn,
      }) as unknown as PageMap;
    const text = { block: 0 };
    expect(elementOnPage({ ...page, on: 'e' }, undefined, PROJECT)).toBe('e');
    expect(
      elementOnPage(
        page,
        map([
          ['a', text],
          ['b', 'name'],
          ['b', text],
        ]),
        PROJECT,
      ),
    ).toBe('b');
    // The outermost, and never the document.
    expect(elementOnPage(page, map([['a', text]], ['a', 'chapter', PROJECT]), PROJECT)).toBe(
      'chapter',
    );
    expect(elementOnPage(page, map([[PROJECT, 'name']], [PROJECT]), PROJECT)).toBeNull();
  });

  it('are let go of with the designs that no other page has', () => {
    const project = new Project(null);
    project.begin('The North');
    const other = { 'uses/all/then': ['design-b', 'text'], 'pages/design-b': { based: 'text' } };
    project.sayDesign(PROJECT, {
      ...other,
      'uses/#e/page': 'design-a',
      'uses/#e/then': ['page-x', 'design-b', { design: 'design-a-2', repeats: 'one' }],
      'pages/design-a': { based: 'text' },
      'pages/design-a/top': 40,
      'pages/design-a-2': { based: 'text' },
      'pages/page-x': { own: true, based: 'design-a' },
    });
    expect([hasOwnPages(project, PROJECT, 'e'), hasOwnPages(project, PROJECT, 'f')]).toEqual([
      true,
      false,
    ]);
    letOwnPagesGo(project, PROJECT, 'e');
    expect(project.designSaid(PROJECT)).toEqual(other);
  });
});
