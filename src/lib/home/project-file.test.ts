import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { Reference } from '$lib/api/library';
import type { HeldType } from '$lib/project/model/changing/held-types';
import type { FileSettlement, FoundWork, ProjectInfo } from '$lib/api/projects';
import { writeBody } from '$lib/project/model/blocks';
import { CAPTIONS } from '$lib/project/model/earlier/fixtures';
import { stateOf, strangeState } from '$lib/project/model/earlier/testing';
import { EarlierForm, FORM, holdsOldShape } from '$lib/project/model/form';
import { blocksText, paragraph, readBody } from '$lib/project/model/text';
import { Project } from '$lib/project/model/project.svelte';
import { citedIds } from '$lib/project/model/rewrite-refs';
import { PROJECT, type RefRecord } from '$lib/project/model/types';

const api = vi.hoisted(() => ({
  projectFileRead: vi.fn(),
  projectReadableRead: vi.fn(),
  projectFileReferences: vi.fn(),
  projectFileSettle: vi.fn(),
  projectFileTakeIn: vi.fn(),
  projectFileWrite: vi.fn(),
  projectLoad: vi.fn(),
  projectKept: vi.fn(),
  fileWithoutDetails: vi.fn(),
  projectSaveState: vi.fn(),
  projectDescribe: vi.fn(),
  libraryKept: vi.fn(),
  projects: {
    list: [] as ProjectInfo[],
    create: vi.fn(),
    put: vi.fn(),
    remove: vi.fn(),
    closed: vi.fn(),
  },
  library: { reload: vi.fn(), load: vi.fn(), entries: [] as { id: string; key: string }[] },
}));

vi.mock('$lib/api/projects', async (original) => ({
  ...(await original<typeof import('$lib/api/projects')>()),
  projectFileRead: api.projectFileRead,
  projectReadableRead: api.projectReadableRead,
  projectFileReferences: api.projectFileReferences,
  projectFileSettle: api.projectFileSettle,
  projectFileTakeIn: api.projectFileTakeIn,
  projectFileWrite: api.projectFileWrite,
  projectLoad: api.projectLoad,
  projectKept: api.projectKept,
  projectSaveState: api.projectSaveState,
  projectDescribe: api.projectDescribe,
}));
vi.mock('$lib/api/library', async (original) => ({
  ...(await original<typeof import('$lib/api/library')>()),
  libraryKept: api.libraryKept,
}));
vi.mock('$lib/api/files', async (original) => ({
  ...(await original<typeof import('$lib/api/files')>()),
  fileWithoutDetails: api.fileWithoutDetails,
}));
vi.mock('$lib/files/store.svelte', () => ({ files: { reload: vi.fn() } }));
vi.mock('$lib/projects/projects.svelte', () => ({ projects: api.projects }));
vi.mock('$lib/references/library.svelte', () => ({ library: api.library }));

import { makeFromOrg } from './org-file';
import { fileName, freeName, given, makeFromFile, writeProjectFile } from './project-file';

const info = (id: string, name: string): ProjectInfo => ({
  id,
  name,
  description: '',
  created: '2026-01-01T00:00:00Z',
  modified: '2026-01-01T00:00:00Z',
  maps: [],
  words: 0,
  references: 0,
});

const record = (id: string, title: string): RefRecord => ({
  id,
  key: id,
  type: 'book',
  fields: { title },
  names: {},
  modified: '2026-01-01T00:00:00Z',
  authors: '',
  year: '',
  title,
  container: '',
});

const reference = (id: string, title: string): Reference => ({
  id,
  key: id,
  type: 'book',
  fields: { title },
  names: {},
  attachments: [],
  added: '2026-01-01T00:00:00Z',
  modified: '2026-01-02T00:00:00Z',
  summary: {
    id,
    key: id,
    type: 'book',
    authors: '',
    authorsSort: '',
    translators: '',
    year: '',
    yearNumber: null,
    title,
    container: '',
    publisher: '',
    attachments: 0,
    hasNote: false,
    added: '',
    modified: '',
    search: '',
  },
  files: [],
  collections: [],
});

