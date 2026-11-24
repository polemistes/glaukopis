import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Notebook } from './model/notebook.svelte';

const PDF = 'a'.repeat(64);
const ODT = 'b'.repeat(64);
const DOC = 'c'.repeat(64);

const api = vi.hoisted(() => ({
  notebookToLibrary: vi.fn(),
  reload: vi.fn(),
  phone: false,
  after: null as object | null,
  loaded: true,
}));

vi.mock('$lib/api/notebook', () => ({ notebookToLibrary: api.notebookToLibrary }));
vi.mock('$lib/files/store.svelte', () => ({
  files: {
    get loaded() {
      return api.loaded;
    },
    reload: api.reload,
  },
}));
vi.mock('$lib/phone/label', () => ({ isPhone: () => api.phone }));
vi.mock('$lib/state/window-place', () => ({ madeAfterTheFirst: () => api.after }));

import { keepToFiles, originOfToFile } from './to-files';

/** The store of this computer has no file with this hash. */
const notFound = () => ({ kind: 'not-found', message: 'no such file' });

/** A notebook with files waiting, as the rule of reading leaves them. */
function waiting(entries: [string, { name: string; extension: string; source?: string }][]) {
  const nb = new Notebook();
  nb.load(null, []);
  put(nb, entries);
  return nb;
}

function put(
  nb: Notebook,
  entries: [string, { name: string; extension: string; source?: string }][],
) {
  nb.doc.transact(() => {
    for (const [hash, file] of entries) nb.yToFiles.set(hash, file);
  });
}

const hashes = (nb: Notebook) => nb.toFiles.map((f) => f.hash).sort();

/** Lets what is waiting on promises run. */
const settle = () => vi.waitFor(() => expect(api.notebookToLibrary).toHaveBeenCalled());
const quiet = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

beforeEach(() => {
  api.notebookToLibrary.mockReset();
  api.notebookToLibrary.mockResolvedValue({});
  api.reload.mockReset();
  api.phone = false;
  api.after = null;
  api.loaded = true;
});

