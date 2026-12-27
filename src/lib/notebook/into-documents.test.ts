import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProjectInfo } from '$lib/api/projects';
import { closedHere, openHere } from '$lib/projects/elsewhere';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import type { SnippetTree } from './tree/snippets.svelte';

const api = vi.hoisted(() => ({
  projects: {
    list: [] as ProjectInfo[],
    create: vi.fn(),
    date: vi.fn(),
    closed: vi.fn(),
    closing: vi.fn(),
    folder: vi.fn(),
    folders: [],
  },
  router: { go: vi.fn(), route: { view: 'home' } },
  openProject: vi.fn(),
  filesIntoLibrary: vi.fn(),
}));

vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));
vi.mock('$lib/state/router.svelte', () => ({ router: api.router }));
vi.mock('$lib/projects/changes/inbox', () => ({ receiving: () => 'receives' }));
vi.mock('$lib/state/settings.svelte', () => ({
  settings: { value: { inboxPrefix: 'Clip' } },
  authorOf: () => null,
}));
vi.mock('./to-library', () => ({ filesIntoLibrary: api.filesIntoLibrary }));

const { documentsOf } = await import('./into-documents');
const { toasts } = await import('$lib/ui/toast.svelte');

/** The elements under an element, by name, with all under them. */
function branch(p: Project, id: string = PROJECT): string[] {
  const tree = p.tree();
  const out: string[] = [];
  const visit = (at: string, depth: number) => {
    out.push(`${'-'.repeat(depth)}${p.node(at)!.title}`);
    for (const c of tree.children.get(at) ?? []) visit(c, depth + 1);
  };
  visit(id, 0);
  return out;
}

/** The documents made, as the core would make them: begun and named, open to be written in. */
let made: Map<string, Project>;
let asked: { name: string; folder: string | null }[];

beforeEach(() => {
  made = new Map();
  asked = [];
  api.filesIntoLibrary.mockReset().mockResolvedValue(true);
  api.projects.create.mockImplementation(async (name: string, folder: string | null) => {
    asked.push({ name, folder });
    const id = `new${asked.length}`;
    const p = new Project(null);
    p.begin(name);
    made.set(id, p);
    closedHere(id);
    openHere(id, p);
    return { id, name } as ProjectInfo;
  });
});

describe('what is taken in', () => {
  it('is a document in the folder that receives: a snippet by its name, its words its text', async () => {
    const ids = await documentsOf((tree) => {
      const id = tree.addTextSnippet({ name: 'A page of the web' });
      tree.addText(id, 'Owls hunt by sound.');
      return [id];
    });
    expect(ids).toEqual(['new1']);
    expect(asked).toEqual([{ name: 'A page of the web', folder: 'receives' }]);
    expect(JSON.stringify(made.get('new1')!.blocksOf(PROJECT))).toContain('Owls hunt by sound.');
    // Taken in, not copied from a document: it says of none that it came from it.
    expect(
      made
        .get('new1')!
        .sourcesOf(PROJECT)
        .some((s) => s.sort === 'element'),
    ).toBe(false);
  });

  it('a thing of several parts is one document, with an element for each part', async () => {
    const ids = await documentsOf((tree) => {
      const stack = tree.addStack({ name: 'Three letters' });
      const parts = ['To Porson', 'To Bentley'].map((name) => tree.addTextSnippet({ name }));
      tree.layInStack(stack, parts);
      return [stack, ...parts];
    });
    expect(ids).toEqual(['new1']);
    expect(branch(made.get('new1')!)).toEqual(['Three letters', '-To Porson', '-To Bentley']);
  });

  it('a thing made without a name has the name made of the time it came, beginning as the settings say', async () => {
    await documentsOf((tree) => {
      const id = tree.addTextSnippet({ made: '2026-12-10T18:30:00' });
      tree.addText(id, 'Dear Porson, the edition is late.');
      return [id];
    });
    expect(asked[0].name).toBe('Clip 2026-12-10 18:30:00');
  });

  it('goes to the folder said, where one is; and is no document where its files could not be kept', async () => {
    await documentsOf((tree) => [tree.addTextSnippet({ name: 'Here' })], 'scans');
    expect(asked).toEqual([{ name: 'Here', folder: 'scans' }]);
    api.filesIntoLibrary.mockResolvedValue(false);
    const left = vi.fn();
    expect(
      await documentsOf((tree) => [tree.addTextSnippet({ name: 'Left' })], 'scans', left),
    ).toEqual([]);
    expect(asked).toHaveLength(1);
    expect(left).toHaveBeenCalledTimes(1);
  });

  it('goes on past one that cannot be written, and says so; where none could be, that is thrown', async () => {
    const three = (tree: SnippetTree) =>
      ['One', 'Two', 'Three'].map((name) => tree.addTextSnippet({ name }));
    const make = api.projects.create.getMockImplementation()!;
    api.projects.create
      .mockImplementationOnce(make)
      .mockRejectedValueOnce(new Error('no disk'))
      .mockImplementationOnce(make);
    expect(await documentsOf(three)).toHaveLength(2);
    expect(asked.map((one) => one.name)).toEqual(['One', 'Three']);
    expect(toasts.list.at(-1)).toMatchObject({ kind: 'error', detail: 'no disk' });
    api.projects.create.mockRejectedValue(new Error('no disk'));
    await expect(documentsOf(three)).rejects.toThrow('no disk');
  });

  it('asks for a folder that is made for what comes once there is something to make, and never for nothing', async () => {
    const folder = vi.fn(async () => 'made for it');
    expect(await documentsOf(() => [], folder)).toEqual([]);
    expect(folder).not.toHaveBeenCalled();
    await documentsOf(
      (tree) => ['One', 'Two'].map((name) => tree.addTextSnippet({ name })),
      folder,
    );
    expect(folder).toHaveBeenCalledTimes(1);
    expect(asked).toEqual([
      { name: 'One', folder: 'made for it' },
      { name: 'Two', folder: 'made for it' },
    ]);
  });
});
