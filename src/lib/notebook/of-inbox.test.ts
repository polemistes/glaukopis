import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { InboxItem } from '$lib/api/notebook';
import type { ProjectInfo } from '$lib/api/projects';
import { closedHere, openHere } from '$lib/projects/elsewhere';
import { holdsOldShape } from '$lib/project/model/form';
import { Project } from '$lib/project/model/project.svelte';
import { blocksText } from '$lib/project/model/text';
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
const { numbersOfTexts } = await import('$lib/numberings/counted.svelte');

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

describe('a note that an earlier version left in the inbox', () => {
  const [OWL, LETTER] = ['a'.repeat(64), 'b'.repeat(64)];
  const view = (hash: string, name: string) =>
    ({ hash, name, path: `files/${hash}/${name}`, width: 100, alt: '' }) as FileView;
  const about = { time: null, taken: null, place: null };
  const owl = { file: view(OWL, 'owl.png'), shown: view(OWL, 'owl.png'), ...about };
  const letter = { file: view(LETTER, 'letter.pdf'), shown: null, ...about };

  const words = (text: string, ...marks: object[]) => ({ type: 'text', text, marks });
  const line = (kind: string, ...content: object[]) => ({
    type: 'paragraph',
    attrs: { kind, indent: 0, numbering: null, every: null, hand: null },
    content,
  });
  const image = (...content: object[]) => ({
    type: 'figure',
    attrs: { file: OWL, extension: 'png', name: 'owl.png', numbered: null },
    content,
  });
  const note = (content: object[], over: Partial<InboxItem> = {}) =>
    cut('', {
      kind: 'note',
      url: '',
      title: 'Owls',
      text: 'The words by themselves',
      image: null,
      doc: { type: 'doc', content },
      files: [owl, letter],
      ...over,
    });
  /** The words of a document, those of its top first, with what else stands in its texts. */
  const wordsOf = (p: Project) => p.tree().sequence.map((id) => blocksText(p.blocksOf(id)));
  const put = vi.fn(async (files: { hash: string }[]) => files.length);

  beforeEach(() => void put.mockClear());

  it('with a sheet of rich text is a document of all that stood on it, as ordinary text', async () => {
    const sheet = {
      type: 'rich',
      content: [
        line('item', words('A point', { type: 'font', attrs: { family: 'Gentium' } })),
        line('text', words('in '), words('bold', { type: 'strong' })),
        { type: 'file', attrs: { hash: LETTER, name: 'letter.pdf', extension: 'pdf' } },
        image(words('The owl')),
        line('text', words('under the image')),
      ],
    };
    const one = note([line('text', words('Before')), sheet, line('text', words('After'))]);
    const { made: ids, failed } = await documentsOfInbox([one], put);
    expect(failed).toEqual([]);
    const p = made.get(ids[0])!;
    expect(wordsOf(p)).toEqual(['', 'Before\nA point\nin bold', '', 'under the image\nAfter']);
    const [, before, shown] = p.tree().sequence;
    const marks = p.blocksOf(before).flatMap((b) => ('content' in b ? b.content : []));
    expect(marks).toMatchObject([{}, { marks: {} }, {}, { text: 'bold', marks: { strong: {} } }]);
    expect(p.blocksOf(shown)).toMatchObject([{ kind: 'figure', file: OWL }]);
    expect(p.node(shown)!.about).toMatchObject({ caption: 'The owl' });
    expect(put).toHaveBeenCalledWith([expect.objectContaining({ hash: LETTER })]);
    expect(api.gone).toEqual([one.id]);
  });

  it('with captions, numbers and lines that are numbered has them all as this version writes them', async () => {
    const cell = {
      type: 'table_cell',
      attrs: { colspan: 1, rowspan: 1, colwidth: null, align: '' },
      content: [line('text', words('Drachma'))],
    };
    const table = {
      type: 'tabular',
      attrs: { id: 't1', numbered: null },
      content: [
        { type: 'table_caption', content: [words('Coins with an owl')] },
        { type: 'table', content: [{ type: 'table_row', content: [cell] }] },
      ],
    };
    const cited = { type: 'citation', attrs: { items: [{ id: 'homer' }], mode: 'normal' } };
    const verse = (text: string) => ({
      ...line('line', words(text)),
      attrs: { kind: 'line', indent: 0, numbering: 'counted', every: 1, from: '1' },
    });
    const one = note([
      line('text', { type: 'refmark', attrs: { label: '3:16' } }, words('In the wood')),
      { type: 'row', content: [image(words('The owl, after '), cited), table] },
      { type: 'equation', attrs: { id: 'e1', tex: 'a = b', numbered: true, align: '' } },
      verse('The owl of night'),
      verse('begins to fly'),
      image(words('An image by itself')),
    ]);
    const { made: ids, failed } = await documentsOfInbox([one], put);
    expect(failed).toEqual([]);
    const p = made.get(ids[0])!;
    expect(holdsOldShape(p.doc)).toBe(false);
    const all = wordsOf(p).join('\n');
    for (const there of ['In the wood', 'The owl, after', 'Coins with an owl', 'Drachma'])
      expect(all).toContain(there);
    const blocks = p.tree().sequence.flatMap((id) => p.blocksOf(id));
    const inline = blocks.flatMap((b) => ('content' in b ? b.content : []));
    expect(inline).toContainEqual(expect.objectContaining({ kind: 'citation' }));
    expect(inline).toContainEqual(expect.objectContaining({ kind: 'field', says: 'count' }));
    // Their numbers stand beside them, by numberings that came with them.
    const { texts } = numbersOfTexts(p, PROJECT);
    const labels = [...texts.values()].flatMap(({ numbers }) => numbers.map((n) => n.printed));
    expect(labels).toEqual(['3:16', '1', '2']);
    expect(p.files.has(OWL)).toBe(true);
  });

  it('that cannot be read whole lies where it lay, and that is told', async () => {
    const strange = { type: 'of-another-program', content: [words('Words of its own')] };
    const [one, two] = [note([line('text', words('Before')), strange]), note([])];
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    const got = await documentsOfInbox([one, two], put);
    said.mockRestore();
    expect(got.failed).toHaveLength(1);
    expect(got.items).toEqual([two]);
    expect(api.gone).toEqual([two.id]);
  });

  it('whose image cannot be shown has the file of it put in Files', async () => {
    const broken = { ...owl, shown: null };
    const one = note([line('text', words('Before')), image()], { files: [broken] });
    await documentsOfInbox([one], put);
    expect(put).toHaveBeenCalledWith([expect.objectContaining({ hash: OWL })]);
    expect(api.gone).toEqual([one.id]);
  });
});
