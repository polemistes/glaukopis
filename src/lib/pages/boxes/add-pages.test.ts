import { describe, expect, it, vi } from 'vitest';
import type { Laid, Laying, MapBox, PageLaid, PageMap, PageOf } from '$lib/api/pages';

const core = {
  asked: [] as [number, Laying][],
  laid: null as Partial<Laid> | null,
  says: null as ((what: { id: string }) => Laid['say']) | null,
};
vi.mock('$lib/api/pages', () => ({
  pagesLay: async (_: string, page: number, what: Laying) => {
    core.asked.push([page, what]);
    if (core.says) return { page, say: core.says(what as { id: string }) };
    return core.laid && { page, say: {}, ...core.laid };
  },
}));
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { addPages, addsNow } = await import('./add-pages');

const box = (more: Partial<MapBox> = {}): MapBox => ({
  ...{ name: 'one', x: 0, y: 0, width: 9, height: 9, things: [] },
  ...{ carries: 'element', said: 'a' },
  ...more,
});
const pageOf = (laid: Partial<PageLaid>) => ({ laid: { design: 'text', ...laid } }) as PageOf;
const map = (more: Partial<PageMap> = {}) =>
  ({ number: 1, design: 'text', left: false, boxes: [], ...more }) as unknown as PageMap;

describe('Add pages', () => {
  it('is what the box has, and not what its page does for another', () => {
    const comes = pageOf({ repeats: 'two' });
    expect(addsNow(comes, box({ adds: true }))).toBe('two');
    expect(addsNow(comes, box())).toBe('not');
    expect(addsNow(pageOf({ once: true }), box({ adds: true }))).toBe('not');
  });

  it('is said as the core has it, of a box of the design', async () => {
    const project = new Project(null);
    project.begin('The sea');
    core.laid = { say: { 'pages/text/boxes/one/adds': true } };
    const does = await addPages(project, PROJECT, 'k', [pageOf({})], map(), box(), 'one');
    does!();
    expect(core.asked.at(-1)).toMatchObject([1, { do: 'repeat', name: 'one', repeats: 'one' }]);
    expect(project.designSaid(PROJECT)).toEqual({ 'pages/text/boxes/one/adds': true });
    core.laid = null;
    expect(await addPages(project, PROJECT, 'k', [], map(), box(), 'two')).toBeNull();
  });

  it('has a box that one page alone has be on all that come', async () => {
    const project = new Project(null);
    project.begin('The sea');
    const said = { carries: { element: 'a' }, top: 0, height: 40, adds: false };
    const from = { steps: [{ block: 0 }], at: 0 };
    const a = project.addChild(PROJECT, { title: 'The aurora', body: 'What it says.' })!;
    project.adjust(a, { on: 'box', box: 'one', drawn: true, from, said });
    project.checkpoint();
    core.laid = {};
    const drawn = box({ drawn: true });
    const comes = [pageOf({ repeats: 'one' })];
    (await addPages(project, PROJECT, 'k', comes, map(), drawn, 'one'))!();
    expect(project.adjustmentsOf(a)).toEqual([]);
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/text/boxes/one/carries': { element: 'a' },
      'pages/text/boxes/one/top': 0,
      'pages/text/boxes/one/height': 40,
    });
    // Where none came it is said of a design that the page is given, so that no other has it.
    project.undo();
    const alone = [pageOf({ once: true })];
    core.laid = null;
    core.says = (what) => ({ [`pages/page-${what.id}`]: { own: true, based: 'text' } });
    (await addPages(project, PROJECT, 'k', alone, map(), drawn, 'one'))!();
    const { id } = core.asked.at(-1)![1] as { id: string };
    expect(project.designSaid(PROJECT)).toMatchObject({
      [`pages/page-${id}/boxes/one/top`]: 0,
    });
    core.says = null;
    core.laid = {};
    // Of one of those that come which was changed by hand it is said of what they are all made by.
    project.sayDesign(PROJECT, {
      'pages/page-z': { own: true, based: 'text', boxes: { two: said } },
    });
    const changed = [pageOf({ design: 'page-z', own: true, based: 'text', repeats: 'one' })];
    const own = map({ own: true, design: 'page-z' });
    const two = box({ name: 'two', path: 'pages/page-z/boxes/two' });
    (await addPages(project, PROJECT, 'k', changed, own, two, 'one'))!();
    expect(project.designSaid(PROJECT)).toMatchObject({ 'pages/text/boxes/two/top': 0 });
  });
});