/** A project that cites r1 and r2 and shows a picture, as one written elsewhere. */
function state(): Uint8Array {
  const p = new Project(null);
  p.begin('Wrath');
  p.transact(() =>
    writeBody(p.fragment(PROJECT, 'body')!, [
      paragraph([
        { kind: 'text', text: 'As ', marks: {} },
        { kind: 'citation', items: [{ id: 'r1' }, { id: 'r2' }], mode: 'normal' },
      ]),
      {
        kind: 'figure',
        id: 'f1',
        file: 'b'.repeat(64),
        extension: 'png',
        name: 'shield.png',
        alt: '',
        width: 50,
      },
    ]),
  );
  p.putReference(record('r1', 'One, as the file has it'));
  p.putReference(record('r2', 'Two, as the file has it'));
  p.keepStyle(HELD);
  p.holdType(PROJECT, HELD_TYPE);
  return Y.encodeStateAsUpdate(p.doc);
}

/** The document type the top holds, which goes with it into the file and out of it. */
const HELD_TYPE: HeldType = {
  type: {
    id: 'mine',
    name: 'Mine',
    group: 'own',
    description: '',
    basedOn: 'article',
    contents: [{ part: 'body' }],
    kinds: [],
    passageKinds: [],
    requirements: { words: 4000, abstractWords: null, keywords: null, anonymous: false, note: '' },
    outputs: [{ id: 'document', targets: ['pdf'] }],
  },
};

/** The reference style the project holds, which goes with it into the file and out of it. */
const HELD = {
  id: 'harvard-cite-them-right',
  title: 'Cite Them Right',
  xml: '<style>held</style>',
};

describe('names', () => {
  it('a project made of a file is given a name no project has', () => {
    expect(freeName('Wrath', ['Other'])).toBe('Wrath');
    expect(freeName(' Wrath ', ['wrath', 'Wrath (2)'])).toBe('Wrath (3)');
  });

  it('a file is named after its project, as every system allows', () => {
    expect(fileName('Wrath: on Achilles / book 1')).toBe('Wrath on Achilles book 1.glaukopis');
    expect(fileName('...')).toBe('project.glaukopis');
    expect(fileName('Aux')).toBe('Aux_.glaukopis');
  });

  it('what is chosen where nothing is said', () => {
    const library = { key: 'k', type: 'book', authors: '', year: '', title: '', container: '' };
    expect(given({ kind: 'same' })).toBeNull();
    expect(given({ kind: 'new' })).toBeNull();
    expect(given({ kind: 'differs', library })).toBe('library');
    const alike = {
      kind: 'alike' as const,
      id: 'x',
      library,
      reasons: [],
      merged: false,
      gains: [],
      same: false,
    };
    expect(given({ ...alike, certainty: 'certain' })).toBe('cite');
    expect(given({ ...alike, certainty: 'probable' })).toBe('another');
    // Where nothing differs there is nothing to ask.
    expect(given({ ...alike, certainty: 'probable', same: true })).toBeNull();
  });
});

