import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CopiedWithout, FileView, PdfHolds } from '$lib/api/files';

const api = vi.hoisted(() => ({
  holds: vi.fn(),
  things: vi.fn(),
  page: vi.fn(async () => new ArrayBuffer(8)),
  copy: vi.fn(),
  stop: vi.fn(async () => {}),
  progress: undefined as
    undefined | ((told: { done: number; total: number; page: number }) => void),
}));
vi.mock('$lib/api/files', () => ({
  filePdfHolds: api.holds,
  filePdfThings: api.things,
  filePdfCopyWithout: api.copy,
}));
vi.mock('$lib/api/viewer', () => ({ filePage: api.page }));
vi.mock('$lib/api/ocr', () => ({
  ocrStop: api.stop,
  onProgress: async (_ticket: string, told: typeof api.progress) => {
    api.progress = told;
    return () => {};
  },
}));
const store = vi.hoisted(() => ({
  files: new Map<string, { name: string; kind: string; exists: boolean }>(),
  put: vi.fn(),
}));
vi.mock('../store.svelte', () => ({
  files: { get: (hash: string) => store.files.get(hash), put: store.put, load: async () => {} },
}));
const line = vi.hoisted(() => ({
  dialogs: { working: null as string | null, stop: null as (() => void) | null },
}));
vi.mock('$lib/references/references.svelte', () => line);
vi.mock('$lib/references/library.svelte', () => ({ library: { reload: vi.fn() } }));
const where = vi.hoisted(() => ({ go: vi.fn() }));
vi.mock('$lib/state/router.svelte', () => ({ router: where }));
const said = vi.hoisted(() => ({
  shown: [] as { kind: string; message: string; action?: { label: string; run: () => void } }[],
  failed: [] as string[],
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: (toast: (typeof said.shown)[number]) => said.shown.push(toast) },
  notify: () => {},
  notifyError: (message: string) => said.failed.push(message),
}));

const {
  chosenOf,
  comesTo,
  copyWithout,
  copyWithoutItems,
  firstChoice,
  kindName,
  sayCount,
  warnings,
} = await import('./copy-without.svelte');

const A = 'a'.repeat(64);
const MB = 1024 * 1024;

function holds(over: Partial<PdfHolds> = {}): PdfHolds {
  return {
    before: 84 * MB,
    pages: 627,
    kinds: [
      { kind: 'comments', count: 12, bytes: 40_000, ticked: false },
      { kind: 'repeated', count: 1, bytes: 2_000, ticked: false },
      { kind: 'forms', count: 3, bytes: 10_000, ticked: false },
      { kind: 'scripts', count: 2, bytes: 1_000, ticked: true },
      { kind: 'thumbnails', count: 627, bytes: 2 * MB, ticked: true },
      { kind: 'about', count: 2, bytes: 4_000, ticked: false },
      { kind: 'programs', count: 37, bytes: 90_000, ticked: true },
    ],
    repeated: [
      { key: '12 0', pages: 625, width: 580, height: 70, bytes: 2_000, picture: 'iVBORw0KGgo=' },
    ],
    always: 1 * MB,
    signed: false,
    filled: false,
    ...over,
  };
}

const view = (hash: string, references: unknown[] = []) =>
  ({ hash, name: 'book (copy).pdf', references }) as unknown as FileView;

const copied = (): CopiedWithout => ({
  file: view('b'.repeat(64)),
  new: true,
  before: 84 * MB,
  after: 80 * MB,
});

