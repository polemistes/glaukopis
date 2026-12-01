import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileEach, FileView, PdfHolds, SmallerEstimate } from '$lib/api/files';

type Each = FileEach<unknown>;
const api = vi.hoisted(() => ({
  estimates: vi.fn(),
  smaller: vi.fn(),
  holds: vi.fn(),
  copy: vi.fn(),
  remove: vi.fn(async (hashes: string[]) => ({ files: hashes.length, folders: 0 })),
  stop: vi.fn(async () => {}),
  each: new Map<string, (each: Each) => void>(),
}));
vi.mock('$lib/api/files', () => ({
  filesPdfSmallerEstimates: api.estimates,
  filesPdfSmaller: api.smaller,
  filesPdfHolds: api.holds,
  filesPdfCopyWithout: api.copy,
  filesRemove: api.remove,
  filesStop: api.stop,
  onFilesEach: async (ticket: string, told: (each: Each) => void) => {
    api.each.set(ticket, told);
    return () => api.each.delete(ticket);
  },
  onFilesProgress: async () => () => {},
}));
vi.mock('$lib/api/ocr', () => ({ ocrStop: vi.fn(), onProgress: async () => () => {} }));
const store = vi.hoisted(() => ({
  files: new Map<string, Partial<FileView>>(),
  put: vi.fn(),
  reload: vi.fn(async () => {}),
}));
vi.mock('$lib/files/store.svelte', () => ({
  files: {
    get: (hash: string) => store.files.get(hash),
    put: store.put,
    load: async () => {},
    reload: store.reload,
  },
}));
const line = vi.hoisted(() => ({
  dialogs: { working: null as string | null, stop: null as (() => void) | null },
}));
vi.mock('$lib/library/references.svelte', () => line);
vi.mock('$lib/state/library.svelte', () => ({ library: { reload: vi.fn(async () => {}) } }));
const where = vi.hoisted(() => ({ go: vi.fn() }));
vi.mock('$lib/state/router.svelte', () => ({ router: where }));
interface Shown {
  message: string;
  detail?: string;
  action?: { label: string; run: () => void };
  also?: { label: string; run: () => void };
}
const said = vi.hoisted(() => ({
  shown: [] as Shown[],
  told: [] as string[],
  ok: [] as string[],
  failed: [] as string[],
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: (toast: Shown) => said.shown.push(toast) },
  notify: (message: string) => said.told.push(message),
  notifyOk: (message: string) => said.ok.push(message),
  notifyError: (message: string) => said.failed.push(message),
}));

const { smallerMany, smallerManyItems } = await import('./smaller-many.svelte');
const { copyMany, copyManyItems } = await import('./copy-many.svelte');
const { smallerPdf, ESTIMATE_AFTER_MS } = await import('./smaller.svelte');
const { copyWithout } = await import('./copy-without.svelte');

const MB = 1024 * 1024;
const hash = (c: string) => c.repeat(64);
const pdf = (c: string, folder: string | null = null) =>
  ({
    hash: hash(c),
    name: `${c}.pdf`,
    kind: 'pdf',
    exists: true,
    folder,
    references: [],
  }) as unknown as FileView;

function each<T>(index: number, c: string, value: T | null, failed: string | null = null) {
  return { index, hash: hash(c), value, failed };
}
const estimate = (before: number, about: number, images = 10): SmallerEstimate => ({
  before,
  about,
  images,
});

beforeEach(() => {
  vi.useFakeTimers();
  for (const mock of [
    api.estimates,
    api.smaller,
    api.holds,
    api.copy,
    api.remove,
    api.stop,
    store.put,
    store.reload,
    where.go,
  ])
    mock.mockClear();
  store.files.clear();
  for (const c of ['a', 'b', 'c', 'd']) store.files.set(hash(c), pdf(c, 'folder-1'));
  store.files.set(hash('p'), { hash: hash('p'), name: 'plate.png', kind: 'picture', exists: true });
  said.shown = [];
  said.told = [];
  said.ok = [];
  said.failed = [];
  line.dialogs.working = null;
  smallerMany.close();
  copyMany.close();
});

