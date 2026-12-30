import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PagesRequest } from '$lib/api/pages';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { designOfType, typeOf } from '$lib/document/typed';

const api = vi.hoisted(() => ({ make: vi.fn() }));
vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> =>
    ['plain', 'novel'].map((id) => ({ id, name: id, group: typeOf(id).group })),
  templatesDesign: async (id: string) => designOfType(id),
  templatesDesignWith: async (id: string) => designOfType(id),
  templatesChosenIn: async () => ({}),
  templatesGet: async (id: string): Promise<Template> => typeOf(id),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
}));
vi.mock('$lib/api/pages', async (original) => ({
  ...(await original<object>()),
  pagesMake: api.make,
  pagesMaps: async () => [],
  pagesDrawn: async () => [{ svg: '<svg/>' }],
  pagesStop: async () => {},
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { chooseType } = await import('$lib/document/held-types.svelte');
const { Choosing } = await import('./choosing-types.svelte');

/** The names of the elements in each document that pages were asked for of, by its type. */
const asked = () =>
  (api.make.mock.calls as [PagesRequest][]).map(([{ key, document }]) => [
    key.split('-type-')[1],
    document.sections.map(({ heading }) => JSON.stringify(heading)).join(),
  ]);

beforeEach(() => {
  api.make.mockReset().mockResolvedValue({ pages: [{ width: 100, height: 200 }] });
});

async function aDocument() {
  const project = new Project(null);
  project.begin('The sea');
  await chooseType(project, PROJECT, 'plain');
  project.addChild(PROJECT, { title: 'The first' });
  return { project, choosing: new Choosing({ project, at: PROJECT, key: 'side' }) };
}
const all = (choosing: InstanceType<typeof Choosing>) =>
  vi.waitFor(() => expect(choosing.offered.every(({ id }) => choosing.madeOf(id))).toBe(true));

describe('the types, each as a page of the document', () => {
  it('are of the text as it is each time they are opened', async () => {
    const { project, choosing } = await aDocument();
    await choosing.open();
    await all(choosing);
    expect(asked().map(([id]) => id)).toEqual(['plain', 'novel']);
    choosing.close();
    project.addChild(PROJECT, { title: 'The second' });
    api.make.mockClear();
    await choosing.open();
    await all(choosing);
    expect(asked()).toEqual([
      ['plain', expect.stringContaining('The second')],
      ['novel', expect.stringContaining('The second')],
    ]);
  });

  it('are made where they are opened again before the last was made', async () => {
    const { choosing } = await aDocument();
    let done = () => {};
    api.make.mockReturnValueOnce(
      new Promise((made) => (done = () => made({ pages: [{ width: 1, height: 1 }] }))),
    );
    await choosing.open();
    await vi.waitFor(() => expect(api.make).toHaveBeenCalled());
    choosing.close();
    await choosing.open();
    done();
    await all(choosing);
    expect(choosing.madeOf('plain')).toMatchObject({ width: 100 });
  });
});