describe('the files of old notes put in Files', () => {
  it('puts each file that waits in Files with where it came from, and takes it off the list', async () => {
    const nb = new Notebook();
    nb.load(null, []);
    const web = nb.addSource({
      sort: 'web',
      url: 'https://example.org/paper',
      title: 'A paper',
      read: '2026-11-01T09:00:00.000Z',
    });
    const reference = nb.addSource({ sort: 'words', words: 'Radio talk, 1962' });
    put(nb, [
      [PDF, { name: 'paper.pdf', extension: 'pdf', source: web }],
      [ODT, { name: 'talk.odt', extension: 'odt', source: reference }],
      [DOC, { name: 'loose.doc', extension: 'doc' }],
    ]);
    keepToFiles(nb);
    await vi.waitFor(() => expect(nb.toFiles).toEqual([]));
    expect(api.notebookToLibrary.mock.calls).toEqual([
      [DOC, 'loose.doc'],
      [PDF, 'https://example.org/paper'],
      [ODT, 'Radio talk, 1962'],
    ]);
    // The list of Files is read again where it was read.
    expect(api.reload).toHaveBeenCalledTimes(1);
  });

  it('says the address of a page, else the name of the source, else the name of the file, and nothing of a file from the disk, whose record has its path', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const web = nb.addSource({ sort: 'web', url: ' https://example.org/p ', title: '', read: '' });
    const words = nb.addSource({ sort: 'words', words: 'A broadcast' });
    const empty = nb.addSource({ sort: 'words', words: '  ' });
    const file = nb.addSource({ sort: 'file', name: 'thesis.pdf' });
    const of = (source: string | null, name = 'x.pdf') =>
      originOfToFile(nb, { hash: PDF, name, extension: 'pdf', source });
    expect(of(web)).toBe('https://example.org/p');
    expect(of(words)).toBe('A broadcast');
    expect(of(empty)).toBe('x.pdf');
    expect(of(file)).toBeNull();
    expect(of(null)).toBe('x.pdf');
    // A source that is gone says nothing: the file's name.
    expect(of('gone')).toBe('x.pdf');
    expect(of(null, '  ')).toBeNull();
  });

  it('leaves on the list a file the store does not have, and goes on with the rest, asking for it no more in this run', async () => {
    const nb = waiting([
      [PDF, { name: 'a.pdf', extension: 'pdf' }],
      [ODT, { name: 'b.odt', extension: 'odt' }],
    ]);
    api.notebookToLibrary.mockImplementation(async (hash: string) => {
      if (hash === PDF) throw notFound();
      return {};
    });
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    keepToFiles(nb);
    await vi.waitFor(() => expect(hashes(nb)).toEqual([PDF]));
    await quiet();
    expect(api.notebookToLibrary.mock.calls.map((c) => c[0])).toEqual([PDF, ODT]);
    // Another file comes to wait: the one the store lacks is not asked for again.
    put(nb, [[DOC, { name: 'c.doc', extension: 'doc' }]]);
    await vi.waitFor(() => expect(hashes(nb)).toEqual([PDF]));
    expect(api.notebookToLibrary.mock.calls.map((c) => c[0])).toEqual([PDF, ODT, DOC]);
    expect(info).toHaveBeenCalledTimes(1);
    info.mockRestore();
  });

  it('leaves a file that could not be put in on the list, and says so in the log', async () => {
    const nb = waiting([[PDF, { name: 'a.pdf', extension: 'pdf' }]]);
    api.notebookToLibrary.mockRejectedValue({ kind: 'io', message: 'disk full' });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    keepToFiles(nb);
    await vi.waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
    expect(hashes(nb)).toEqual([PDF]);
    expect(api.reload).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('puts in the files that come to wait while the notebook is open', async () => {
    const nb = waiting([]);
    keepToFiles(nb);
    await quiet();
    expect(api.notebookToLibrary).not.toHaveBeenCalled();
    put(nb, [[PDF, { name: 'late.pdf', extension: 'pdf' }]]);
    await vi.waitFor(() => expect(nb.toFiles).toEqual([]));
    expect(api.notebookToLibrary).toHaveBeenCalledWith(PDF, 'late.pdf');
  });

  it('puts one file in at a time, and none twice, however often the list changes meanwhile', async () => {
    const nb = waiting([
      [PDF, { name: 'a.pdf', extension: 'pdf' }],
      [ODT, { name: 'b.odt', extension: 'odt' }],
    ]);
    let running = 0;
    let most = 0;
    const release: (() => void)[] = [];
    api.notebookToLibrary.mockImplementation(async () => {
      running++;
      most = Math.max(most, running);
      await new Promise<void>((resolve) => release.push(resolve));
      running--;
      return {};
    });
    keepToFiles(nb);
    await settle();
    // The list changes three times while the first is being put in.
    put(nb, [[DOC, { name: 'c.doc', extension: 'doc' }]]);
    nb.doc.transact(() => nb.yToFiles.set(DOC, { name: 'c.doc', extension: 'doc', source: '' }));
    nb.doc.transact(() => nb.yToFiles.set(ODT, { name: 'b.odt', extension: 'odt', source: '' }));
    await quiet();
    expect(api.notebookToLibrary).toHaveBeenCalledTimes(1);
    while (release.length || nb.toFiles.length) {
      release.shift()?.();
      await quiet();
    }
    expect(most).toBe(1);
    const asked = api.notebookToLibrary.mock.calls.map((c) => c[0]);
    expect([...asked].sort()).toEqual([PDF, ODT, DOC].sort());
    expect(nb.toFiles).toEqual([]);
  });

  it('does not put in a file another window has put in meanwhile', async () => {
    const nb = waiting([
      [PDF, { name: 'a.pdf', extension: 'pdf' }],
      [ODT, { name: 'b.odt', extension: 'odt' }],
    ]);
    let release!: () => void;
    api.notebookToLibrary.mockImplementationOnce(
      () => new Promise((resolve) => (release = () => resolve({}))),
    );
    keepToFiles(nb);
    await settle();
    // The list is read in the order of names: a.pdf is first. The other window takes the second off.
    nb.toFilesDone(ODT);
    release();
    await vi.waitFor(() => expect(nb.toFiles).toEqual([]));
    await quiet();
    expect(api.notebookToLibrary).toHaveBeenCalledTimes(1);
  });

  it('puts nothing in Files on a phone, and in a window made after the first', async () => {
    api.phone = true;
    const phone = waiting([[PDF, { name: 'a.pdf', extension: 'pdf' }]]);
    keepToFiles(phone)();
    api.phone = false;
    api.after = { open: null };
    const second = waiting([[PDF, { name: 'a.pdf', extension: 'pdf' }]]);
    keepToFiles(second)();
    put(second, [[ODT, { name: 'b.odt', extension: 'odt' }]]);
    await quiet();
    expect(api.notebookToLibrary).not.toHaveBeenCalled();
    expect(hashes(phone)).toEqual([PDF]);
    expect(hashes(second)).toEqual([ODT, PDF].sort());
  });

  it('stops when told to, and when the notebook is closed', async () => {
    const nb = waiting([]);
    const stop = keepToFiles(nb);
    stop();
    put(nb, [[PDF, { name: 'a.pdf', extension: 'pdf' }]]);
    await quiet();
    expect(api.notebookToLibrary).not.toHaveBeenCalled();

    const closing = waiting([
      [ODT, { name: 'b.odt', extension: 'odt' }],
      [DOC, { name: 'c.doc', extension: 'doc' }],
    ]);
    let release!: () => void;
    api.notebookToLibrary.mockImplementationOnce(
      () => new Promise((resolve) => (release = () => resolve({}))),
    );
    keepToFiles(closing);
    await settle();
    await closing.close();
    release();
    await quiet();
    expect(api.notebookToLibrary).toHaveBeenCalledTimes(1);
  });

  it('does not read the list of Files again where it has not been read', async () => {
    api.loaded = false;
    const nb = waiting([[PDF, { name: 'a.pdf', extension: 'pdf' }]]);
    keepToFiles(nb);
    await vi.waitFor(() => expect(nb.toFiles).toEqual([]));
    await quiet();
    expect(api.reload).not.toHaveBeenCalled();
  });
});
