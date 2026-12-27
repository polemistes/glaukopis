import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({
  filesUnassign: vi.fn(async () => {}),
  filesList: vi.fn(async () => ({ folders: [], files: [] })),
  filesLeftEmpty: vi.fn(async () => [] as string[]),
  ask: vi.fn(async (_: { message: string }) => 'cancel' as const),
  libraryRemove: vi.fn(async (ids: string[]) => ids.length),
  library: { reload: vi.fn(async () => {}) },
}));

vi.mock('$lib/api/files', async (original) => ({
  ...(await original<typeof import('$lib/api/files')>()),
  filesUnassign: api.filesUnassign,
  filesList: api.filesList,
  filesLeftEmpty: api.filesLeftEmpty,
}));
vi.mock('$lib/ui/confirm.svelte', async (original) => ({
  ...(await original<typeof import('$lib/ui/confirm.svelte')>()),
  ask: api.ask,
}));
vi.mock('$lib/api/library', async (original) => ({
  ...(await original<typeof import('$lib/api/library')>()),
  libraryRemove: api.libraryRemove,
}));
vi.mock('$lib/references/library.svelte', async (original) => ({
  ...(await original<typeof import('$lib/references/library.svelte')>()),
  library: api.library,
}));

const { files } = await import('../store.svelte');
const {
  filesUi,
  fontIn,
  profileIn,
  rememberGoing,
  removeFile,
  removeFiles,
  unassignedIn,
  undoLast,
  usedIn,
} = await import('./doing.svelte');
const { projects } = await import('$lib/projects/projects.svelte');
const { toasts } = await import('$lib/ui/toast.svelte');

describe('undoing a going-through', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    filesUi.lastDone = null;
    filesUi.lastToast = null;
    for (const toast of [...toasts.list]) toasts.dismiss(toast.id);
  });

  it('offers one undo at a time, and each undoes what it tells of', async () => {
    const a = { assigned: [{ hash: 'a1', id: 'r1' }], made: [] };
    const b = { assigned: [{ hash: 'b1', id: 'r2' }], made: [] };
    rememberGoing(a, 'A done');
    rememberGoing(b, 'B done');
    // The message of A is taken away when B's comes: no two undos stand together.
    expect(toasts.list.map((t) => t.message)).toEqual(['B done']);
    toasts.list[0].action!.run();
    await vi.waitFor(() => expect(api.filesUnassign).toHaveBeenCalledTimes(1));
    expect(api.filesUnassign).toHaveBeenCalledWith([{ hash: 'b1', id: 'r2' }]);
    expect(filesUi.lastDone).toBeNull();
  });

  it('does not undo a later going-through from the offer of an earlier one', async () => {
    const a = { assigned: [{ hash: 'a1', id: 'r1' }], made: [] };
    const b = { assigned: [{ hash: 'b1', id: 'r2' }], made: [] };
    rememberGoing(a, 'A done');
    const offerOfA = toasts.list[0].action!.run;
    rememberGoing(b, 'B done');
    await undoLast(a);
    offerOfA();
    expect(api.filesUnassign).not.toHaveBeenCalled();
    expect(filesUi.lastDone).toBe(b);
  });
});

describe('a file named by its reference', () => {
  const work = (more: Partial<import('$lib/api/library').Summary>) =>
    ({
      id: 'w',
      authors: 'Lord',
      year: '1960',
      title: 'The Singer of Tales',
      translators: '',
      ...more,
    }) as import('$lib/api/library').Summary;
  const file = (references: import('$lib/api/library').Summary[]) =>
    ({
      hash: 'h',
      name: 'lord-singer.pdf',
      references,
    }) as unknown as import('$lib/api/files').FileView;

  it('by the short form of its reference, the title and the name in the tooltip', async () => {
    const { fileLabel } = await import('./doing.svelte');
    expect(fileLabel(file([work({})]))).toEqual({
      name: 'Lord 1960',
      title: 'The Singer of Tales\nlord-singer.pdf',
      named: true,
    });
    expect(fileLabel(file([]))).toEqual({
      name: 'lord-singer.pdf',
      title: 'lord-singer.pdf',
      named: false,
    });
    expect(fileLabel(undefined, 'gone')).toEqual({ name: 'gone', title: 'gone', named: false });
  });
});

