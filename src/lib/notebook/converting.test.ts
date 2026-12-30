import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { Folder, ProjectInfo } from '$lib/api/projects';
import { closedHere, openHere } from '$lib/projects/elsewhere';
import { kindsAt } from '$lib/project/model/document-kinds';
import { isEarlier } from '$lib/project/model/earlier/earlier';
import { wordsOf } from '$lib/project/model/earlier/words';
import { FORM, formOf, holdsOldShape } from '$lib/project/model/form';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT, type RefRecord } from '$lib/project/model/types';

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
  projectLoad: vi.fn(),
  filesIntoLibrary: vi.fn(),
  snippetsLoad: vi.fn(),
  notebookLoad: vi.fn(),
}));

vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));
vi.mock('$lib/state/settings.svelte', () => ({ settings: api.settings, authorOf: () => null }));
vi.mock('$lib/sync/sync.svelte', () => ({ sync: api.sync }));
vi.mock('$lib/state/router.svelte', () => ({ router: api.router }));
vi.mock('$lib/api/projects', () => ({
  INBOX: 'inbox',
  projectTrash: api.projectTrash,
  projectLoad: api.projectLoad,
}));
vi.mock('./to-library', () => ({ filesIntoLibrary: api.filesIntoLibrary }));
vi.mock('$lib/api/notebook', () => ({
  snippetsLoad: api.snippetsLoad,
  notebookLoad: api.notebookLoad,
}));

const { CONVERTED, conversionOf, convert, convertSnippets, readSnippets } =
  await import('./converting');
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
  // Each document as it was made is what the disk has of it.
  api.projectLoad.mockReset().mockImplementation(async (id: string) => {
    const there = made.get(id);
    return { state: there ? Y.encodeStateAsUpdate(there.doc) : null, updates: [] };
  });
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
    expect(result).toEqual({ made: 3, there: 0, failed: [] });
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
    // Made on another computer, where its text was deleted since.
    const page = new Project(null);
    page.begin('A page');
    page.transact(() => page.yNodes.get(PROJECT)!.set('made', '2026-03-04T05:06:07Z'));
    made.set(loose, page);
    api.projects.list = [{ id: loose, name: 'A page' } as ProjectInfo];
    api.projectTrash.mockResolvedValue([{ entry: 'x', info: { id: night } }]);
    const result = await convert(tree, conversionOf(tree));
    expect(result).toEqual({ made: 1, there: 2, failed: [] });
    expect(asked.map((a) => a.id)).toEqual([stack]);
  });

  it('a thing that cannot be made a document is named, and the rest are made', async () => {
    const { tree, stack } = snippets();
    api.filesIntoLibrary.mockResolvedValueOnce(false);
    const result = await convert(tree, conversionOf(tree));
    expect(result).toEqual({ made: 2, there: 0, failed: [stack] });
  });
});

