import { Slice } from 'prosemirror-model';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { NotebookFile } from '$lib/api/notebook';
import { bodySchema } from '$lib/editor/schema';
import { newTextLanguage } from '$lib/i18n';

const HASH = 'a'.repeat(64);
const SHOWN = 'b'.repeat(64);

const api = vi.hoisted(() => ({
  notebookTakeFiles: vi.fn(),
  notebookTakeImage: vi.fn(),
}));
vi.mock('$lib/api/notebook', () => api);
vi.mock('$lib/ui/toast.svelte', () => ({ notifyError: vi.fn(), toasts: { show: vi.fn() } }));

const { holderOfNotebook } = await import('./holder');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
// Notes of the old shape are the notebook's alone, which a phone holds until the app that collects takes its place.
const { Notebook } = await import('./model/notebook.svelte');
const { CARD_WIDTH } = await import('./model/places');
const { notifyError } = await import('$lib/ui/toast.svelte');

const view = (hash: string, name: string, more: Partial<FileView> = {}): FileView => ({
  hash,
  path: `files/${hash}`,
  name,
  kind: 'picture',
  size: 10,
  exists: true,
  folder: null,
  origin: null,
  added: '2026-11-15T10:00:00Z',
  width: 950,
  height: 600,
  alt: '',
  madeFrom: null,
  bookmarks: [],
  references: [],
  ...more,
});

const taken = (more: Partial<NotebookFile> = {}): NotebookFile => ({
  file: view(HASH, 'owl.heic', { kind: 'other' }),
  shown: view(SHOWN, 'owl.png', { madeFrom: HASH }),
  time: '2026-01-01T10:00:00Z',
  taken: '2025-06-02T14:03:22',
  place: { lat: 59.9, lon: 10.7 },
  ...more,
});

const { doc, paragraph } = bodySchema.nodes;

beforeEach(() => {
  vi.clearAllMocks();
});

