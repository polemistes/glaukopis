import { yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import type { SnippetTree } from './tree/snippets.svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { NotebookFile } from '$lib/api/notebook';
import { bodySchema } from '$lib/project/model/schema';

const PHOTO = 'a'.repeat(64);
const UPRIGHT = 'b'.repeat(64);
const PDF = 'c'.repeat(64);
const PASTED = 'd'.repeat(64);

const NOTES = 'e'.repeat(64);

const api = vi.hoisted(() => ({
  notebookTakeFiles: vi.fn(),
  notebookTakeImage: vi.fn(),
  notebookToLibrary: vi.fn(),
}));
const files = vi.hoisted(() => ({
  filePath: vi.fn(),
  filesFolderCreate: vi.fn(),
  filesMove: vi.fn(),
}));
const system = vi.hoisted(() => ({ fileText: vi.fn() }));
vi.mock('$lib/api/notebook', () => api);
vi.mock('$lib/api/files', () => files);
vi.mock('$lib/api/system', async (original) => ({
  ...(await original<typeof import('$lib/api/system')>()),
  ...system,
}));
vi.mock('$lib/files/store.svelte', () => ({ files: { reload: vi.fn(async () => {}) } }));
vi.mock('$lib/ui/toast.svelte', () => ({ notifyError: vi.fn(), toasts: { show: vi.fn() } }));

const { takeFiles, takePasted, htmlText } = await import('./taking');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { nameFor } = await import('$lib/project/model/names');
const { notifyError, toasts } = await import('$lib/ui/toast.svelte');
const { formatRoute } = await import('$lib/state/router.svelte');
const { t } = await import('$lib/i18n');

const view = (hash: string, name: string, kind: FileView['kind'] = 'picture'): FileView => ({
  hash,
  path: `files/${hash}/${name}`,
  name,
  kind,
  size: 10,
  exists: true,
  folder: null,
  origin: null,
  added: '2026-11-15T10:00:00Z',
  width: kind === 'picture' ? 1900 : null,
  height: null,
  alt: '',
  madeFrom: null,
  bookmarks: [],
  references: [],
});

const photo: NotebookFile = {
  file: view(PHOTO, 'photo.jpg'),
  shown: view(UPRIGHT, 'photo.jpg'),
  time: '2026-01-01T10:00:00Z',
  taken: '2025-06-02T14:03:22',
  place: { lat: 59.9, lon: 10.7 },
  camera: { model: 'Pixel 9' },
  pixels: { width: 4000, height: 3000 },
  turned: 6,
};
const notes: NotebookFile = {
  file: view(NOTES, 'notes.txt', 'other'),
  shown: null,
  time: '2026-03-01T10:00:00Z',
  taken: null,
  place: null,
};
const letter: NotebookFile = {
  file: view(PDF, 'letter.pdf', 'pdf'),
  shown: null,
  time: '2026-02-01T10:00:00Z',
  taken: null,
  place: null,
};

/** A paste, as the window gives one again after reading the clipboard. */
function paste(parts: Record<string, string>, files: File[] = []): DataTransfer {
  const list = Object.assign([...files], { item: (i: number) => files[i] }) as unknown as FileList;
  return {
    files: list,
    types: Object.keys(parts),
    getData: (type: string) => parts[type] ?? '',
  } as unknown as DataTransfer;
}

const checked = (nb: InstanceType<typeof SnippetTree>, id: string) => {
  const node = yXmlFragmentToProseMirrorRootNode(nb.fragment(id)!, bodySchema);
  node.check();
  return node;
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('files taken in as snippets', () => {
  it('an image is an image snippet and a text file a text snippet, each with itself as its source; any other goes to Files; all in one step of undo', async () => {
    const nb = treeKeptNowhere();
    api.notebookTakeFiles.mockResolvedValue({
      files: [photo, letter, notes],
      problems: ['x.bin: unreadable'],
    });
    api.notebookToLibrary.mockResolvedValue({ ...letter.file, origin: 'letter.pdf' });
    files.filePath.mockResolvedValue('/store/notes');
    system.fileText.mockResolvedValue('First line\n\n Second \n');
    const ids = await takeFiles(nb, ['/p/photo.jpg', '/p/letter.pdf', '/p/notes.txt', '/p/x.bin']);
    expect(ids.length).toBe(2);
    expect(api.notebookTakeFiles).toHaveBeenCalledWith([
      '/p/photo.jpg',
      '/p/letter.pdf',
      '/p/notes.txt',
      '/p/x.bin',
    ]);
    const [image, text] = ids.map((id) => nb.snippet(id)!);
    expect(image.kind).toBe('image');
    expect(image.image).toMatchObject({ hash: UPRIGHT, name: 'photo.jpg', extension: 'jpg' });
    // Named as the file, and timed by when the photograph was taken, with what the core read of it.
    expect(image.made).toBe(new Date('2025-06-02T14:03:22').toISOString());
    expect(image.name).toBe('photo');
    expect(image.about).toEqual({
      way: 'file',
      camera: { model: 'Pixel 9' },
      pixels: { width: 4000, height: 3000 },
      turned: 6,
    });
    // The photograph and what is shown of it are both held, with one source, which says when and where.
    const source = nb.files.get(UPRIGHT)!.source!;
    expect(nb.files.get(PHOTO)!.source).toBe(source);
    expect(nb.sources.get(source)).toMatchObject({
      sort: 'file',
      name: 'photo.jpg',
      taken: '2025-06-02T14:03:22',
      place: { lat: 59.9, lon: 10.7 },
    });
    expect(image.sources).toEqual([source]);
    // The text file's words, as they first read.
    expect(text.kind).toBe('text');
    expect(text.name).toBe('notes');
    expect(text.first).toBe('First line\nSecond');
    expect(checked(nb, text.id).content.content.map((p) => p.textContent)).toEqual([
      'First line',
      'Second',
    ]);
    expect(text.about).toEqual({ way: 'file' });
    expect(nb.sources.get(text.sources[0]!)).toMatchObject({ sort: 'file', name: 'notes.txt' });
    expect(files.filePath).toHaveBeenCalledWith(NOTES);
    // The letter is no snippet, held by none: it is put in Files, and said with Show.
    expect(nb.files.get(PDF)).toBeUndefined();
    expect(nb.files.get(NOTES)).toBeUndefined();
    await vi.waitFor(() => expect(api.notebookToLibrary).toHaveBeenCalledWith(PDF, 'letter.pdf'));
    await vi.waitFor(() => expect(toasts.show).toHaveBeenCalled());
    const said = vi.mocked(toasts.show).mock.calls[0][0];
    expect(said.message).toBe(t('notebook-ways-in-put', { count: 1 }));
    said.action!.run();
    expect(location.hash).toBe(formatRoute({ view: 'files', file: PDF }));
    expect(notifyError).toHaveBeenCalledWith(expect.any(String), 'x.bin: unreadable');
    expect([...nb.files.keys()].sort()).toEqual([PHOTO, UPRIGHT].sort());
    // Made together, they stand in the list in the order they were given, over what was there before.
    const before = nb.addSnippet({ made: '2020-01-01T00:00:00.000Z' });
    expect(nb.list.map((n) => n.id)).toEqual([text.id, image.id, before]);
    nb.undo();
    // One step of undo takes them all back.
    nb.undo();
    expect(nb.list).toEqual([]);
  });

  it('several images are several snippets, no stack', async () => {
    const nb = treeKeptNowhere();
    const second: NotebookFile = {
      ...photo,
      file: view(PASTED, 'b.jpg'),
      shown: view(PASTED, 'b.jpg'),
    };
    api.notebookTakeFiles.mockResolvedValue({ files: [photo, second], problems: [] });
    const ids = await takeFiles(nb, ['/p/a.jpg', '/p/b.jpg']);
    expect(ids.length).toBe(2);
    expect(nb.stacks.size).toBe(0);
    expect(ids.every((id) => nb.snippet(id)!.in === null)).toBe(true);
  });

  it('a text file that cannot be read, or holds no words, goes to Files', async () => {
    const nb = treeKeptNowhere();
    api.notebookTakeFiles.mockResolvedValue({ files: [notes], problems: [] });
    api.notebookToLibrary.mockResolvedValue(notes.file);
    files.filePath.mockResolvedValue('/store/notes');
    system.fileText.mockResolvedValue('  \n ');
    expect(await takeFiles(nb, ['/p/notes.txt'])).toEqual([]);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    system.fileText.mockRejectedValue(new Error('gone'));
    expect(await takeFiles(nb, ['/p/notes.txt'])).toEqual([]);
    warn.mockRestore();
    await vi.waitFor(() => expect(api.notebookToLibrary).toHaveBeenCalledTimes(2));
    expect(nb.list).toEqual([]);
  });

  it('files are taken into the box given, else the first', async () => {
    const nb = treeKeptNowhere();
    const box = nb.addBox('Photographs');
    api.notebookTakeFiles.mockResolvedValue({ files: [photo], problems: [] });
    const [inBox] = await takeFiles(nb, ['/p/photo.jpg'], box);
    const [inFirst] = await takeFiles(nb, ['/p/photo.jpg']);
    expect(nb.snippet(inBox)!.box).toBe(box);
    expect(nb.snippet(inFirst)!.box).toBe('first');
  });

  it('what is taken in is not looked at, as a paste is not', async () => {
    const nb = treeKeptNowhere();
    api.notebookTakeFiles.mockResolvedValue({ files: [photo], problems: [] });
    const [taken] = await takeFiles(nb, ['/p/photo.jpg']);
    const pasted = await takePasted(nb, paste({ 'text/plain': 'Words found' }));
    expect(nb.snippet(taken)!.seen).toBe(false);
    expect(nb.snippet(pasted!)!.seen).toBe(false);
    expect(nb.snippet(nb.addSnippet())!.seen).toBe(true);
  });

  it('a failure of the store is said, and makes nothing', async () => {
    const nb = treeKeptNowhere();
    api.notebookTakeFiles.mockRejectedValue(new Error('no store'));
    expect(await takeFiles(nb, ['/a'])).toEqual([]);
    expect(notifyError).toHaveBeenCalled();
    expect(nb.list).toEqual([]);
  });
});

describe('a paste outside any text', () => {
  it('words are a text snippet with the page the paste says as its source, which keeps how they first read', async () => {
    const nb = treeKeptNowhere();
    const id = await takePasted(
      nb,
      paste({
        'text/plain': 'Sing, goddess,\n\nthe wrath',
        'application/x-glaukopis-page': 'https://a.org/iliad',
      }),
    );
    const snippet = nb.snippet(id!)!;
    expect(snippet.kind).toBe('text');
    expect(snippet.first).toBe('Sing, goddess,\nthe wrath');
    expect(snippet.about).toEqual({ way: 'pasted' });
    expect(nb.sources.get(snippet.sources[0]!)).toMatchObject({
      sort: 'web',
      url: 'https://a.org/iliad',
    });
    const doc = checked(nb, id!);
    doc.descendants((n) => {
      expect(n.marks.some((m) => m.type.name === 'taken')).toBe(false);
    });
  });

  it('where there is only HTML, its words are taken; with no page, it has no source', async () => {
    const nb = treeKeptNowhere();
    const id = await takePasted(nb, paste({ 'text/html': '<p>One <b>two</b></p><p>three</p>' }));
    expect(nb.snippet(id!)!.begins).toBe('One two three');
    expect(nb.snippet(id!)!.sources).toEqual([]);
  });

  it('pictures are image snippets, one each: one copied as a file from its path, one as a picture from what it holds, which has no source', async () => {
    const nb = treeKeptNowhere();
    api.notebookTakeFiles.mockResolvedValue({ files: [photo], problems: [] });
    api.notebookTakeImage.mockResolvedValue({
      file: view(PASTED, 'image.png'),
      shown: view(PASTED, 'image.png'),
      time: null,
      taken: null,
      place: null,
      pixels: { width: 800, height: 600 },
    });
    const asFile = new File([], 'photo.jpg', { type: 'image/jpeg' });
    const asPicture = new File([new Uint8Array([1, 2, 3])], 'image.png', { type: 'image/png' });
    const id = await takePasted(
      nb,
      paste(
        {
          'text/plain': 'ignored',
          'application/x-glaukopis-picture-paths': JSON.stringify(['/p/photo.jpg', null]),
        },
        [asFile, asPicture],
      ),
    );
    expect(api.notebookTakeFiles).toHaveBeenCalledWith(['/p/photo.jpg']);
    expect(api.notebookTakeImage).toHaveBeenCalledWith('image.png', 'AQID');
    expect(nb.list.length).toBe(2);
    expect(nb.stacks.size).toBe(0);
    const first = nb.snippet(id!)!;
    expect(first.image!.hash).toBe(UPRIGHT);
    expect(first.name).toBe('photo');
    expect(first.about.way).toBe('pasted');
    const other = nb.list.find((s) => s.id !== id)!;
    expect(other.image!.hash).toBe(PASTED);
    // Copied out of a page or a program, it is no file, and is named by its time.
    expect(other.name).toBe(nameFor(other.made));
    expect(other.about).toEqual({ way: 'pasted', pixels: { width: 800, height: 600 } });
    expect(other.sources).toEqual([]);
    expect(nb.files.get(PASTED)!.source).toBeNull();
    expect(nb.files.get(UPRIGHT)!.source).not.toBeNull();
  });

  it('files copied in a file manager that are no images are taken as when they are added, and not the path they come with', async () => {
    const nb = treeKeptNowhere();
    api.notebookTakeFiles.mockResolvedValue({ files: [notes, letter], problems: [] });
    files.filePath.mockResolvedValue('/store/notes.txt');
    system.fileText.mockResolvedValue('Grey-eyed\nAthena');
    api.notebookToLibrary.mockResolvedValue(letter.file);
    const id = await takePasted(
      nb,
      paste({
        'text/plain': '/p/notes.txt\n/p/letter.pdf',
        'application/x-glaukopis-file-paths': JSON.stringify(['/p/notes.txt', '/p/letter.pdf']),
      }),
    );
    expect(api.notebookTakeFiles).toHaveBeenCalledWith(['/p/notes.txt', '/p/letter.pdf']);
    expect(nb.list).toHaveLength(1);
    expect(nb.snippet(id!)!.first).toBe('Grey-eyed\nAthena');
    // The one that is neither text nor image goes to Files.
    await vi.waitFor(() =>
      expect(api.notebookToLibrary).toHaveBeenCalledWith(PDF, expect.anything()),
    );
  });

  it('a paste is a snippet in the box given', async () => {
    const nb = treeKeptNowhere();
    const box = nb.addBox('Pasted');
    const words = await takePasted(nb, paste({ 'text/plain': 'Grey-eyed' }), box);
    expect(nb.snippet(words!)!.box).toBe(box);
    api.notebookTakeImage.mockResolvedValue({
      file: view(PASTED, 'image.png'),
      shown: view(PASTED, 'image.png'),
      time: null,
      taken: null,
      place: null,
    });
    const picture = new File([new Uint8Array([1])], 'image.png', { type: 'image/png' });
    const pictured = await takePasted(nb, paste({}, [picture]), box);
    expect(nb.snippet(pictured!)!.box).toBe(box);
  });

  it('a paste with neither words nor pictures makes nothing', async () => {
    const nb = treeKeptNowhere();
    expect(await takePasted(nb, paste({ 'text/plain': '   ' }))).toBeNull();
    expect(nb.list).toEqual([]);
  });
});

describe('the words of HTML', () => {
  it('a line to each block and line break', () => {
    expect(htmlText('<div>a<br>b</div><ul><li>c</li><li>d  e</li></ul><script>x</script>')).toBe(
      'a\nb\nc\nd e',
    );
  });
});
