import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Folder, ProjectInfo } from '$lib/api/projects';
import { closedHere, openHere } from '$lib/projects/elsewhere';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';

const api = vi.hoisted(() => ({
  projects: {
    list: [] as ProjectInfo[],
    folders: [] as Folder[],
    loaded: true,
    load: vi.fn(),
    create: vi.fn(),
    date: vi.fn(),
    createFolder: vi.fn(),
    folder: vi.fn(),
    closed: vi.fn(),
  },
  settings: {
    value: { snippetsConverted: 0, inboxPrefix: '', inboxReceives: '' } as Record<string, unknown>,
    set: vi.fn(),
  },
  sync: { roundReached: true, follow: vi.fn(async () => {}), untilRoundReached: vi.fn() },
  router: { go: vi.fn(), route: { view: 'home' } },
  openProject: vi.fn(),
  projectTrash: vi.fn(),
  filesIntoLibrary: vi.fn(),
}));

vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));
vi.mock('$lib/state/settings.svelte', () => ({ settings: api.settings, authorOf: () => null }));
vi.mock('$lib/sync/sync.svelte', () => ({ sync: api.sync }));
vi.mock('$lib/state/router.svelte', () => ({ router: api.router }));
vi.mock('$lib/api/projects', () => ({ INBOX: 'inbox', projectTrash: api.projectTrash }));
vi.mock('./to-library', () => ({ filesIntoLibrary: api.filesIntoLibrary }));

const { CONVERTED, conversionOf, convert, convertSnippets } = await import('./converting');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');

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

/** The documents made, by their ids, as the core would make them; and what was asked of it. */
let made: Map<string, Project>;
let asked: { name: string; folder: string | null; id: string | undefined }[];
let folders: { name: string; parent: string | null; id: string | undefined }[];

/**
 * Snippets with a loose snippet and a stack of two in its first folder,
 * which has no name, and a snippet in a folder Owls, which receives; a tag
 * on one, and names beginning with Clip.
 */
function snippets() {
  const tree = treeKeptNowhere();
  const owls = tree.addBox('Owls');
  const loose = tree.addTextSnippet({ name: 'A page', made: '2026-03-04T05:06:07Z' });
  tree.addText(loose, 'Owls hunt by sound.');
  const stack = tree.addStack({ name: 'Letters' });
  const parts = ['To Porson', 'To Bentley'].map((name) =>
    tree.addTextSnippet({ name, tags: ['greek'] }),
  );
  tree.layInStack(stack, parts);
  const night = tree.addTextSnippet({ name: 'Night birds', box: owls, tags: ['greek'] });
  tree.receiveIn(owls);
  tree.setPrefix('Clip');
  return { tree, owls, loose, stack, parts, night };
}

beforeEach(() => {
  made = new Map();
  asked = [];
  folders = [];
  api.projects.list = [];
  api.projects.folders = [];
  api.settings.value = { snippetsConverted: 0, inboxPrefix: '', inboxReceives: '' };
  api.settings.set.mockReset().mockImplementation((key: string, value: unknown) => {
    api.settings.value[key] = value;
  });
  api.filesIntoLibrary.mockReset().mockResolvedValue(true);
  api.projectTrash.mockReset().mockResolvedValue([]);
  api.projects.folder.mockImplementation((id: string) =>
    api.projects.folders.find((f) => f.id === id),
  );
  api.projects.createFolder.mockImplementation(
    async (name: string, parent: string | null, id?: string) => {
      folders.push({ name, parent, id });
      const folder = { id: id ?? name, name, parent: parent ?? undefined, order: '' };
      api.projects.folders = [...api.projects.folders, folder];
      return folder;
    },
  );
  api.projects.create.mockImplementation(
    async (name: string, folder: string | null, id?: string) => {
      asked.push({ name, folder, id });
      const p = new Project(null);
      p.begin(name);
      made.set(id!, p);
      closedHere(id!);
      openHere(id!, p);
      return { id, name } as ProjectInfo;
    },
  );
});

describe('what the conversion makes of Snippets', () => {
  it('a folder of each folder but the first without a name, which is the Inbox; each thing a document where its folder is', () => {
    const { tree, owls, loose, stack, night } = snippets();
    expect(conversionOf(tree)).toEqual({
      folders: [{ id: owls, name: 'Owls' }],
      things: [
        { id: stack, folder: 'inbox' },
        { id: loose, folder: 'inbox' },
        { id: night, folder: owls },
      ],
      receives: owls,
      prefix: 'Clip',
    });
  });

  it('the first folder is a folder too where the writer named it', () => {
    const { tree, loose } = snippets();
    tree.transact(() => tree.project.setTitle('first', 'Loose things'));
    const conversion = conversionOf(tree);
    expect(conversion.folders[0]).toEqual({ id: 'first', name: 'Loose things' });
    expect(conversion.things.find((t) => t.id === loose)?.folder).toBe('first');
  });
});

