import { describe, expect, it, vi } from 'vitest';
import type { Laying, MapBox, PageLaid, PageMap, PageOf } from '$lib/api/pages';

vi.mock('$lib/api/pages', () => ({
  pagesLay: async (_: string, page: number, what: Laying) => ({ page, say: { [what.do]: what } }),
}));
const { comesNoMore, goingHere, isForTextIn } = await import('./going');
const { PROJECT } = await import('$lib/project/model/types');
const { Project } = await import('$lib/project/model/project.svelte');

describe('a page that was added for a text', () => {
  const box = (name: string, more: Partial<MapBox>): MapBox => ({
    ...{ name, x: 0, y: 0, width: 9, height: 9, things: [] },
    ...{ carries: 'text' },
    ...more,
  });
  const text = box('text', { adds: true });
  const header = box('header', { carries: 'element', said: 'h', same: true });
  const page = (added: boolean) => ({ laid: { design: 'text', added } }) as PageOf;
  const map = (...boxes: MapBox[]) => ({ number: 2, boxes }) as PageMap;

  it('is there for the only box on it that has one that goes on', () => {
    expect(isForTextIn(page(true), map(text, header), text)).toBe(true);
    expect(isForTextIn(page(true), map(text, header), header)).toBe(false);
    // The page that repeats itself, and one with another such text, can do without it.
    expect(isForTextIn(page(false), map(text, header), text)).toBe(false);
    const other = box('two', { carries: 'element', said: 'b', adds: true });
    expect(isForTextIn(page(true), map(text, other), text)).toBe(false);
    // One that has no page added is on it all the same.
    expect(isForTextIn(page(true), map(text, { ...other, adds: false }), text)).toBe(true);
  });

  it('comes no more where the last box that has such a text goes from all of them', async () => {
    const laid = (more: Partial<PageLaid>) => ({ laid: { design: 'text', ...more } }) as PageOf;
    const comes = laid({ repeats: 'one' });
    const other = box('two', { carries: 'element', said: 'b', adds: true });
    const no = async (page: PageOf, on: PageMap, ...gone: MapBox[]) =>
      (await comesNoMore('key', page, on, gone))?.say.repeat;
    expect(await no(comes, map(text, header), text)).toMatchObject({ repeats: 'not' });
    expect(await no(comes, map(text, other), text, other)).toMatchObject({ repeats: 'not' });
    // Another goes on still, it was none that does, or the page did not come again.
    expect(await no(comes, map(text, other), text)).toBeUndefined();
    const quiet = { ...other, adds: false };
    expect(await no(comes, map(text, quiet), text)).toMatchObject({ repeats: 'not' });
    expect(await no(comes, map(text, header), header)).toBeUndefined();
    expect(await no(laid({ once: true }), map(text), text)).toBeUndefined();
  });
});

describe('boxes of a page laid by hand', () => {
  it('go from that page also where it has them from the design that it is made on', async () => {
    const project = new Project(null);
    project.begin('The sea');
    const boxes = { head: { carries: 'nothing', top: -26 }, number: { carries: 'nothing' } };
    const own = { own: true, based: 'text', boxes: { text: null } };
    const said = { 'pages/text': { boxes }, 'pages/own': own };
    // One was moved on this page, and one is of the page alone.
    const moved = { 'pages/own/boxes/head/top': 9, 'pages/own/boxes/b1': { carries: 'nothing' } };
    project.sayDesign(PROJECT, { ...said, ...moved });
    const on = ['head', 'number', 'b1'].map((name) => ({ name, carries: 'nothing' }) as MapBox);
    const map = { number: 2, own: true, design: 'own', left: false, boxes: on } as PageMap;
    const of = { lays: true, only: false };
    (await goingHere(project, PROJECT, 'key', undefined, map, on, of))();
    const gone = { 'pages/own/boxes/head': null, 'pages/own/boxes/number': null };
    expect(project.designSaid(PROJECT)).toEqual({ ...said, ...gone });
  });
});
