import { describe, expect, it, vi } from 'vitest';
import type { MapBox, PageMap } from '$lib/api/pages';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';

const laid = { say: { 'pages/new': { based: 'text', own: true } }, page: 2 };
vi.mock('$lib/api/pages', () => ({
  pagesLay: async (_: string, __: number, what: { id: string }) => ({
    ...laid,
    say: { [`pages/page-${what.id}`]: laid.say['pages/new'] },
  }),
}));

const { carriedOf, drawBox, drawnBy } = await import('../drawn-boxes');
const { lineOf } = await import('../fixtures');
const { canFollow, followText, laidByHand, pageToDrawOn, stayOnPage } = await import('./following');
const { designSaidIn } = await import('$lib/document/designs');

function setUp() {
  const project = new Project(null);
  project.begin('The sea');
  const one = project.addChild(PROJECT, { title: 'One', body: 'Twice a day the sea rises.' })!;
  const text: MapBox = {
    name: 'text',
    carries: 'text',
    x: 50,
    y: 50,
    width: 300,
    height: 500,
    things: [
      {
        kind: 'text',
        place: { element: one, steps: [{ block: 0 }] },
        style: 'text',
        x: 50,
        y: 50,
        width: 300,
        height: 12,
        lines: [lineOf(50, 50, 0, 4)],
      },
    ],
  };
  const map: PageMap = {
    number: 2,
    stamp: 1,
    left: true,
    design: 'text',
    margins: { inner: 50, outer: 50, top: 50, foot: 50 },
    boxes: [text],
  };
  return { project, one, map };
}

describe('a box that one page alone has', () => {
  it('is drawn in the design of its page where there is no text that it could go with, and not on the first page', async () => {
    const { project, map } = setUp();
    const bare = { ...map, number: 7, design: 'plate', boxes: [] };
    const on = await pageToDrawOn(project, PROJECT, 'left', bare, 'nothing');
    on.lay();
    const said = { carries: 'nothing' as const, inner: 4, width: 90 };
    const name = drawBox(project, PROJECT, on.map, said)!;
    expect(drawnBy(project, name)).toBeUndefined();
    const { design } = on.map;
    expect(design).toMatch(/^page-/);
    expect(designSaidIn(project, PROJECT)).toMatchObject({
      [`pages/${design}`]: { own: true },
      [`pages/${design}/boxes/${name}`]: said,
    });
    // The first page has none before it, and one with text has that.
    for (const page of [{ ...bare, number: 1 }, map])
      expect((await pageToDrawOn(project, PROJECT, 'left', page, 'nothing')).map).toBe(page);
  });

  it('follows the text it was drawn beside, or is always on its page, with all that is said of it', async () => {
    const { project, one, map } = setUp();
    const said = { carries: 'nothing' as const, inner: 4, width: 90, empty: true };
    const name = drawBox(project, PROJECT, map, said)!;
    const drawn = { drawn: drawnBy(project, name)! };
    expect(canFollow(project, PROJECT, map, drawn)).toBe(true);
    const page = (await laidByHand('left', map))!;
    stayOnPage(project, PROJECT, drawn, page);
    expect(drawnBy(project, name)).toBeUndefined();
    expect(project.designSaid(PROJECT)).toEqual({
      [`pages/${page.design}`]: laid.say['pages/new'],
      [`pages/${page.design}/boxes/${name}`]: { ...said, order: 1 },
    });

    // The page is laid by hand now, with that design.
    const box: MapBox = {
      ...{ ...map.boxes[0], name, carries: 'nothing', things: [] },
      path: `pages/${page.design}/boxes/${name}`,
    };
    const own = { ...map, own: true, design: page.design, boxes: [...map.boxes, box] };
    expect(await laidByHand('left', own)).toEqual({ laid: null, design: page.design });
    const carried = carriedOf(project, PROJECT, own, box)!;
    if ('drawn' in carried) throw new Error('it is of the design');
    // Where there is no text beside it there is none to follow.
    expect(canFollow(project, PROJECT, { ...own, boxes: [box] }, carried)).toBe(false);
    followText(project, PROJECT, { ...own, boxes: [box] }, carried);
    expect(drawnBy(project, name)).toBeUndefined();
    expect(canFollow(project, PROJECT, own, carried)).toBe(true);
    followText(project, PROJECT, own, carried);
    expect(drawnBy(project, name)).toMatchObject({ element: one, said: { ...said, order: 1 } });
    expect(Object.keys(project.designSaid(PROJECT))).toEqual([`pages/${page.design}`]);
  });
});