describe('Snippets converted', () => {
  it('each snippet is the document of its own id, a stack a document with its things under its top, their ids kept', async () => {
    const { tree, owls, loose, stack, parts, night } = snippets();
    const result = await convert(tree, conversionOf(tree));
    expect(result).toEqual({ made: 3, there: 0, failed: 0 });
    expect(folders).toEqual([{ name: 'Owls', parent: 'inbox', id: owls }]);
    expect(asked).toEqual([
      { name: 'Letters', folder: 'inbox', id: stack },
      { name: 'A page', folder: 'inbox', id: loose },
      { name: 'Night birds', folder: owls, id: night },
    ]);
    const letters = made.get(stack)!;
    expect(branch(letters)).toEqual(['Letters', '-To Porson', '-To Bentley']);
    expect(letters.tree().children.get(PROJECT)).toEqual(parts);
    expect(JSON.stringify(made.get(loose)!.blocksOf(PROJECT))).toContain('Owls hunt by sound.');
    // The day it was collected is the day of the document.
    expect(api.projects.date).toHaveBeenCalledWith(loose, '2026-03-04T05:06:07Z');
  });

  it('carries no tags, and nothing of whether a thing was looked at', async () => {
    const { tree, stack, parts } = snippets();
    await convert(tree, conversionOf(tree));
    const there = made.get(stack)!.yNodes.get(parts[0])!;
    expect(there.get('tags')).toBeUndefined();
    expect(there.get('looked')).toBeUndefined();
    // And nothing was written into Snippets.
    expect(tree.snippets.get(parts[0])?.tags).toEqual(['greek']);
  });

  it('the folder that received still receives, and names begin as they began', async () => {
    const { tree, owls } = snippets();
    await convert(tree, conversionOf(tree));
    expect(api.settings.value.inboxReceives).toBe(owls);
    expect(api.settings.value.inboxPrefix).toBe('Clip');
  });

  it('a document that is there already, or in the trash, is not made again', async () => {
    const { tree, loose, stack, night } = snippets();
    api.projects.list = [{ id: loose, name: 'A page' } as ProjectInfo];
    api.projectTrash.mockResolvedValue([{ entry: 'x', info: { id: night } }]);
    const result = await convert(tree, conversionOf(tree));
    expect(result).toEqual({ made: 1, there: 2, failed: 0 });
    expect(asked.map((a) => a.id)).toEqual([stack]);
  });

  it('a thing that cannot be made a document is counted, and the rest are made', async () => {
    const { tree } = snippets();
    api.filesIntoLibrary.mockResolvedValueOnce(false);
    const result = await convert(tree, conversionOf(tree));
    expect(result).toEqual({ made: 2, there: 0, failed: 1 });
  });
});

describe('the conversion at the start', () => {
  it('asks first, and converts where the answer is yes; then it is not made again', async () => {
    const { tree } = snippets();
    const shown: string[] = [];
    const go = await convertSnippets(
      (now) => {
        shown.push(now?.kind ?? 'over');
        if (now?.kind === 'asking') {
          expect(now.count).toBe(3);
          now.answer(true);
        }
      },
      async () => tree,
    );
    expect(go).toBe(true);
    expect(shown[0]).toBe('looking');
    expect(shown).toContain('asking');
    expect(shown.at(-1)).toBe('over');
    expect(made.size).toBe(3);
    expect(api.settings.value.snippetsConverted).toBe(CONVERTED);
    const open = vi.fn(async () => tree);
    expect(await convertSnippets(() => {}, open)).toBe(true);
    expect(open).not.toHaveBeenCalled();
  });

  it('leaves the program with nothing made where the answer is no, the question left standing', async () => {
    const { tree } = snippets();
    const shown: string[] = [];
    const go = await convertSnippets(
      (now) => {
        shown.push(now?.kind ?? 'over');
        if (now?.kind === 'asking') now.answer(false);
      },
      async () => tree,
    );
    expect(go).toBe(false);
    expect(shown.at(-1)).toBe('asking');
    expect(made.size).toBe(0);
    expect(api.settings.value.snippetsConverted).toBe(0);
  });

  it('asks nothing where Snippets holds nothing, and is done', async () => {
    const shown: string[] = [];
    await convertSnippets(
      (now) => shown.push(now?.kind ?? 'over'),
      async () => treeKeptNowhere(),
    );
    expect(shown).toEqual(['looking', 'over']);
    expect(api.settings.value.snippetsConverted).toBe(CONVERTED);
  });

  it('where Snippets cannot be read nothing is converted, and it is tried again', async () => {
    const go = await convertSnippets(
      () => {},
      async () => {
        throw new Error('no disk');
      },
    );
    expect(go).toBe(true);
    expect(api.settings.value.snippetsConverted).toBe(0);
  });

  it('waits for a round of the synchronization where the computer has others, or goes on without', async () => {
    const { tree } = snippets();
    api.sync.roundReached = false;
    api.sync.untilRoundReached.mockImplementation(() => new Promise(() => {}));
    const shown: string[] = [];
    await convertSnippets(
      (now) => {
        shown.push(now?.kind ?? 'over');
        if (now?.kind === 'waiting') now.goOn();
        if (now?.kind === 'asking') now.answer(true);
      },
      async () => tree,
    );
    api.sync.roundReached = true;
    expect(shown.slice(0, 3)).toEqual(['looking', 'waiting', 'looking']);
    expect(made.size).toBe(3);
  });
});
