import { Node } from 'prosemirror-model';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { NotebookFile } from '$lib/api/notebook';
import { bodySchema } from '$lib/editor/schema';

const api = vi.hoisted(() => ({ notebookToLibrary: vi.fn() }));
const files = vi.hoisted(() => ({ filesFolderCreate: vi.fn(), filesMove: vi.fn() }));
const store = vi.hoisted(() => ({ files: { reload: vi.fn(async () => {}) } }));
const toast = vi.hoisted(() => ({ toasts: { show: vi.fn() }, notifyError: vi.fn() }));
vi.mock('$lib/api/notebook', () => api);
vi.mock('$lib/api/files', () => files);
vi.mock('$lib/files/store.svelte', () => store);
vi.mock('$lib/ui/toast.svelte', () => toast);

const { aboutOfFile, madeOfFile, partsOfDoc, putInFiles } = await import('./collecting');

const view = (hash: string, name: string): FileView => ({
  hash,
  path: `files/${hash}`,
  name,
  kind: 'other',
  size: 10,
  exists: true,
  folder: null,
  origin: null,
  added: '2026-11-15T10:00:00Z',
  width: null,
  height: null,
  alt: '',
  madeFrom: null,
  bookmarks: [],
  references: [],
});

const taken = (over: Partial<NotebookFile> = {}): NotebookFile => ({
  file: view('a'.repeat(64), 'IMG.jpg'),
  shown: null,
  time: null,
  taken: null,
  place: null,
  ...over,
});

const paragraph = (text: string) => ({ type: 'paragraph', content: [{ type: 'text', text }] });
const figure = (file: string, caption = '') => ({
  type: 'figure',
  attrs: { file, extension: 'png', name: `${file[0]}.png`, alt: 'said' },
  ...(caption ? { content: [{ type: 'text', text: caption }] } : {}),
});
const doc = (content: unknown[]) => Node.fromJSON(bodySchema, { type: 'doc', content });

beforeEach(() => {
  vi.clearAllMocks();
});

describe('a document parted into snippets of one kind', () => {
  it('is its runs of text between pictures, its pictures and its files, in their order', () => {
    const A = 'a'.repeat(64);
    const B = 'b'.repeat(64);
    const parts = partsOfDoc(
      doc([
        paragraph('One'),
        paragraph('Two'),
        figure(A, 'An owl'),
        paragraph('Three'),
        { type: 'row', content: [figure(B)] },
        { type: 'file', attrs: { hash: 'c'.repeat(64), name: 'letter.pdf', extension: 'pdf' } },
      ]),
    );
    expect(parts.map((p) => p.kind)).toEqual(['text', 'picture', 'text', 'picture', 'file']);
    expect(parts[0].kind === 'text' && parts[0].doc.textContent).toBe('OneTwo');
    expect(parts[1]).toEqual({
      kind: 'picture',
      hash: A,
      extension: 'png',
      name: 'a.png',
      alt: 'said',
      caption: 'An owl',
    });
    expect(parts[4]).toEqual({ kind: 'file', hash: 'c'.repeat(64), name: 'letter.pdf' });
  });

  it('parts a box of rich text around a picture, each part of its text still a box', () => {
    const A = 'a'.repeat(64);
    const parts = partsOfDoc(
      doc([{ type: 'rich', content: [paragraph('Before'), figure(A), paragraph('After')] }]),
    );
    expect(parts.map((p) => p.kind)).toEqual(['text', 'picture', 'text']);
    for (const part of [parts[0], parts[2]]) {
      if (part.kind !== 'text') throw new Error('a text');
      expect(part.doc.firstChild!.type.name).toBe('rich');
      part.doc.check();
    }
  });

  it('leaves out text that holds no words', () => {
    const A = 'a'.repeat(64);
    expect(partsOfDoc(doc([{ type: 'paragraph' }, figure(A), { type: 'paragraph' }]))).toEqual([
      expect.objectContaining({ kind: 'picture', hash: A }),
    ]);
  });
});

describe('what is known of an image taken in as a file', () => {
  it('is what the core read of it, each part where it says', () => {
    expect(aboutOfFile(taken())).toEqual({});
    expect(
      aboutOfFile(
        taken({ camera: { make: 'Canon' }, pixels: { width: 10, height: 20 }, turned: 1 }),
      ),
    ).toEqual({ camera: { make: 'Canon' }, pixels: { width: 10, height: 20 }, turned: 1 });
  });

  it('is timed by when the photograph was taken, where it says a time that can be read', () => {
    expect(madeOfFile(taken({ taken: '2025-06-02T14:03:22' }), 'x')).toBe(
      new Date('2025-06-02T14:03:22').toISOString(),
    );
    expect(madeOfFile(taken({ taken: 'never' }), 'fallback')).toBe('fallback');
    expect(madeOfFile(taken(), 'fallback')).toBe('fallback');
  });
});

describe('files put in Files', () => {
  it('are put there one by one with where they came from, in a folder where one is named, and said with Show', async () => {
    api.notebookToLibrary.mockImplementation(async (hash: string) => view(hash, 'x'));
    files.filesFolderCreate.mockResolvedValue({ id: 'F1', name: 'Joplin', order: 'a' });
    const moved = await putInFiles(
      [
        { hash: 'a'.repeat(64), name: 'a.pdf', origin: 'a.pdf' },
        { hash: 'b'.repeat(64), name: 'b.zip', origin: null },
      ],
      'Joplin',
    );
    expect(moved.length).toBe(2);
    expect(api.notebookToLibrary).toHaveBeenCalledWith('a'.repeat(64), 'a.pdf');
    expect(api.notebookToLibrary).toHaveBeenCalledWith('b'.repeat(64), null);
    expect(files.filesFolderCreate).toHaveBeenCalledWith('Joplin', null);
    expect(files.filesMove).toHaveBeenCalledWith(['a'.repeat(64), 'b'.repeat(64)], 'F1');
    expect(store.files.reload).toHaveBeenCalled();
    const said = toast.toasts.show.mock.calls[0][0];
    expect(said.message).toBe('2 files put in Files');
    expect(said.action.label).toBe('Show');
  });

  it('what could not be put there is said, and nothing is said of the rest where none was', async () => {
    api.notebookToLibrary.mockRejectedValue(new Error('no store'));
    expect(await putInFiles([{ hash: 'a'.repeat(64), name: 'a.pdf', origin: null }])).toEqual([]);
    expect(toast.notifyError).toHaveBeenCalledTimes(1);
    expect(toast.toasts.show).not.toHaveBeenCalled();
    expect(files.filesFolderCreate).not.toHaveBeenCalled();
    expect(await putInFiles([])).toEqual([]);
  });

  it('one file is said as put in Files', async () => {
    api.notebookToLibrary.mockImplementation(async (hash: string) => view(hash, 'x'));
    await putInFiles([{ hash: 'a'.repeat(64), name: 'a.pdf', origin: null }]);
    expect(toast.toasts.show.mock.calls[0][0].message).toBe('Put in Files');
    expect(files.filesFolderCreate).not.toHaveBeenCalled();
  });
});