describe('a project file', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.projects.list = [info('a', 'Wrath')];
    api.projects.closed.mockResolvedValue(undefined);
    api.projectKept.mockResolvedValue(null);
    api.fileWithoutDetails.mockImplementation(async (hash: string) => ({
      hash,
      path: `${hash}.png`,
      name: 'x.png',
    }));
  });

  /** A project with where things came from in it, and more of it kept on this computer. */
  function withWhence(): { state: Uint8Array; kept: unknown; element: string } {
    const p = new Project(null);
    p.load(state(), []);
    const element = p.addChild(PROJECT, { title: 'Harbours' })!;
    p.addSourcesTo(element, [{ sort: 'words', words: 'Bergen harbour' }]);
    p.setAbout(element, { device: 'Pixel of Ada' });
    const here = p.addChild(PROJECT, { title: 'Kept here' })!;
    // As a shared project whose choice was that it stays here: some of it kept on this computer.
    p.takeOut();
    p.addSourcesTo(here, [{ sort: 'words', words: 'Tromsø quay' }]);
    return { state: Y.encodeStateAsUpdate(p.doc), kept: p.kept, element };
  }

  const holds = (bytes: Uint8Array, word: string) => new TextDecoder().decode(bytes).includes(word);

  it('is written without where things came from, its pictures given copies that say nothing of themselves', async () => {
    const { state: written, kept } = withWhence();
    api.projectLoad.mockResolvedValue({ info: info('p', 'Wrath'), state: written, updates: [] });
    api.projectKept.mockResolvedValue(kept);
    api.libraryKept.mockResolvedValue([]);
    api.fileWithoutDetails.mockResolvedValue({
      hash: 'c'.repeat(64),
      path: 'cc/shield.png',
      name: 'shield (without metadata).png',
    });
    await writeProjectFile(info('p', 'Wrath'), '/x/Wrath.glaukopis');
    const [, writing, bytes] = api.projectFileWrite.mock.calls[0];
    expect(writing.pictures).toEqual(['c'.repeat(64)]);
    for (const word of ['Bergen harbour', 'Pixel of Ada', 'Tromsø quay', 'b'.repeat(64)])
      expect(holds(bytes, word), word).toBe(false);
    const opened = new Project(null);
    opened.load(bytes, []);
    expect(opened.whenceHere).toBe(false);
  });

  it('is written with where things came from, what was kept on this computer too, where it is asked for', async () => {
    const { state: written, kept, element } = withWhence();
    api.projectLoad.mockResolvedValue({ info: info('p', 'Wrath'), state: written, updates: [] });
    api.projectKept.mockResolvedValue(kept);
    api.libraryKept.mockResolvedValue([]);
    await writeProjectFile(info('p', 'Wrath'), '/x/Wrath.glaukopis', undefined, true);
    const [, writing, bytes] = api.projectFileWrite.mock.calls[0];
    expect(writing.pictures).toEqual(['b'.repeat(64)]);
    expect(api.fileWithoutDetails).not.toHaveBeenCalled();
    const opened = new Project(null);
    opened.load(bytes, []);
    expect(opened.whenceHere).toBe(false);
    expect(opened.sourcesOf(element)).toMatchObject([{ words: 'Bergen harbour' }]);
    expect(opened.node(element)!.about).toEqual({ device: 'Pixel of Ada' });
    expect(holds(bytes, 'Tromsø quay')).toBe(true);
  });

  it('is written with the works as the library has them, and the pictures of the figures', async () => {
    api.projectLoad.mockResolvedValue({ info: info('p', 'Wrath'), state: state(), updates: [] });
    api.libraryKept.mockResolvedValue([
      reference('r1', 'One, as the library has it'),
      reference('r2', 'Two, as the library has it'),
    ]);
    const flush = vi.fn().mockResolvedValue(undefined);
    await writeProjectFile(
      { ...info('p', 'Wrath'), description: 'On wrath' },
      '/x/Wrath.glaukopis',
      flush,
    );
    expect(flush).toHaveBeenCalled();
    expect(api.libraryKept).toHaveBeenCalledWith(['r1', 'r2']);
    const [path, writing, bytes] = api.projectFileWrite.mock.calls[0];
    expect(path).toBe('/x/Wrath.glaukopis');
    expect(writing.name).toBe('Wrath');
    expect(writing.description).toBe('On wrath');
    expect(writing.pictures).toEqual(['b'.repeat(64)]);
    const titles = Object.fromEntries(writing.records.map((r: RefRecord) => [r.id, r.title]));
    expect(titles).toEqual({ r1: 'One, as the library has it', r2: 'Two, as the library has it' });
    // The document written holds the records as they were written.
    const written = new Project(null);
    written.load(bytes, []);
    expect(written.refs.get('r1')!.title).toBe('One, as the library has it');
    expect(written.styles).toEqual([HELD]);
    expect(written.node(PROJECT)!.heldType).toEqual(HELD_TYPE);
  });

  it('is made a new project, its citations written anew where the library has its works otherwise', async () => {
    api.projectFileRead.mockResolvedValue({
      manifest: { format: 1, name: 'Wrath', description: ' On wrath ', written: '', app: '' },
      state: state(),
    });
    api.projectFileTakeIn.mockResolvedValue(1);
    const lite = { key: 'k', type: 'book', authors: '', year: '', title: 'One', container: '' };
    const found: FoundWork[] = [
      {
        id: 'r1',
        file: lite,
        finding: {
          kind: 'alike',
          id: 'lib-1',
          library: lite,
          certainty: 'certain',
          reasons: ['doi'],
          merged: false,
          gains: [],
          same: false,
        },
      },
      { id: 'r2', file: lite, finding: { kind: 'new' } },
    ];
    api.projectFileReferences.mockResolvedValue(found);
    const settlement: FileSettlement = {
      settled: [
        { from: 'r1', to: 'lib-1', reference: reference('lib-1', 'One, as the library has it') },
        { from: 'r2', to: 'r2', reference: reference('r2', 'Two') },
      ],
      added: ['r2'],
      changed: [],
      problems: [],
    };
    api.projectFileSettle.mockResolvedValue(settlement);
    api.projects.create.mockResolvedValue(info('new', 'Wrath (2)'));
    api.projectSaveState.mockResolvedValue(info('new', 'Wrath (2)'));
    api.projectDescribe.mockResolvedValue({ ...info('new', 'Wrath (2)'), description: 'On wrath' });

    const ask = vi.fn().mockImplementation(async () => {
      // Nothing is taken in while it is asked.
      expect(api.projectFileTakeIn).not.toHaveBeenCalled();
      return { r1: 'cite' };
    });
    const made = await makeFromFile('/x/Wrath.glaukopis', ask);
    expect(api.projectFileTakeIn).toHaveBeenCalledWith('/x/Wrath.glaukopis');

    expect(ask).toHaveBeenCalledWith('Wrath (2)', found);
    expect(api.projectFileReferences.mock.calls[0][0].map((r: RefRecord) => r.id)).toEqual([
      'r1',
      'r2',
    ]);
    expect(api.projectFileSettle.mock.calls[0][1]).toEqual({ r1: 'cite' });
    expect(api.projects.create).toHaveBeenCalledWith('Wrath (2)');
    const [id, bytes, summary] = api.projectSaveState.mock.calls[0];
    expect(id).toBe('new');
    expect(summary.name).toBe('Wrath (2)');
    expect(summary.cited.sort()).toEqual(['lib-1', 'r2']);
    const saved = new Project(null);
    saved.load(bytes, []);
    expect([...citedIds(saved)].sort()).toEqual(['lib-1', 'r2']);
    expect(saved.refs.get('lib-1')!.title).toBe('One, as the library has it');
    expect(saved.refs.has('r1')).toBe(false);
    expect(saved.tree().sequence).toEqual([PROJECT]);
    expect(saved.name).toBe('Wrath (2)');
    expect(saved.styles).toEqual([HELD]);
    expect(saved.node(PROJECT)!.heldType).toEqual(HELD_TYPE);
    expect(api.projectDescribe).toHaveBeenCalledWith('new', 'On wrath');
    expect(api.library.reload).toHaveBeenCalled();
    expect(made).toMatchObject({ added: 1, pictures: 1, problems: [] });
    expect(made!.info.description).toBe('On wrath');
    expect(api.projects.put).toHaveBeenCalledWith(made!.info);
  });

  /** What is read of a file that v0.3.3 wrote. */
  const ofBefore = (state: Uint8Array) => ({
    manifest: { format: 4, name: 'Captions', description: '', written: '', app: '0.3.3' },
    state,
  });
  /** The words of every element of a project, its own first. */
  const wordsIn = (p: Project) =>
    p.tree().sequence.map((id) => blocksText(readBody(p.fragment(id, 'body')!)));

  it('of an earlier version is made a project that opens, with its captions', async () => {
    api.projectFileRead.mockResolvedValue(ofBefore(stateOf(CAPTIONS)));
    api.projectFileReferences.mockResolvedValue([]);
    api.projectFileSettle.mockResolvedValue({ settled: [], added: [], changed: [], problems: [] });
    api.projects.create.mockResolvedValue(info('new', 'Captions'));
    api.projectSaveState.mockResolvedValue(info('new', 'Captions'));
    await makeFromFile('/x/Captions.glaukopis', vi.fn());
    const saved = new Project(null);
    saved.load(api.projectSaveState.mock.calls[0][1], []);
    expect(holdsOldShape(saved.doc)).toBe(false);
    expect(wordsIn(saved).join('\n')).toContain('The shield of Achilles');
  });

  it('of an earlier version that cannot be brought into shape is refused, with none of its images and works taken in and nothing made', async () => {
    api.projectFileRead.mockResolvedValue(ofBefore(strangeState().state));
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    await expect(makeFromFile('/x/Captions.glaukopis', vi.fn())).rejects.toThrow(EarlierForm);
    said.mockRestore();
    expect(api.projectFileTakeIn).not.toHaveBeenCalled();
    expect(api.projectFileReferences).not.toHaveBeenCalled();
    expect(api.projectFileSettle).not.toHaveBeenCalled();
    expect(api.projects.create).not.toHaveBeenCalled();
  });

  it('is written of a project of an earlier version as this one has it, and nothing is written into that', async () => {
    api.projectLoad.mockResolvedValue({
      info: info('p', 'Captions'),
      state: stateOf(CAPTIONS),
      updates: [],
    });
    api.libraryKept.mockResolvedValue([]);
    await writeProjectFile(info('p', 'Captions'), '/x/Captions.glaukopis', undefined, true);
    const [, writing, bytes] = api.projectFileWrite.mock.calls[0];
    // A version that does not know its form refuses the file.
    expect(writing.form).toBe(FORM);
    const written = new Project(null);
    written.load(bytes, []);
    expect(wordsIn(written).join('\n')).toContain('The shield of Achilles');
    expect(api.projectSaveState).not.toHaveBeenCalled();
  });

  it('makes nothing where what was asked is not answered, and asks nothing where nothing is to be chosen', async () => {
    api.projectFileRead.mockResolvedValue({
      manifest: { format: 1, name: 'Notes', description: '', written: '', app: '' },
      state: state(),
    });
    const lite = { key: 'k', type: 'book', authors: '', year: '', title: '', container: '' };
    api.projectFileReferences.mockResolvedValue([
      { id: 'r1', file: lite, finding: { kind: 'differs', library: lite } },
      { id: 'r2', file: lite, finding: { kind: 'same' } },
    ]);
    expect(await makeFromFile('/x/Notes.glaukopis', vi.fn().mockResolvedValue(null))).toBeNull();
    expect(api.projectFileTakeIn).not.toHaveBeenCalled();
    expect(api.projectFileSettle).not.toHaveBeenCalled();
    expect(api.projects.create).not.toHaveBeenCalled();

    api.projectFileReferences.mockResolvedValue([
      { id: 'r1', file: lite, finding: { kind: 'same' } },
      { id: 'r2', file: lite, finding: { kind: 'new' } },
    ]);
    api.projectFileSettle.mockResolvedValue({
      settled: [
        { from: 'r1', to: 'r1', reference: null },
        { from: 'r2', to: 'r2', reference: null },
      ],
      added: [],
      changed: [],
      problems: [],
    });
    api.projects.create.mockResolvedValue(info('n', 'Notes'));
    api.projectSaveState.mockRejectedValue(new Error('the disk is full'));
    api.projects.remove.mockResolvedValue(undefined);
    const ask = vi.fn();
    await expect(makeFromFile('/x/Notes.glaukopis', ask)).rejects.toThrow('the disk is full');
    expect(ask).not.toHaveBeenCalled();
    // What was made of it is not left behind.
    expect(api.projects.remove).toHaveBeenCalledWith('n');
  });
});