describe('what a copy is made without', () => {
  it('is offered for one PDF, beside Make smaller, and for nothing else', () => {
    expect(
      copyWithoutItems([{ hash: A, extension: 'pdf' }]).map((i) => ('label' in i ? i.label : '')),
    ).toEqual(['Unclutter file…']);
    expect(copyWithoutItems([{ hash: A, extension: 'png' }])).toEqual([]);
    expect(
      copyWithoutItems([
        { hash: A, extension: 'pdf' },
        { hash: A, extension: 'pdf' },
      ]),
    ).toEqual([]);
  });

  it('has from the start only what cannot be seen and nobody reads, and no picture', () => {
    expect(firstChoice(holds())).toEqual({
      kinds: ['scripts', 'thumbnails', 'programs'],
      pictures: [],
    });
  });

  it('names each kind and says how many there are', () => {
    expect(kindName('comments')).toBe('Comments and markings');
    expect(kindName('unseen')).toBe('Hidden text layer');
    expect(sayCount({ kind: 'comments', count: 12, bytes: 1, ticked: false })).toBe('12 comments');
    expect(sayCount({ kind: 'links', count: 1, bytes: 1, ticked: false })).toBe('1 link');
    expect(sayCount({ kind: 'thumbnails', count: 627, bytes: 1, ticked: true })).toBe(
      'on 627 pages',
    );
    expect(sayCount({ kind: 'about', count: 2, bytes: 1, ticked: false })).toBe('');
  });

  it('comes to the file less what goes whatever is chosen and what is ticked', () => {
    const file = holds();
    const choice = { kinds: ['thumbnails', 'comments'] as const, pictures: ['12 0'] };
    expect(comesTo(file, { kinds: [...choice.kinds], pictures: choice.pictures })).toBe(
      84 * MB - 1 * MB - 2 * MB - 40_000 - 2_000,
    );
    expect(comesTo(file, { kinds: [], pictures: [] })).toBe(83 * MB);
    // Never nothing.
    expect(comesTo(holds({ always: 90 * MB }), { kinds: [], pictures: [] })).toBe(1024);
  });

  it('asks the core for the kinds, and for the pictures by their keys', () => {
    expect(chosenOf({ kinds: ['scripts', 'repeated'], pictures: ['12 0'] })).toEqual({
      kinds: ['scripts'],
      pictures: ['12 0'],
    });
  });

  it('says that a signed PDF is not signed in the copy, and that what was filled in goes with the form', () => {
    expect(warnings(holds(), { kinds: ['forms'], pictures: [] })).toEqual([]);
    expect(warnings(holds({ signed: true }), { kinds: [], pictures: [] })).toEqual([
      'The PDF is signed; the copy is not.',
    ]);
    expect(warnings(holds({ filled: true }), { kinds: [], pictures: [] })).toEqual([]);
    expect(warnings(holds({ filled: true }), { kinds: ['forms'], pictures: [] })).toEqual([
      'Filled-in values are removed with the forms.',
    ]);
  });
});