describe('many PDFs made smaller', () => {
  it('is offered for several files where any is a PDF, and opens the dialog of one for one', async () => {
    const files = [pdf('a'), { ...pdf('p'), kind: 'picture' } as FileView];
    expect(smallerManyItems(files).map((i) => ('label' in i ? i.label : ''))).toEqual([
      'Make smaller…',
    ]);
    // One PDF among them: the window is that of one, and so is its name.
    expect(copyManyItems(files).map((i) => ('label' in i ? i.label : ''))).toEqual([
      'Unclutter file…',
    ]);
    expect(copyManyItems([pdf('a'), pdf('b')]).map((i) => ('label' in i ? i.label : ''))).toEqual([
      'Unclutter files…',
    ]);
    expect(smallerManyItems([{ ...pdf('p'), kind: 'picture' } as FileView])).toEqual([]);
    const one = vi.spyOn(smallerPdf, 'ask').mockResolvedValue();
    await smallerMany.ask([hash('a'), hash('p')]);
    expect(one).toHaveBeenCalledWith(hash('a'));
    expect(smallerMany.asking).toBeNull();
    one.mockRestore();
  });

  it('fills each row as its estimate comes, the most to gain first, and ticks those with more than a little', async () => {
    let finish: (answers: unknown) => void = () => {};
    api.estimates.mockImplementation(() => new Promise((resolve) => (finish = resolve)));
    await smallerMany.ask([hash('a'), hash('b'), hash('c'), hash('p')]);
    expect(smallerMany.asking).toEqual({ count: 3 });
    await vi.advanceTimersByTimeAsync(0);
    expect(api.estimates).toHaveBeenCalledTimes(1);
    const [hashes, settings, ticket] = api.estimates.mock.calls[0];
    expect(hashes).toEqual([hash('a'), hash('b'), hash('c')]);
    expect(settings).toEqual({ dpi: 300, quality: 70, colour: 'asItIs' });
    // One answer as it comes: the row is filled before the rest.
    const tell = api.each.get(ticket)!;
    tell(each(1, 'b', estimate(84 * MB, 57 * MB)));
    expect(smallerMany.files[1].answer.state).toBe('told');
    expect(smallerMany.files[0].answer.state).toBe('waiting');
    expect(smallerMany.ticked.has(hash('b'))).toBe(true);
    const answers = [
      each(0, 'a', estimate(10 * MB, 9.8 * MB)),
      each(1, 'b', estimate(84 * MB, 57 * MB)),
      each(2, 'c', estimate(200 * MB, 40 * MB)),
    ];
    finish(answers);
    await vi.advanceTimersByTimeAsync(0);
    expect(smallerMany.going).toBeNull();
    expect(smallerMany.rows.map((r) => (r.kind === 'file' ? r.file.name : `[${r.fold}]`))).toEqual([
      'c.pdf',
      'b.pdf',
      '[little]',
    ]);
    expect([...smallerMany.ticked].sort()).toEqual([hash('b'), hash('c')]);
  });

  it('stops the estimates when a choice changes, and asks again a moment after the last change', async () => {
    api.estimates.mockImplementation(() => new Promise(() => {}));
    await smallerMany.ask([hash('a'), hash('b')]);
    await vi.advanceTimersByTimeAsync(0);
    const first = api.estimates.mock.calls[0][2];
    smallerMany.choose({ resolution: '200' });
    expect(api.stop).toHaveBeenCalledWith(first);
    smallerMany.choose({ colour: 'grey' });
    await vi.advanceTimersByTimeAsync(ESTIMATE_AFTER_MS - 10);
    expect(api.estimates).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(20);
    expect(api.estimates).toHaveBeenCalledTimes(2);
    expect(api.estimates.mock.calls[1][1]).toEqual({ dpi: 200, quality: 70, colour: 'grey' });
  });

  it('makes the files ticked one after another, and Undo removes only the files it made', async () => {
    api.estimates.mockResolvedValue([
      each(0, 'a', estimate(10 * MB, 2 * MB)),
      each(1, 'b', estimate(84 * MB, 57 * MB)),
      each(2, 'c', estimate(200 * MB, 40 * MB)),
      each(3, 'd', null, 'The PDF is locked.'),
    ]);
    await smallerMany.ask([hash('a'), hash('b'), hash('c'), hash('d')]);
    await vi.advanceTimersByTimeAsync(0);
    smallerMany.toggle(hash('a'));
    const made = (c: string, fresh: boolean) => ({
      file: pdf(c, 'folder-1'),
      new: fresh,
      before: 100 * MB,
      after: 50 * MB,
      images: 10,
      changed: 10,
      leftAsTheyAre: 0,
    });
    api.smaller.mockResolvedValue([each(0, 'c', made('x', true)), each(1, 'b', made('y', false))]);
    await smallerMany.make();
    expect(api.smaller.mock.calls[0][0]).toEqual([hash('c'), hash('b')]);
    expect(smallerMany.asking).toBeNull();
    expect(line.dialogs.working).toBeNull();
    expect(store.put).toHaveBeenCalledTimes(2);
    const toast = said.shown.at(-1)!;
    expect(toast.message).toBe('2 files made smaller: 200.0 MB → 100.0 MB');
    expect(toast.action?.label).toBe('Undo');
    toast.also!.run();
    expect(where.go).toHaveBeenCalledWith({ view: 'files', folder: 'folder-1', file: hash('x') });
    toast.action!.run();
    await vi.advanceTimersByTimeAsync(0);
    // Only what was new to the library goes: never the PDFs, nor bytes that were there before.
    expect(api.remove).toHaveBeenCalledWith([hash('x')], false);
    expect(said.ok).toContain('The file made was removed');
  });

  it('says what was made before a stop, and keeps it', async () => {
    api.estimates.mockResolvedValue([
      each(0, 'a', estimate(100 * MB, 20 * MB)),
      each(1, 'b', estimate(100 * MB, 30 * MB)),
    ]);
    await smallerMany.ask([hash('a'), hash('b')]);
    await vi.advanceTimersByTimeAsync(0);
    api.smaller.mockResolvedValue([
      each(0, 'a', {
        file: pdf('x'),
        new: true,
        before: 100 * MB,
        after: 20 * MB,
        images: 1,
        changed: 1,
        leftAsTheyAre: 0,
      }),
    ]);
    await smallerMany.make();
    const toast = said.shown.at(-1)!;
    expect(toast.message).toBe('1 file made smaller: 100.0 MB → 20.0 MB');
    expect(toast.detail).toBe('Stopped after 1 of 2');
  });
});