describe('a font that documents are set in', () => {
  it('is used in those, and belongs to no reference without being one that lacks it', () => {
    const file = (hash: string, kind: string) =>
      ({ hash, kind, name: `${hash}.ttf`, folder: null, references: [] }) as never;
    files.files = [file('font', 'font'), file('loose', 'other')];
    projects.list = [
      { id: 'p1', name: 'The Sea', fonts: ['font'] },
      { id: 'p2', name: 'The Night', pictures: ['loose'] },
    ] as never;
    expect(unassignedIn(null)).toEqual(['loose']);
    expect(usedIn('font').map((p) => p.name)).toEqual(['The Sea']);
    expect(fontIn('loose')).toEqual([]);
  });
});

describe('the profile of a press that documents carry', () => {
  const profile = 'c'.repeat(64);
  const file = (hash: string, name: string) =>
    ({ hash, kind: 'other', name, folder: null, references: [] }) as never;
  beforeEach(() => {
    files.files = [file(profile, 'Printer.icc'), file('loose', 'loose.icc')];
    projects.list = [
      { id: 'p1', name: 'The Sea', profiles: [profile] },
      { id: 'p2', name: 'The Night', profiles: [profile], fonts: ['font'] },
      { id: 'p3', name: 'The Day' },
    ] as never;
  });

  it('is used in those, and belongs to no reference without being one that lacks it', () => {
    expect(profileIn(profile, 'Printer.icc').map((p) => p.name)).toEqual(['The Sea', 'The Night']);
    expect(usedIn(profile).map((p) => p.name)).toEqual(['The Sea', 'The Night']);
    expect(unassignedIn(null)).toEqual(['loose']);
    expect(profileIn('loose', 'loose.icc')).toEqual([]);
  });

  it('is looked for only in a file whose name ends as a profile does', () => {
    expect(profileIn(profile, 'Printer.pdf')).toEqual([]);
    expect(profileIn(profile, 'PRINTER.ICM')).toHaveLength(2);
  });

  it('is said to be so before it is removed', async () => {
    api.ask.mockClear();
    expect(await removeFile(files.files[0])).toBe(false);
    expect(api.ask.mock.calls[0][0].message).toContain('the press 2 documents are exported for');
  });
});

describe('several files that are removed at once', () => {
  const file = (hash: string, name: string) =>
    ({ hash, kind: 'other', name, folder: null, references: [] }) as never;

  it('are said to be images, fonts and profiles of documents, as one is', async () => {
    projects.list = [
      { id: 'p1', name: 'The Sea', pictures: ['a', 'b'] },
      { id: 'p2', name: 'The Night', pictures: ['b'], fonts: ['font'] },
      { id: 'p3', name: 'The Day', profiles: ['press'] },
    ] as never;
    const said = async (...hashes: string[]) => {
      api.ask.mockClear();
      await removeFiles(hashes.map((hash) => file(hash, `${hash}.png`)));
      return api.ask.mock.calls[0][0].message;
    };
    // Each document once, however many of its images go.
    expect(await said('a', 'b')).toContain('images in 2 documents, which will show nothing');
    expect(await said('a', 'loose')).toContain('images in a document, which will show nothing');
    const both = await said('font', 'press');
    expect(both).toContain('A document is set in a font among them');
    expect(both).toContain('the profile of the press a document is exported for');
    expect(both).not.toContain('images');
    expect(await said('loose', 'other')).toBe('The files are deleted.');
    expect(await said('a')).toContain('It is an image in a document');
  });
});