describe('the notebook as the holder of its texts', () => {
  it('is one holder for a notebook, with its history and its presence', () => {
    const nb = treeKeptNowhere();
    const holder = holderOfNotebook(nb);
    expect(holderOfNotebook(nb)).toBe(holder);
    expect(holder.undoManager).toBe(nb.undoManager);
    expect(holder.awareness).toBe(nb.awareness);
    const id = nb.addSnippet();
    holder.undo();
    expect(nb.snippet(id)).toBeUndefined();
    holder.redo();
    expect(nb.snippet(id)).toBeDefined();
  });

  it('a snippet is no element and stands in no document', () => {
    const holder = holderOfNotebook(treeKeptNowhere());
    expect(holder.passageKinds).toEqual([]);
    expect(holder.passageKinds).toBe(holder.passageKinds);
    expect(holder.refs.size).toBe(0);
    expect(holder.ignored.size).toBe(0);
    expect(holder.ignoreWord).toBeUndefined();
    expect(holder.ownerOf(null as never)).toBeNull();
    expect(holder.has('x')).toBe(false);
    expect(holder.languageOf(null)).toBe(newTextLanguage());
    expect(holder.formatOf('x')).toBeUndefined();
    expect(holder.kindKeysOf(null)).toEqual({ '0': 'text' });
    expect(holder.topOf('x')).toBe('');
    expect(holder.threadsOf('x')).toEqual([]);
    expect(holder.drops).toBeUndefined();
    expect(holder.plugins!().length).toBe(1);
  });

  it('a picture chosen from a file is held, with the file as its source', async () => {
    const nb = treeKeptNowhere();
    api.notebookTakeFiles.mockResolvedValue({ files: [taken()], problems: [] });
    const figure = await holderOfNotebook(nb).pictureFromFile('/home/x/owl.heic');
    expect(figure).toEqual({ hash: SHOWN, extension: 'png', name: 'owl.png', width: 950, alt: '' });
    const source = nb.files.get(SHOWN)!.source!;
    expect(nb.sources.get(source)).toMatchObject({
      sort: 'file',
      name: 'owl.heic',
      taken: '2025-06-02T14:03:22',
      place: { lat: 59.9, lon: 10.7 },
    });
    expect(nb.files.get(HASH)!.source).toBe(source);
    expect(nb.files.get(SHOWN)!.madeFrom).toBe(HASH);
  });

  it('a file that no figure can show is said, and gives nothing', async () => {
    const nb = treeKeptNowhere();
    api.notebookTakeFiles.mockResolvedValue({ files: [taken({ shown: null })], problems: [] });
    expect(await holderOfNotebook(nb).pictureFromFile('/x.pdf')).toBeNull();
    expect(notifyError).toHaveBeenCalled();
    expect(nb.files.size).toBe(0);
  });

  it('a picture pasted is held with no source', async () => {
    const nb = treeKeptNowhere();
    api.notebookTakeImage.mockResolvedValue(taken({ time: null, taken: null, place: null }));
    const blob = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' });
    const figure = await holderOfNotebook(nb).pictureFromBlob(blob, 'pasted.png');
    expect(figure?.hash).toBe(SHOWN);
    expect(api.notebookTakeImage).toHaveBeenCalledWith('pasted.png', 'AQID');
    expect(nb.files.get(SHOWN)!.source).toBeNull();
  });

  it('words pasted from elsewhere into a note of the old shape are taken in one passage, with the page as its source', () => {
    const nb = new Notebook(null);
    const holder = holderOfNotebook(nb);
    const slice = new Slice(
      doc.create(null, [
        paragraph.create(null, bodySchema.text('Sing, goddess')),
        paragraph.create(),
        paragraph.create(null, bodySchema.text('the wrath')),
      ]).content,
      0,
      0,
    );
    const made = holder.received!(slice, {
      fromGlaukopis: false,
      page: 'https://a.org/iliad',
    }) as Slice;
    const marks = new Set<string>();
    made.content.descendants((node) => {
      if (node.isText) for (const m of node.marks) marks.add(`${m.type.name}:${m.attrs.passage}`);
    });
    expect(marks.size).toBe(1);
    const passage = [...marks][0].split(':')[1];
    expect(nb.passages.get(passage)!.text).toBe('Sing, goddess\nthe wrath');
    const source = nb.passages.get(passage)!.source!;
    expect(nb.sources.get(source)).toMatchObject({ sort: 'web', url: 'https://a.org/iliad' });
    // Another paste from the page shares its source.
    holder.received!(slice, { fromGlaukopis: false, page: 'https://a.org/iliad' });
    expect(nb.sources.size).toBe(1);
  });

  it('what comes from a text of Glaukopis, or holds no words, goes in as it is', () => {
    const nb = treeKeptNowhere();
    const holder = holderOfNotebook(nb);
    const words = new Slice(
      doc.create(null, [paragraph.create(null, bodySchema.text('mine'))]).content,
      0,
      0,
    );
    expect(holder.received!(words, { fromGlaukopis: true, page: null })).toBeNull();
    const figure = bodySchema.nodes.figure.create({ file: HASH, extension: 'png' });
    expect(
      holder.received!(new Slice(doc.create(null, [figure]).content, 0, 0), {
        fromGlaukopis: false,
        page: null,
      }),
    ).toBeNull();
    expect(nb.passages.size).toBe(0);
  });

  it('words that carry a passage already keep theirs', () => {
    const nb = new Notebook(null);
    const holder = holderOfNotebook(nb);
    const old = bodySchema.marks.taken.create({ passage: 'OLD' });
    const slice = new Slice(
      doc.create(null, [
        paragraph.create(null, [bodySchema.text('kept ', [old]), bodySchema.text('new')]),
      ]).content,
      0,
      0,
    );
    const made = holder.received!(slice, { fromGlaukopis: false, page: null }) as Slice;
    const passages: string[] = [];
    made.content.descendants((node) => {
      if (node.isText)
        passages.push(node.marks.find((m) => m.type.name === 'taken')!.attrs.passage);
    });
    expect(passages[0]).toBe('OLD');
    expect(passages[1]).not.toBe('OLD');
    expect(nb.passages.get(passages[1])!.source).toBeNull();
  });

  it('words pasted from elsewhere into a text snippet carry no mark, and the page is a source of the snippet', () => {
    const nb = treeKeptNowhere();
    const holder = holderOfNotebook(nb);
    const id = nb.addTextSnippet({ name: 'Iliad' });
    const slice = new Slice(
      doc.create(null, [paragraph.create(null, bodySchema.text('Sing, goddess'))]).content,
      0,
      0,
    );
    const came = { fromGlaukopis: false, page: 'https://a.org/iliad' };
    expect(holder.received!(slice, came, nb.fragment(id)!)).toBeNull();
    expect(nb.passages.size).toBe(0);
    const source = nb.snippet(id)!.sources[0]!;
    expect(nb.sources.get(source)).toMatchObject({ sort: 'web', url: 'https://a.org/iliad' });
    // Again from the page: the same source, once.
    holder.received!(slice, came, nb.fragment(id)!);
    expect(nb.snippet(id)!.sources).toEqual([source]);
  });

  it('a picture among what is pasted into a text snippet is an image snippet beside it, and a file is left out', () => {
    const nb = treeKeptNowhere();
    const holder = holderOfNotebook(nb);
    const id = nb.addTextSnippet({ name: 'Owls', at: { x: 10, y: 20 } });
    const figure = bodySchema.nodes.figure.create({
      file: HASH,
      extension: 'png',
      name: 'owl.png',
    });
    const file = bodySchema.nodes.file.create({ hash: SHOWN, name: 'a.pdf', extension: 'pdf' });
    const slice = new Slice(
      doc.create(null, [paragraph.create(null, bodySchema.text('An owl')), figure, file]).content,
      0,
      0,
    );
    const made = holder.received!(slice, { fromGlaukopis: true, page: null }, nb.fragment(id)!);
    expect((made as Slice).content.childCount).toBe(1);
    const image = nb.list.find((s) => s.kind === 'image')!;
    expect(image).toMatchObject({
      image: { hash: HASH, extension: 'png', name: 'owl.png' },
      at: { x: 10 + CARD_WIDTH + 24, y: 20 },
      about: { way: 'pasted' },
    });
  });

  it('a picture put into a text snippet lies after it in its stack, with the source of its file, in one step of undo', async () => {
    const nb = treeKeptNowhere();
    const holder = holderOfNotebook(nb);
    const id = nb.addTextSnippet({ name: 'Owls' });
    const next = nb.addTextSnippet({ name: 'Next' });
    const stack = nb.stack([id, next])!;
    api.notebookTakeFiles.mockResolvedValue({ files: [taken()], problems: [] });
    const figure = (await holder.pictureFromFile('/home/me/owl.heic'))!;
    holder.pictureElsewhere!(figure, nb.fragment(id)!, 'dropped');
    const image = nb.list.find((s) => s.kind === 'image')!;
    expect(nb.stacks.get(stack)!.snippets).toEqual([id, image.id, next]);
    expect(image.sources).toEqual([nb.files.get(SHOWN)!.source]);
    expect(image.about).toEqual({ way: 'file' });
    nb.undo();
    expect(nb.list.some((s) => s.kind === 'image')).toBe(false);
    expect(nb.stacks.get(stack)!.snippets).toEqual([id, next]);
  });
});
