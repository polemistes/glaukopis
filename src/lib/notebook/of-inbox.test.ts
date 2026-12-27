import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { InboxItem } from '$lib/api/notebook';
import type { ProjectInfo } from '$lib/api/projects';
import { closedHere, openHere } from '$lib/projects/elsewhere';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';

const api = vi.hoisted(() => ({
  /** What the core was told that documents were made of. */
  gone: [] as string[],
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
  settings: {
    value: { inboxPrefix: '', cutsInto: [] as unknown[] } as Record<string, unknown>,
    set: (key: string, value: unknown) => void (api.settings.value[key] = value),
  },
}));
vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<typeof import('$lib/api/notebook')>()),
  notebookInboxMade: async (ids: string[]) => void api.gone.push(...ids),
  notebookDevice: async () => 'Desk',
}));
vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: vi.fn(),
}));
vi.mock('$lib/projects/changes/inbox', () => ({ receiving: () => 'receives' }));
vi.mock('$lib/state/settings.svelte', () => ({ settings: api.settings, authorOf: () => null }));
vi.mock('./to-library', () => ({ filesIntoLibrary: async () => true }));

const { documentsOfInbox } = await import('./of-inbox');

/** The documents made, as the core would make them: open, so that they are written in as they stand. */
let made: Map<string, Project>;

beforeEach(() => {
  made = new Map();
  api.gone = [];
  api.projects.list = [];
  api.settings.value.cutsInto = [];
  api.projects.create.mockReset().mockImplementation(async (name: string) => {
    const id = `new${made.size + 1}`;
    const p = new Project(null);
    p.begin(name);
    made.set(id, p);
    closedHere(id);
    openHere(id, p);
    const info = { id, name } as ProjectInfo;
    api.projects.list = [info, ...api.projects.list];
    return info;
  });
});

let count = 0;
/** A cut of an area of a page, each with an image of its own. */
function cut(series: string, over: Partial<InboxItem> = {}): InboxItem {
  const hash = String(++count).padStart(64, '0');
  const name = `cut ${count}.png`;
  const file = { hash, name, path: `files/${hash}/${name}`, width: 100, alt: '' } as FileView;
  return {
    id: `cut${count}`,
    kind: 'region',
    url: 'https://example.org/book',
    title: 'A book of owls',
    when: `2026-12-27T12:00:${String(count).padStart(2, '0')}.000Z`,
    text: '',
    html: '',
    alt: '',
    image: { file, shown: file, time: null, taken: null, place: null },
    doc: null,
    files: [],
    device: '',
    app: '',
    series,
    ...over,
  };
}

const take = (...items: InboxItem[]) => documentsOfInbox(items, async (files) => files.length);

/** The name of a document, and the image and the pages of origin of each element under it. */
function read(id: string) {
  const p = made.get(id)!;
  const of = (element: string) => ({
    images: p.blocksOf(element).flatMap((b) => (b.kind === 'figure' ? [Number(b.file)] : [])),
    pages: p.sourcesOf(element).map((s) => ('url' in s ? s.url : null)),
  });
  return {
    name: p.name,
    top: of(PROJECT).images,
    under: (p.tree().children.get(PROJECT) ?? []).map(of),
  };
}

it('what is made of a thing says on which computer it was collected, also what is added to a document', async () => {
  await take(cut('a'), cut('b'));
  await take(cut('b'));
  const devices = ['new1', 'new2'].map((id) => {
    const p = made.get(id)!;
    return [PROJECT, ...(p.tree().children.get(PROJECT) ?? [])].flatMap((element) => {
      const about = p.node(element)?.about;
      return about ? [about.device] : [];
    });
  });
  expect(devices).toEqual([['Desk'], ['Desk', 'Desk', 'Desk']]);
});

describe('the cuts of one marked area', () => {
  it('are one document, named by the page, also where each is taken in by itself', async () => {
    const [one, two, three, other] = [cut('a'), cut('a'), cut('a'), cut('b')];
    const [n] = [Number(one.image!.file.hash)];
    const page = ['https://example.org/book'];
    expect((await take(one)).made).toEqual(['new1']);
    expect(read('new1').top).toEqual([n]);
    expect((await take(two)).made).toEqual(['new1']);
    expect((await take(three, other)).made).toEqual(['new1', 'new2']);
    expect(read('new1')).toEqual({
      name: 'A book of owls',
      top: [],
      under: [n, n + 1, n + 2].map((image) => ({ images: [image], pages: page })),
    });
    expect(api.gone).toEqual([one, two, three, other].map((item) => item.id));
  });

  it('keep the name the writer has given, and begin anew where the document was deleted', async () => {
    await take(cut('a'));
    made.get('new1')!.setName('Owls');
    await take(cut('a'));
    expect(read('new1')).toMatchObject({ name: 'Owls', under: [{}, {}] });
    api.projects.list = [];
    expect((await take(cut('a'))).made).toEqual(['new2']);
  });

  it('of the screen are named by the window in front', async () => {
    const screen = { kind: 'screen' as const, title: '', url: '' };
    const windows = [{ program: 'reader', title: 'Plates' }];
    await take(cut('s', { ...screen, windows }));
    await take(cut('s', { ...screen, windows }));
    expect(read('new1')).toMatchObject({ name: 'Plates', under: [{}, {}] });
  });

  it('lie in the inbox until the document they are added to is on the disk', async () => {
    await take(cut('a'));
    let written!: () => void;
    const flush = vi
      .spyOn(made.get('new1')!, 'flush')
      .mockImplementationOnce(() => new Promise<void>((done) => (written = done)));
    const next = cut('a');
    const taking = take(next);
    await vi.waitFor(() => expect(flush).toHaveBeenCalled());
    expect(api.gone).not.toContain(next.id);
    written();
    await taking;
    expect(api.gone).toContain(next.id);
  });

  it('that cannot be added stay, and are a document of their own the next time', async () => {
    await take(cut('a'));
    const broken = vi.spyOn(made.get('new1')!, 'transact').mockImplementation(() => {
      throw new Error('no disk');
    });
    const next = cut('a');
    const got = await take(next);
    expect(got.made).toEqual([]);
    expect(got.failed).toHaveLength(1);
    expect(api.gone).not.toContain(next.id);
    broken.mockRestore();
    expect((await take(next)).made).toEqual(['new2']);
  });
});
