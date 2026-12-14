import { describe, expect, it } from 'vitest';
import type { PageLaid, PageOf, Trouble } from '$lib/api/pages';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { adjustedOn, groupsOf, headed, showing, toLookAt, unplaced } from './grouped';

/** A magazine of five texts, the fourth with one under it, and one left out. */
function magazine() {
  const project = new Project(null);
  project.begin('The North');
  const add = (over: string, title: string) =>
    project.addChild(over, { title, body: `What ${title} says.` })!;
  const [aurora, bear, night, fram] = ['The aurora', 'The bear', 'The long night', 'The Fram'].map(
    (title) => add(PROJECT, title),
  );
  const ice = add(fram, 'In the ice');
  const out = add(PROJECT, 'Left out');
  project.setExcluded(out, true);
  return { project, aurora, bear, night, fram, ice, out };
}

const page = (more: Partial<PageOf> = {}, i = 0): PageOf => ({
  stamp: i,
  width: 400,
  height: 600,
  label: String(i + 1),
  ...more,
});
const laid = (more: Partial<PageLaid> = {}): PageLaid => ({ design: 'text', ...more });
const own = (once = true) => ({ laid: laid({ design: 'page-x', own: true, once }) });

describe('the pages in groups', () => {
  it('are one group with no heading where nothing is laid by hand and nothing has pages of its own', () => {
    const { project } = magazine();
    const pages = [page({}, 0), page({ laid: laid({ first: true }) }, 1), page({}, 2)];
    const groups = groupsOf({ project, at: PROJECT, pages, called: {}, boxed: {} });
    expect(groups).toEqual([{ of: { kind: 'none' }, pages: [1, 2, 3] }]);
    expect(groups.some(headed)).toBe(false);
  });

  it('are those laid by hand, from the first to the last, and those after them with what has no box yet', () => {
    const { project, aurora, bear, fram, ice } = magazine();
    const pages = [
      {},
      own(),
      { laid: laid({ once: true }) },
      own(),
      { laid: laid() },
      { laid: laid() },
    ].map((more, i) => page(more, i));
    // The aurora and the bear have boxes, and so has what stands under the Fram.
    const boxed = { [aurora]: [2, 3], [bear]: [4, 4], [ice]: [4, 4] } as const;
    const groups = groupsOf({ project, at: PROJECT, pages, called: {}, boxed });
    expect(groups.map((g) => [g.of.kind, g.pages])).toEqual([
      ['none', [1]],
      ['laid', [2, 3, 4]],
      ['rest', [5, 6]],
    ]);
    // The Fram itself is passed over, since something in it has a box: what is under it is said by itself.
    expect(groups[2].of).toEqual({ kind: 'rest', names: ['The long night'] });
    expect(unplaced({ project, at: PROJECT, boxed: {}, called: {} }, new Set([fram]))).toEqual([
      'The aurora',
      'The bear',
      'The long night',
    ]);
  });

  it('are those of each element that has pages of its own, the outermost of them, by its name', () => {
    const { project, night, fram, ice } = magazine();
    const pages = [
      page({}, 0),
      page({ on: night, laid: laid({ first: true }) }, 1),
      page({ on: night }, 2),
      page({ on: fram, laid: laid({ first: true }) }, 3),
      page({ on: ice, laid: laid({ first: true }) }, 4),
    ];
    const groups = groupsOf({ project, at: PROJECT, pages, called: {}, boxed: {} });
    expect(groups.map((g) => [g.of, g.pages])).toEqual([
      [{ kind: 'none' }, [1]],
      [{ kind: 'element', id: night, name: 'The long night' }, [2, 3]],
      [{ kind: 'element', id: fram, name: 'The Fram' }, [4, 5]],
    ]);
  });

  it('name an element without a name as the division it is', () => {
    const project = new Project(null);
    project.begin('A novel');
    const nameless = project.addChild(PROJECT, { title: '', body: 'It was dark.' })!;
    const pages = [page({ on: nameless }, 0)];
    const groups = groupsOf({
      project,
      at: PROJECT,
      pages,
      called: { [nameless]: 'Chapter 1' },
      boxed: {},
    });
    expect(groups[0].of).toEqual({ kind: 'element', id: nameless, name: 'Chapter 1' });
  });
});

describe('what is to be known of a page', () => {
  it('is to be looked at where a trouble names it, and adjusted where something adjusted acts on it', () => {
    const trouble: Trouble[] = [
      { kind: 'over', page: 3, box: 'b1' },
      { kind: 'picture', page: 5, name: 'moon.png' },
      { kind: 'font', family: 'Nowhere', instead: 'Libertinus Serif' },
    ];
    expect([...toLookAt(trouble)]).toEqual([3, 5]);
    expect(adjustedOn(page({ adjusted: ['a1'] }))).toBe(true);
    expect(adjustedOn(page({ adjusted: [] }))).toBe(false);
    expect(adjustedOn(page())).toBe(false);
  });

  it('shows only those pages, in groups that have any', () => {
    const pages = [page({}, 0), page({ adjusted: ['a'] }, 1), page({}, 2), page({}, 3)];
    const groups = [
      { of: { kind: 'none' as const }, pages: [1, 2] },
      { of: { kind: 'laid' as const, first: 3, last: 4 }, pages: [3, 4] },
    ];
    expect(showing(groups, pages, new Set([4]), 'all')).toEqual(groups);
    expect(showing(groups, pages, new Set([4]), 'adjusted')).toEqual([
      { of: { kind: 'none' }, pages: [2] },
    ]);
    expect(showing(groups, pages, new Set([4]), 'look')).toEqual([
      { of: { kind: 'laid', first: 3, last: 4 }, pages: [4] },
    ]);
  });
});