function holds(kinds: PdfHolds['kinds'], over: Partial<PdfHolds> = {}): PdfHolds {
  return {
    before: 10 * MB,
    pages: 4,
    kinds,
    repeated: [],
    always: 0,
    signed: false,
    filled: false,
    ...over,
  };
}

describe('copies of many PDFs without what is chosen', () => {
  it('opens the window of one for one PDF', async () => {
    const one = vi.spyOn(copyWithout, 'ask').mockResolvedValue();
    await copyMany.ask([hash('a')]);
    expect(one).toHaveBeenCalledWith(hash('a'));
    expect(copyMany.asking).toBeNull();
    one.mockRestore();
  });

  it('reads each file, ticks only what cannot be seen, and copies the files holding something chosen', async () => {
    api.holds.mockResolvedValue([
      each(
        0,
        'a',
        holds([
          { kind: 'comments', count: 300, bytes: 100_000, ticked: false },
          { kind: 'thumbnails', count: 4, bytes: 20_000, ticked: true },
        ]),
      ),
      each(1, 'b', holds([{ kind: 'comments', count: 12, bytes: 4_000, ticked: false }])),
      each(2, 'c', null, 'The PDF is locked.'),
    ]);
    await copyMany.ask([hash('a'), hash('b'), hash('c')]);
    expect(api.holds).toHaveBeenCalledWith([hash('a'), hash('b'), hash('c')], expect.any(String));
    expect(copyMany.choice.kinds).toEqual(['thumbnails']);
    copyMany.toggle('comments');
    api.copy.mockResolvedValue([
      each(0, 'a', { file: pdf('x'), new: true, before: 10 * MB, after: 9 * MB }),
      each(1, 'b', { file: pdf('y'), new: true, before: 10 * MB, after: 9.9 * MB }),
    ]);
    await copyMany.make();
    expect(api.copy.mock.calls[0][0]).toEqual([
      { hash: hash('a'), chosen: { kinds: ['thumbnails', 'comments'], pictures: [] } },
      { hash: hash('b'), chosen: { kinds: ['comments'], pictures: [] } },
    ]);
    const toast = said.shown.at(-1)!;
    expect(toast.message).toBe('2 copies made: 20.0 MB → 18.9 MB');
    toast.action!.run();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.remove).toHaveBeenCalledWith([hash('x'), hash('y')], false);
  });

  it('does not tick again a kind the writer took the tick from, when a later file brings it', async () => {
    let finish: (answers: unknown) => void = () => {};
    api.holds.mockImplementation(() => new Promise((resolve) => (finish = resolve)));
    const asked = copyMany.ask([hash('a'), hash('b')]);
    await vi.advanceTimersByTimeAsync(0);
    const ticket = api.holds.mock.calls[0][1];
    const scripts = { kind: 'scripts' as const, count: 1, bytes: 10, ticked: true };
    api.each.get(ticket)!(each(0, 'a', holds([scripts])));
    expect(copyMany.choice.kinds).toEqual(['scripts']);
    copyMany.toggle('scripts');
    finish([each(0, 'a', holds([scripts])), each(1, 'b', holds([scripts]))]);
    await asked;
    expect(copyMany.choice.kinds).toEqual([]);
  });
});
