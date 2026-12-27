import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';

const read = vi.fn();
vi.mock('$lib/api/files', async (original) => ({
  ...(await original<typeof import('$lib/api/files')>()),
  filePath: read,
  filesList: vi.fn(async () => ({ folders: [], files: [] })),
  filesSync: vi.fn(async () => ({ sent: 0, fetched: 0, problems: [] })),
}));
vi.mock('$lib/api/system', async (original) => ({
  ...(await original<typeof import('$lib/api/system')>()),
  fileRead: vi.fn(async () => new Uint8Array()),
}));

const { pictureOf, pictures, showPicture } = await import('./pictures.svelte');

const hash = (n: number) => n.toString(16).padStart(64, '0');

/** What is shown of an image once it has been read. */
async function shownOf(name: string) {
  pictures.of(name, 'png');
  await vi.waitFor(() => expect(pictures.of(name, 'png').state).not.toBe('reading'));
  return pictures.of(name, 'png');
}

afterEach(() => vi.restoreAllMocks());

describe('a picture as a figure names it', () => {
  it('has the ending of the file in the store, whatever the writer calls it', () => {
    const file = { hash: hash(9), path: `attachments/00/${hash(9)}/vase.PNG` } as FileView;
    expect(pictureOf({ ...file, name: 'A vase' }).extension).toBe('png');
    expect(pictureOf({ ...file, name: 'A vase, no. 3' }).extension).toBe('png');
  });
});

describe('a picture that cannot be shown', () => {
  it('is not on this computer only when the library says it is not there', async () => {
    read.mockRejectedValueOnce({ kind: 'not-found', message: 'the picture was not found' });
    expect((await shownOf(hash(1))).state).toBe('absent');
  });

  it('says why when it is there and cannot be read, and the log has it', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    read.mockRejectedValueOnce({ kind: 'io', message: 'permission denied' });
    const shown = await shownOf(hash(2));
    expect(shown).toMatchObject({ state: 'unread', why: 'permission denied' });
    expect(error).toHaveBeenCalled();

    const holder = document.createElement('div');
    const img = document.createElement('img');
    holder.append(img);
    showPicture(holder, img, shown);
    expect(holder.dataset.state).toBe('unread');
    expect(holder.dataset.why).toContain('permission denied');
    expect(holder.title).toContain('permission denied');
    showPicture(holder, img, { url: null, state: 'absent' });
    expect(holder.dataset.why).toBeUndefined();
    expect(holder.title).toBe('');
  });
});

describe('a font that a shared project carries', () => {
  it('is asked for again until it has come, since the other may still be sending it', async () => {
    vi.useFakeTimers();
    const { filesSync, filesList } = await import('$lib/api/files');
    const own = { hash: hash(9), extension: 'ttf', name: 'Own.ttf' };
    vi.mocked(filesSync).mockClear();
    pictures.open('p1', () => [own]);
    pictures.shared = true;
    await pictures.sync();
    await vi.advanceTimersByTimeAsync(2000);
    expect(vi.mocked(filesSync).mock.calls).toEqual([
      ['p1', [own], false],
      ['p1', [own], false],
    ]);
    // It came with the second.
    vi.mocked(filesSync).mockResolvedValueOnce({ sent: 0, fetched: 1, problems: [] });
    vi.mocked(filesList).mockResolvedValue({
      folders: [],
      files: [{ hash: own.hash, exists: true, references: [] } as never],
    });
    await vi.advanceTimersByTimeAsync(4000);
    expect(filesSync).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(100_000);
    expect(filesSync).toHaveBeenCalledTimes(3);
    pictures.open(null);
    vi.useRealTimers();
  });
});

describe('a picture tried again', () => {
  it('is shown once it has come, where it was not there before', async () => {
    read.mockRejectedValueOnce({ kind: 'not-found', message: 'the picture was not found' });
    const name = hash(3);
    expect((await shownOf(name)).state).toBe('absent');
    read.mockResolvedValueOnce('/store/picture.png');
    const url = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:picture');
    await pictures.again();
    expect(pictures.of(name, 'png')).toEqual({ url: 'blob:picture', state: 'shown' });
    expect(url).toHaveBeenCalled();
  });
});