describe('a text as an earlier version wrote it', () => {
  type Part = Y.XmlElement | Y.XmlText;
  /** A part of a text, of a name, with what is said of it and what stands in it. */
  const part = (name: string, attrs: Record<string, unknown> = {}, ...parts: Part[]) => {
    const made = new Y.XmlElement(name);
    for (const [key, value] of Object.entries(attrs)) made.setAttribute(key, value as string);
    made.insert(0, parts);
    return made;
  };
  const words = (text: string, marks: Record<string, unknown> = {}) => {
    const made = new Y.XmlText();
    made.insert(0, text, marks);
    return made;
  };
  /** All that a text holds, whether it is read today or not. */
  const kept = (text: Y.XmlFragment | Y.XmlElement): unknown =>
    (text.toArray() as Part[]).map((p) =>
      p instanceof Y.XmlText ? p.toDelta() : [p.nodeName, p.getAttributes(), kept(p)],
    );
  /** A caption within an image and one within a table, lines that are numbered, an inline number, a sheet, and a cross-reference to `to`. */
  const old = (to: string) => [
    part(
      'figure',
      { id: 'f', file: 'a'.repeat(64), extension: 'png', numbered: true },
      words('An owl, after ', { kind: { name: 'ours' } }),
      part('citation', { items: [{ id: 'porson' }] }),
    ),
    part(
      'tabular',
      { id: 't', numbered: null },
      part('table_caption', {}, words('What owls eat')),
      part(
        'table',
        {},
        part('table_row', {}, part('table_cell', {}, part('paragraph', {}, words('mice')))),
      ),
    ),
    part(
      'paragraph',
      { kind: 'line', numbering: 'counted', every: 5, from: 10 },
      part('linemark', { number: '12', hidden: true }),
      words('Sing, goddess'),
      part('refmark', { label: '1.1' }),
      part('crossref', { target: to, form: 'name' }),
    ),
    part(
      'rich',
      {},
      part(
        'paragraph',
        { hand: { heading: 1 } },
        words('Set by hand', { font: { name: 'Inter' } }),
      ),
    ),
    part('file', { hash: 'b'.repeat(64), name: 'letter.pdf', extension: 'pdf' }),
  ];
  const nothing = { state: null, updates: [] };

  /** Snippets with those texts in the loose one and in one of the stack, as the disk has it. */
  const withOld = () => {
    const { tree, loose, stack, parts } = snippets();
    const p = tree.project;
    p.transact(() => {
      for (const id of [loose, parts[1]])
        p.fragment(id, 'body')!.insert(0, old(id === loose ? loose : stack));
      p.putReference({ id: 'porson', key: 'porson1812', modified: '2026-12-01' } as RefRecord);
      const ours = new Y.Map<unknown>([
        ['name', 'Ours'],
        ['family', 'words'],
      ]);
      p.yPassageKinds.set('ours', ours);
    });
    api.snippetsLoad.mockResolvedValue({ state: Y.encodeStateAsUpdate(p.doc), updates: [] });
    expect(holdsOldShape(p.doc)).toBe(true);
    return { p, loose, stack, parts };
  };

  it('is brought into shape as its document is made, with every word, and with the works and the kinds that a caption alone names', async () => {
    const { p, loose, stack, parts } = withOld();
    const stood = wordsOf(p.doc);

    const read = await readSnippets();
    expect(await convert(read, conversionOf(read))).toEqual({ made: 3, there: 0, failed: [] });
    const page = made.get(loose)!;
    const letters = made.get(stack)!;
    for (const [there, id, from] of [
      [page, PROJECT, loose],
      [letters, parts[1], parts[1]],
    ] as const) {
      // What pointed to what is the document now points to its top.
      const pointed = `{to ${id === PROJECT ? loose : stack}}`;
      const was = stood.get(from)!.body.map((line) => line.replaceAll(pointed, `{to ${PROJECT}}`));
      expect(was).toContain('What owls eat');
      expect(wordsOf(there.doc).get(id)!.body).toEqual(was);
      expect(there.refs.has('porson')).toBe(true);
      expect(there.passageKind('ours')?.name).toBe('Ours');
      // Of a kind that the program had, the document says itself what it was.
      expect(kindsAt(there, id)).toContainEqual(expect.objectContaining({ id: 'line' }));
      // It opens, and there is nothing left to do as it does.
      expect(holdsOldShape(there.doc) || isEarlier(there.doc)).toBe(false);
    }
    expect(formOf(page.doc)).toBe(FORM);
    expect(formOf(made.get(conversionOf(read).things[2].id)!.doc)).toBe(FORM);
  });

  it('is the same document where two computers convert apart, and stands once when they meet', async () => {
    const { loose, stack } = withOld();
    const apart: (typeof made)[] = [];
    for (const _ of ['one computer', 'the other']) {
      made = new Map();
      const read = await readSnippets();
      await convert(read, conversionOf(read));
      apart.push(made);
    }
    for (const id of [loose, stack]) {
      const [one, other] = apart.map((documents) => documents.get(id)!.doc);
      const stood = wordsOf(one);
      expect(wordsOf(other)).toEqual(stood);
      const states = [one, other].map((doc) => Y.encodeStateAsUpdate(doc));
      Y.applyUpdate(one, states[1]);
      Y.applyUpdate(other, states[0]);
      const met = [one, other].map((doc) => doc.getMap('nodes').toJSON());
      expect(met[0]).toEqual(met[1]);
      expect(wordsOf(one)).toEqual(stood);
      expect(isEarlier(one)).toBe(false);
      const p = new Project(null);
      p.load(Y.encodeStateAsUpdate(one), []);
      expect(
        p
          .node(PROJECT)!
          .numberings.map((of) => of.numbers)
          .sort(),
      ).toEqual(['lines', 'places']);
    }
  });

  it('that cannot be brought into shape is written as it stood, and is told as one that failed', async () => {
    const { tree, loose } = snippets();
    const strange = part('of-another-program', {}, words('Words'));
    tree.transact(() => tree.fragment(loose)!.insert(0, [strange, old(loose)[0]]));
    const stood = kept(tree.fragment(loose)!);
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await convert(tree, conversionOf(tree))).toEqual({ made: 2, there: 0, failed: [loose] });
    said.mockRestore();
    expect(kept(made.get(loose)!.fragment(PROJECT, 'body')!)).toEqual(stood);
    expect(api.projects.date).toHaveBeenCalledWith(loose, '2026-03-04T05:06:07Z');
  });

  it('keeps the words that have the font of a sheet without being on one, and not the font, with which an editor would take them away', async () => {
    const { tree, loose } = snippets();
    const off = part('paragraph', {}, words('Off the sheet', { font: { name: 'Inter' }, em: {} }));
    tree.transact(() => tree.fragment(loose)!.insert(0, [off]));
    await convert(tree, conversionOf(tree));
    expect(kept(made.get(loose)!.fragment(PROJECT, 'body')!)).toMatchObject([
      ['paragraph', {}, [[{ insert: 'Off the sheet', attributes: { em: {} } }]]],
      {},
    ]);
  });

  it('goes over so from the notebook before Snippets, where the words in an image alone are what is known of it', async () => {
    const doc = new Y.Doc();
    const notes = doc.getMap<Y.Map<unknown>>('notes');
    const note = (id: string, ...parts: Part[]) => {
      const n = new Y.Map<unknown>();
      notes.set(id, n);
      const body = new Y.XmlFragment();
      n.set('name', id);
      n.set('body', body);
      body.insert(0, parts);
    };
    const [image, table, lines] = old('elsewhere');
    note('table and lines', table, lines);
    note('image', image);
    // An inline number that stands alone is no empty line at the edge of what stands beside an image.
    note(
      'several',
      part('paragraph', {}, part('refmark', { label: '7' })),
      part('paragraph', {}, words('Beside')),
      old('')[0],
    );
    api.snippetsLoad.mockResolvedValue(nothing);
    api.notebookLoad.mockResolvedValue({ state: Y.encodeStateAsUpdate(doc), updates: [] });

    const read = await readSnippets();
    expect(await convert(read, conversionOf(read))).toEqual({ made: 3, there: 0, failed: [] });
    expect(wordsOf(made.get('table and lines')!.doc).get(PROJECT)!.body).toEqual([
      'What owls eat',
      '{tabular t}',
      'mice',
      'Sing, goddess{number 1.1}{to elsewhere}',
    ]);
    expect(made.get('image')!.node(PROJECT)!.about.caption).toBe('An owl, after');
    const several = made.get('several')!;
    const first = several.tree().children.get(PROJECT)![0];
    expect(wordsOf(several.doc).get(first)!.body[0]).toBe('{number 7}');
    for (const { doc } of made.values()) expect(holdsOldShape(doc)).toBe(false);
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

  it.each(['nothing at all', 'no more than it began with'])(
    'names a document that was begun and could not be written, and makes it when it is tried again, where the disk has %s of it',
    async (has) => {
      const { tree, night } = snippets();
      tree.addText(night, 'Nightjars churr.');
      const make = api.projects.create.getMockImplementation()!;
      api.projects.create.mockImplementation(async (...given: unknown[]) => {
        const info = await make(...given);
        api.projects.list = [...api.projects.list, info];
        const document = made.get(info.id)!;
        if (info.id === night)
          vi.spyOn(document, 'transact').mockImplementationOnce(() => {
            throw new Error('no disk');
          });
        return info;
      });
      const text = () => JSON.stringify(made.get(night)!.blocksOf(PROJECT));
      const load = api.projectLoad.getMockImplementation()!;
      if (has === 'nothing at all')
        api.projectLoad.mockImplementation(async (id: string) =>
          id === night && text() === '[]' ? { state: null, updates: [] } : load(id),
        );
      const said = vi.spyOn(console, 'error').mockImplementation(() => {});
      const named: string[][] = [];
      await convertSnippets(
        (now) => {
          if (now?.kind === 'asking') now.answer(true);
          if (now?.kind !== 'failed') return;
          named.push(now.names);
          expect(api.projects.list).toHaveLength(3);
          expect(api.settings.value.snippetsConverted).toBe(0);
          expect(text()).not.toContain('Nightjars');
          now.answer(true);
        },
        async () => tree,
      );
      said.mockRestore();
      expect(named).toEqual([['Night birds']]);
      expect(text()).toContain('Nightjars churr.');
      expect(api.projects.create).toHaveBeenCalledTimes(3);
      expect(api.settings.value.snippetsConverted).toBe(CONVERTED);
    },
  );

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