it('an Org file written by hand cites the references that have the keys it cites by, where nothing stands beside it', async () => {
  vi.clearAllMocks();
  const beside = { ...record('homer', 'The Iliad'), key: 'homer' };
  api.projectReadableRead.mockResolvedValue({
    org: '* Songs\nSo [cite:@Lord1960 12; @homer] and [cite:@nobody].\n',
    records: [beside],
    pictures: 0,
  });
  api.library.entries = [
    { id: 'lib-1', key: 'lord1960' },
    { id: 'lib-2', key: 'homer' },
  ];
  api.libraryKept.mockResolvedValue([reference('lib-1', 'The Singer of Tales')]);
  const ended = new Error('no further');
  api.projectFileReferences.mockRejectedValue(ended);
  await expect(makeFromOrg('/x/songs.org', vi.fn())).rejects.toBe(ended);
  expect(api.libraryKept).toHaveBeenCalledWith(['lib-1']);
  // Compared with the library as the works of any file are.
  const works = api.projectFileReferences.mock.calls[0][0] as RefRecord[];
  expect(works.map((r) => r.title).sort()).toEqual(['The Iliad', 'The Singer of Tales']);
  expect(works.map((r) => r.id)).toContain('lib-1');

  // The one that is not among them either is a loose citation, and is counted.
  api.projectFileReferences.mockResolvedValue([]);
  api.projectFileSettle.mockResolvedValue({ settled: [], added: [], changed: [], problems: [] });
  api.projects.create.mockResolvedValue(info('n', 'songs'));
  api.projectSaveState.mockResolvedValue(info('n', 'songs'));
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const made = await makeFromOrg('/x/songs.org', vi.fn());
  warn.mockRestore();
  expect(made?.loose).toBe(1);
  const saved = new Project(null);
  saved.load(api.projectSaveState.mock.calls[0][1], []);
  expect([...citedIds(saved)]).not.toContain('nobody');
});
