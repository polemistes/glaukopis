import { describe, expect, it, vi } from 'vitest';
import type { MapBox, MapLine, PageMap } from '$lib/api/pages';

vi.mock('$lib/api/pages', () => ({
  pagesLay: async (_: string, __: number, what: { id: string }) => ({
    say: { [`pages/page-${what.id}`]: { based: 'text', own: true } },
  }),
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { drawnIn } = await import('../drawn-boxes');
const { Drawing } = await import('./drawing.svelte');
type Of<T extends new (...args: never[]) => unknown> = ConstructorParameters<T>;

/** A page with no text, or with some, and an image that is drawn on it from one point to another. */
async function draw(number: number, text?: string) {
  const project = new Project(null);
  project.begin('A poster');
  const boxes: MapBox[] = [];
  if (text) {
    const element = project.addChild(PROJECT, { title: 'The sea', body: text })!;
    const at = { x: 40, y: 40, width: 320, height: 520 };
    const lines = [{ ...at, height: 12, base: 50, words: [[40, 40, 0, 4]] as MapLine['words'] }];
    const place = { element, steps: [{ block: 0 }] };
    const things = [{ ...at, kind: 'text', place, style: 'text', lines }];
    boxes.push({ name: 'text', carries: 'text', ...at, things } as MapBox);
  }
  const map: PageMap = {
    ...{ number, stamp: 1, left: false, design: 'text', boxes },
    margins: { inner: 40, outer: 40, top: 40, foot: 40 },
  };
  const pages = {
    ...{ key: 'left', pages: Array.from({ length: number }, () => ({ width: 400, height: 600 })) },
    ...{ map: async () => map, mapNow: () => map, paper: () => ({ width: 400, height: 600 }) },
  };
  const change = (does: () => void) => {
    project.checkpoint();
    project.transact(does);
    project.checkpoint();
  };
  const drawing = new Drawing(
    ...([pages, { letGo() {} }, { change }, project, PROJECT] as unknown as Of<typeof Drawing>),
  );
  drawing.picture = { hash: 'h1', name: 'owl.png', extension: 'png', width: 300, height: 150 };
  drawing.added = 'picture';
  drawing.begin(number, { x: 60, y: 100 }, false);
  drawing.move({ x: 160, y: 120 }, 0);
  await drawing.end();
  return project;
}

describe('an image that is drawn on a page', () => {
  it('stands in a box there, in an element of its own that is called as its file, and is one step of undo', async () => {
    const project = await draw(1);
    const [box] = drawnIn(project);
    const { element } = box.said.carries as { element: string };
    expect(project.node(element)).toMatchObject({ title: 'owl' });
    expect(project.blocksOf(element)).toMatchObject([{ kind: 'figure', file: 'h1' }]);
    expect(project.pathTo(element)).toContain(project.boxesOf(PROJECT));
    // As wide as it was drawn, and as high as it comes to so.
    expect(box.said).toMatchObject({ inner: 20, top: 60, width: 100 });
    expect(box.said).not.toHaveProperty('height');
    project.undo();
    expect([drawnIn(project), project.boxesOf(PROJECT)]).toEqual([[], null]);
  });

  it('stands in a box of its own over a text too, and nothing is put into that', async () => {
    const project = await draw(1, 'Twice a day the sea rises.');
    const [box] = drawnIn(project);
    const { element } = box.said.carries as { element: string };
    expect(project.pathTo(element)).toContain(project.boxesOf(PROJECT));
    const [sea] = project
      .tree(PROJECT)
      .sequence.filter((id) => project.node(id)?.title === 'The sea');
    expect(project.blocksOf(sea).map((block) => block.kind)).toEqual(['paragraph']);
    // It is on the page that has the text it was drawn over.
    expect(box).toMatchObject({ element: sea, from: { steps: [{ block: 0 }] } });
  });

  it('is on that page, which is laid by hand for it, where others stand before it', async () => {
    const project = await draw(3);
    expect(drawnIn(project)).toEqual([]);
    const said = Object.entries(project.designSaid(PROJECT));
    const [path, box] = said.find(([one]) => one.includes('/boxes/'))!;
    expect(path).toMatch(/^pages\/page-/);
    const { element } = (box as { carries: { element: string } }).carries;
    expect(project.node(element)!.title).toBe('owl');
  });
});
