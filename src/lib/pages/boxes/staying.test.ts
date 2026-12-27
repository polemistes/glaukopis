import { describe, expect, it, vi } from 'vitest';
import type { MapBox, MapThing, PageMap, PageOf } from '$lib/api/pages';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';

vi.mock('$lib/api/pages', () => ({
  pagesLay: async (_: string, __: number, what: { id: string }) => ({
    say: { [`pages/page-${what.id}`]: { based: 'text', own: true } },
  }),
}));

const { drawBox, drawnBy } = await import('../drawn-boxes');
const { lineOf } = await import('../fixtures');
const { goingHere } = await import('./going');
const { drawnBeside, staying, stayingOnFirst } = await import('./staying');

/** Two elements, a page with the texts of some of them, and a box drawn on that. */
function setUp(number: number, both: boolean) {
  const project = new Project(null);
  project.begin('The paper');
  const add = (title: string) => project.addChild(PROJECT, { title, body: 'It rises again.' })!;
  const [lead, talk] = [add('Lead'), add('Talk')];
  const text = (element: string, y: number): MapThing => ({
    kind: 'text',
    place: { element, steps: [{ block: 0 }] },
    style: 'text',
    ...{ x: 50, y, width: 300, height: 12 },
    lines: [lineOf(50, y, 0, 4)],
  });
  const things = both ? [text(lead, 50), text(lead, 70), text(talk, 90)] : [text(lead, 50)];
  const box: MapBox = {
    ...{ name: 'text', carries: 'text', x: 50, y: 50, width: 300, height: 500 },
    things,
  };
  const map: PageMap = {
    ...{ number, stamp: 1, left: false, design: 'text', boxes: [box] },
    from: { element: lead, steps: [{ block: 0 }], at: 0 },
  };
  const name = drawBox(project, PROJECT, map, { carries: 'nothing', inner: 4, width: 90 })!;
  const pages = {
    ...{ key: 'left', pages: [] },
    map: async () => map,
    find: async () => ({ page: number }),
  };
  const take = async () =>
    (await staying(project, PROJECT, pages, lead, drawnBeside(project, lead)))();
  return { project, lead, talk, name, map, take };
}

describe('a box that was drawn beside a text that is given to a box', () => {
  it('goes with another text of its page', async () => {
    const { project, lead, talk, name, take } = setUp(3, true);
    const was = drawnBy(project, name)!;
    expect(was.element).toBe(lead);
    // The box that gets the text itself is left to who gives it that.
    expect(drawnBeside(project, lead, name)).toEqual([]);
    await take();
    const now = drawnBy(project, name)!;
    expect(now).toMatchObject({ element: talk, from: { steps: [{ block: 0 }] }, said: was.said });
  });

  it('stays there too where the box of the main text goes from the page, whether it shows an element of the text or not', async () => {
    const { project, talk, name, map } = setUp(1, true);
    const carries = { element: talk };
    const shows = drawBox(project, PROJECT, map, { carries, inner: 9, width: 50 })!;
    // It begins where the text comes to what it shows, and so goes with no letter.
    expect(drawnBy(project, shows)).toMatchObject({ element: talk });
    expect(drawnBy(project, shows)!.from).toBeUndefined();
    const boxes: MapBox[] = [
      ...map.boxes,
      ...[name, shows].map((one) => ({ ...map.boxes[0], name: one, drawn: true, things: [] })),
    ];
    const page = { laid: { design: 'text' } } as PageOf;
    const text = [map.boxes[0]];
    const of = { lays: true, only: false };
    (await goingHere(project, PROJECT, 'left', page, { ...map, boxes }, text, of))();
    expect([drawnBy(project, name), drawnBy(project, shows)]).toEqual([undefined, undefined]);
    const said = project.designSaid(PROJECT);
    const those = Object.keys(said).filter((path) => path.endsWith(`/boxes/${shows}/carries`));
    expect(those.map((path) => said[path])).toEqual([carries]);
    expect(those[0]).toMatch(/^pages\/page-/);
  });

  it('stays on the first page where the main text has no box any more', async () => {
    const { project, lead, name, map } = setUp(1, true);
    const other: MapBox = { ...map.boxes[0], name, carries: 'nothing', drawn: true, things: [] };
    const pages = { map: async () => ({ ...map, boxes: [...map.boxes, other] }) };
    // Where the text has another box there it goes on beside that.
    const two = { ...map.boxes[0], name: 'text-2' };
    const both = { map: async () => ({ ...map, boxes: [...map.boxes, two, other] }) };
    (await stayingOnFirst(project, PROJECT, both, 'text'))();
    expect(drawnBy(project, name)!.element).toBe(lead);
    (await stayingOnFirst(project, PROJECT, pages, 'text'))();
    const drawn = drawnBy(project, name)!;
    expect([drawn.element, drawn.from]).toEqual([PROJECT, undefined]);
  });

  it('is always on its page where that has no other text, and on the first as any that is drawn there', async () => {
    const { project, name, take } = setUp(3, false);
    await take();
    expect(drawnBy(project, name)).toBeUndefined();
    const said = project.designSaid(PROJECT);
    const [page] = Object.keys(said);
    expect(said[page]).toMatchObject({ own: true });
    expect(said[`${page}/boxes/${name}`]).toMatchObject({ inner: 4, width: 90 });

    const first = setUp(1, false);
    await first.take();
    const drawn = drawnBy(first.project, first.name)!;
    expect([drawn.element, drawn.from]).toEqual([PROJECT, undefined]);
  });
});
