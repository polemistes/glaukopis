import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProjectInfo } from '$lib/api/projects';
import { closedHere, openHere } from '../elsewhere';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import type { Block } from '$lib/api/text';
import { PROJECT } from '$lib/project/model/types';

const api = vi.hoisted(() => ({
  projects: {
    list: [] as ProjectInfo[],
    create: vi.fn(),
    date: vi.fn(),
    remove: vi.fn(async () => {}),
    closed: vi.fn(),
    closing: vi.fn(),
    folder: vi.fn(),
    folders: [],
  },
  router: { go: vi.fn(), route: { view: 'home' } },
  openProject: vi.fn(),
}));

vi.mock('../projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));
vi.mock('$lib/state/router.svelte', () => ({ router: api.router }));

const { documentOf, firstWords } = await import('./document-of');
const { homeUndo } = await import('./undo.svelte');

const words = (text: string): Block => paragraph([{ kind: 'text', text, marks: {} }]);

/** A project begun, named so. */
function project(name: string) {
  const p = new Project(null);
  p.begin(name);
  return p;
}

/** The elements under an element, by name, with all under them. */
function branch(p: Project, id: string): string[] {
  const tree = p.tree();
  const out: string[] = [];
  const visit = (at: string, depth: number) => {
    out.push(`${'-'.repeat(depth)}${p.node(at)!.title}`);
    for (const c of tree.children.get(at) ?? []) visit(c, depth + 1);
  };
  visit(id, 0);
  return out;
}

/** The document that is made, as the core would make it: begun and named, open so that it is written in. */
let made: Project;
let asked: { name: string; folder: string | null }[];

beforeEach(() => {
  asked = [];
  homeUndo.done = [];
  homeUndo.undone = [];
  closedHere('new');
  api.projects.create.mockImplementation(async (name: string, folder: string | null) => {
    // As the core does (`check_name`).
    if ([...name].length > 200) throw new Error('the name is too long');
    asked.push({ name, folder });
    made = project(name);
    openHere('new', made);
    return { id: 'new', name } as ProjectInfo;
  });
});

describe('a document made of an element', () => {
  it('has the element at its top, named as it is, with its text and all under it', async () => {
    const from = project('Notes');
    const a = from.addChild(PROJECT, { title: 'A letter' })!;
    from.addChild(a, { title: 'First page' });
    from.addChild(a, { title: 'Second page' });
    from.transact(() => writeBody(from.fragment(a, 'body')!, [words('Dear friend.')]));

    const id = await documentOf(from, a, { folder: 'inbox' });
    expect(id).toBe('new');
    expect(asked).toEqual([{ name: 'A letter', folder: 'inbox' }]);
    expect(branch(made, PROJECT)).toEqual(['A letter', '-First page', '-Second page']);
    expect(JSON.stringify(made.blocksOf(PROJECT))).toContain('Dear friend.');
    // A copy: it still stands where it stood, and the list can take the new document back.
    expect(from.node(a)).toBeDefined();
    expect(homeUndo.done).toHaveLength(1);
  });

  it('is named by its first words where the element has no name', async () => {
    const from = project('Notes');
    const a = from.addChild(PROJECT, { title: '' })!;
    from.transact(() =>
      writeBody(from.fragment(a, 'body')!, [
        words('Sing, goddess, the wrath of Achilles son of Peleus, which brought countless woes.'),
      ]),
    );
    await documentOf(from, a, { quiet: true });
    expect(asked[0].name).toBe('Sing, goddess, the wrath of Achilles son of Peleus, which…');
    expect(made.node(PROJECT)!.title).toBe(asked[0].name);
    expect(homeUndo.done).toHaveLength(0);
  });

  it('with a name too long for a document is named by its beginning, and has the whole as its title', async () => {
    const from = project('Notes');
    const title = '\u{1f989} owl '.repeat(50).trim();
    const a = from.addChild(PROJECT, { title })!;
    await documentOf(from, a, { quiet: true });
    expect([...asked[0].name].length).toBeLessThanOrEqual(200);
    expect(asked[0].name.endsWith('owl \u{1f989}…')).toBe(true);
    expect(made.node(PROJECT)!.title).toBe(title);
  });

  it('that could not be written is not left in the list, empty', async () => {
    const from = project('Notes');
    const a = from.addChild(PROJECT, { title: 'A letter' })!;
    const make = api.projects.create.getMockImplementation()!;
    api.projects.create.mockImplementationOnce(async (...given: unknown[]) => {
      const info = await make(...given);
      vi.spyOn(made, 'transact').mockImplementation(() => {
        throw new Error('no disk');
      });
      return info;
    });
    await expect(documentOf(from, a, { quiet: true })).rejects.toThrow('no disk');
    expect(api.projects.remove).toHaveBeenCalledWith('new');
    expect(from.node(a)).toBeDefined();
  });

  it('moved, is taken out of where it stood, in a step that undo takes back', async () => {
    const from = project('Notes');
    const a = from.addChild(PROJECT, { title: 'A letter' })!;
    from.checkpoint();
    await documentOf(from, a, { move: true });
    expect(from.node(a)).toBeUndefined();
    expect(made.sourcesOf(PROJECT)).toEqual([]);
    from.undo();
    expect(from.node(a)).toBeDefined();
  });

  it('is not made of the top of a document', async () => {
    const from = project('Notes');
    await expect(documentOf(from, PROJECT)).rejects.toThrow();
    expect(asked).toEqual([]);
  });
});

describe('the first words of a text', () => {
  it('are the text where it is short, and cut at a word where it is long', () => {
    expect(firstWords('  Two\n words ')).toBe('Two words');
    expect(firstWords('one two three four', 9)).toBe('one two…');
    expect(firstWords('abcdefghijklmnop', 8)).toBe('abcdefgh…');
  });
});