describe('the window and the making', () => {
  beforeEach(() => {
    store.files.clear();
    store.files.set(A, { name: 'book.pdf', kind: 'pdf', exists: true });
    store.files.set('c'.repeat(64), { name: 'plate.png', kind: 'picture', exists: true });
    for (const mock of [api.holds, api.things, api.page, api.copy, api.stop, store.put, where.go])
      mock.mockClear();
    api.holds.mockResolvedValue(holds());
    api.copy.mockResolvedValue(copied());
    line.dialogs.working = null;
    line.dialogs.stop = null;
    said.shown = [];
    said.failed = [];
    copyWithout.close();
  });
  afterEach(() => copyWithout.close());

  it('opens for a PDF, reads what it holds, and ticks what is ticked from the start', async () => {
    await copyWithout.ask(A);
    expect(copyWithout.asking).toEqual({ hash: A, name: 'book.pdf' });
    expect(api.holds).toHaveBeenCalledWith(A, expect.any(String));
    expect(copyWithout.reading).toEqual({ state: 'told', holds: holds() });
    expect(copyWithout.choice).toEqual({
      kinds: ['scripts', 'thumbnails', 'programs'],
      pictures: [],
    });
  });

  it('does not open for a file that is no PDF, nor where the line at the foot is taken', async () => {
    await copyWithout.ask('c'.repeat(64));
    expect(copyWithout.asking).toBeNull();
    line.dialogs.working = 'Something else';
    await copyWithout.ask(A);
    expect(copyWithout.asking).toBeNull();
    expect(api.holds).not.toHaveBeenCalled();
  });

  it('says that the file could not be read, in the words the core gave', async () => {
    api.holds.mockRejectedValue({
      kind: 'locked',
      message: 'The PDF is locked, and cannot be read.',
    });
    await copyWithout.ask(A);
    expect(copyWithout.reading).toEqual({
      state: 'failed',
      message: 'The PDF is locked, and cannot be read.',
    });
  });

  it('ticks and unticks kinds and pictures', async () => {
    await copyWithout.ask(A);
    copyWithout.toggle('scripts');
    copyWithout.toggle('comments');
    copyWithout.togglePicture('12 0');
    expect(copyWithout.choice).toEqual({
      kinds: ['thumbnails', 'programs', 'comments'],
      pictures: ['12 0'],
    });
    copyWithout.togglePicture('12 0');
    expect(copyWithout.choice.pictures).toEqual([]);
  });

  it('unfolds a kind, asking what it holds once, and folds it again', async () => {
    const comments = {
      kind: 'comments',
      things: [
        {
          what: 'note',
          name: null,
          text: 'A note',
          page: 2,
          place: { left: 0.1, top: 0.2, width: 0.1, height: 0.05 },
          to: null,
          depth: 0,
          bytes: null,
          picture: null,
        },
      ],
      total: 1,
    };
    api.things.mockResolvedValue(comments);
    await copyWithout.ask(A);
    await copyWithout.unfold('comments');
    expect(api.things).toHaveBeenCalledWith(A, 'comments', expect.any(String));
    expect(copyWithout.unfolded.comments).toEqual({ state: 'told', things: comments });
    await copyWithout.unfold('comments');
    expect(copyWithout.unfolded.comments).toBeUndefined();
  });

  it('shows the page a thing lies on with where it lies, and hides it pressed again', async () => {
    URL.createObjectURL ??= () => 'blob:page';
    URL.revokeObjectURL ??= () => {};
    await copyWithout.ask(A);
    const place = { left: 0.1, top: 0.2, width: 0.1, height: 0.05 };
    await copyWithout.showPage(2, place);
    expect(api.page).toHaveBeenCalledWith(A, 2, expect.any(Number));
    expect(copyWithout.shown).toMatchObject({ page: 2, place, failed: null });
    expect(copyWithout.shown?.url).toBeTruthy();
    // Another thing on the same page: the page is not drawn again.
    const other = { left: 0.5, top: 0.5, width: 0.1, height: 0.1 };
    await copyWithout.showPage(2, other);
    expect(api.page).toHaveBeenCalledTimes(1);
    expect(copyWithout.shown?.place).toEqual(other);
    await copyWithout.showPage(2, other);
    expect(copyWithout.shown).toBeNull();
  });

  it('closes the window and stops the reading', async () => {
    api.holds.mockImplementation(() => new Promise(() => {}));
    void copyWithout.ask(A);
    await Promise.resolve();
    await Promise.resolve();
    copyWithout.close();
    expect(copyWithout.asking).toBeNull();
    expect(api.stop).toHaveBeenCalledTimes(1);
  });

  it('makes the copy without what was chosen, says how far it has come at the foot, and shows it', async () => {
    const working: (string | null)[] = [];
    api.copy.mockImplementation(async () => {
      working.push(line.dialogs.working);
      api.progress?.({ done: 4, total: 627, page: 4 });
      working.push(line.dialogs.working);
      expect(line.dialogs.stop).toBeTypeOf('function');
      return copied();
    });
    await copyWithout.ask(A);
    copyWithout.togglePicture('12 0');
    copyWithout.toggle('comments');
    await copyWithout.make();

    expect(copyWithout.asking).toBeNull();
    expect(api.copy).toHaveBeenCalledWith(
      A,
      { kinds: ['scripts', 'thumbnails', 'programs', 'comments'], pictures: ['12 0'] },
      expect.any(String),
    );
    expect(working).toEqual([
      'Making a copy of “book.pdf”…',
      'Making a copy of “book.pdf”, page 5 of 627',
    ]);
    expect(line.dialogs.working).toBeNull();
    expect(line.dialogs.stop).toBeNull();
    expect(store.put).toHaveBeenCalledWith(copied().file);
    expect(said.shown).toHaveLength(1);
    expect(said.shown[0]).toMatchObject({ kind: 'ok', message: 'Made a copy: 84.0 MB → 80.0 MB' });
    said.shown[0].action?.run();
    expect(where.go).toHaveBeenCalledWith({ view: 'files', file: 'b'.repeat(64) });
  });

  it('makes nothing before the file is read', async () => {
    api.holds.mockImplementation(() => new Promise(() => {}));
    void copyWithout.ask(A);
    await Promise.resolve();
    await Promise.resolve();
    await copyWithout.make();
    expect(api.copy).not.toHaveBeenCalled();
  });

  it('tells of a failure, but not of a stop', async () => {
    api.copy.mockRejectedValue({ kind: 'invalid', message: 'No.' });
    await copyWithout.ask(A);
    await copyWithout.make();
    expect(said.failed).toEqual(['No copy of “book.pdf” could be made']);
    expect(line.dialogs.working).toBeNull();

    api.copy.mockRejectedValue({ kind: 'stopped', message: 'Stopped.' });
    await copyWithout.ask(A);
    await copyWithout.make();
    expect(said.failed).toHaveLength(1);
  });
});
