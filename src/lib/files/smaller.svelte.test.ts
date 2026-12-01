import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileView, MadeSmaller, SmallerEstimate } from '$lib/api/files';

const api = vi.hoisted(() => ({
  estimate: vi.fn(),
  make: vi.fn(),
  stop: vi.fn(async () => {}),
  progress: undefined as
    undefined | ((told: { done: number; total: number; page: number }) => void),
}));
vi.mock('$lib/api/files', () => ({
  filePdfSmallerEstimate: api.estimate,
  filePdfSmaller: api.make,
}));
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
vi.mock('$lib/files/store.svelte', () => ({
  files: { get: (hash: string) => store.files.get(hash), put: store.put, load: async () => {} },
}));
const line = vi.hoisted(() => ({
  dialogs: { working: null as string | null, stop: null as (() => void) | null },
}));
vi.mock('$lib/library/references.svelte', () => line);
vi.mock('$lib/state/library.svelte', () => ({ library: { reload: vi.fn() } }));
const where = vi.hoisted(() => ({ go: vi.fn() }));
vi.mock('$lib/state/router.svelte', () => ({ router: where }));
const said = vi.hoisted(() => ({
  shown: [] as {
    kind: string;
    message: string;
    detail?: string;
    action?: { label: string; run: () => void };
  }[],
  told: [] as string[],
  failed: [] as string[],
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: (toast: (typeof said.shown)[number]) => said.shown.push(toast) },
  notify: (message: string) => said.told.push(message),
  notifyError: (message: string) => said.failed.push(message),
}));

const {
  ESTIMATE_AFTER_MS,
  FIRST_CHOICES,
  canMakeSmaller,
  sayEstimate,
  settingsOf,
  smallerItems,
  smallerPdf,
} = await import('./smaller.svelte');

const A = 'a'.repeat(64);
const MB = 1024 * 1024;

const estimate = (about: number, images = 40): SmallerEstimate => ({
  before: 48 * MB,
  about,
  images,
});

const view = (hash: string, references: unknown[] = []) =>
  ({ hash, name: 'scan (smaller).pdf', references }) as unknown as FileView;

function made(over: Partial<MadeSmaller> = {}): MadeSmaller {
  return {
    file: view('b'.repeat(64)),
    new: true,
    before: 48 * MB,
    after: 6 * MB,
    images: 40,
    changed: 38,
    leftAsTheyAre: 2,
    ...over,
  };
}

describe('what a PDF is made smaller by', () => {
  it('is what the dialog chooses, as the core is asked', () => {
    expect(settingsOf(FIRST_CHOICES)).toEqual({ dpi: 300, quality: 70, colour: 'asItIs' });
    expect(settingsOf({ resolution: 'asItIs', quality: 'high', colour: 'grey' })).toEqual({
      dpi: null,
      quality: 85,
      colour: 'grey',
    });
    expect(settingsOf({ resolution: '150', quality: 'low', colour: 'blackAndWhite' })).toEqual({
      dpi: 150,
      quality: 50,
      colour: 'blackAndWhite',
    });
  });

  it('is offered for one PDF, and for nothing else', () => {
    expect(canMakeSmaller([{ hash: A, extension: 'pdf' }])).toBe(true);
    expect(canMakeSmaller([{ hash: A, extension: 'PDF' }])).toBe(true);
    expect(canMakeSmaller([{ hash: A, extension: 'png' }])).toBe(false);
    expect(canMakeSmaller([{ hash: A }])).toBe(false);
    expect(
      canMakeSmaller([
        { hash: A, extension: 'pdf' },
        { hash: A, extension: 'pdf' },
      ]),
    ).toBe(false);
    expect(canMakeSmaller([])).toBe(false);
    expect(
      smallerItems([{ hash: A, extension: 'pdf' }]).map((i) => ('label' in i ? i.label : '')),
    ).toEqual(['Make smaller…']);
    expect(smallerItems([{ hash: A, extension: 'jpg' }])).toEqual([]);
  });

  it('is said before it is made, in the words of what it comes to', () => {
    expect(sayEstimate(estimate(6 * MB))).toBe('About 48.0 MB → 6.0 MB');
    expect(sayEstimate(estimate(0, 0))).toBe('It has no images.');
    // A saving of a few in a hundred is none.
    expect(sayEstimate(estimate(47.5 * MB))).toBe('Nothing would come out smaller.');
  });
});

describe('the dialog and the making', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    store.files.clear();
    store.files.set(A, { name: 'scan.pdf', kind: 'pdf', exists: true });
    store.files.set('c'.repeat(64), { name: 'plate.png', kind: 'picture', exists: true });
    for (const mock of [api.estimate, api.make, api.stop, store.put, where.go]) mock.mockClear();
    api.estimate.mockResolvedValue(estimate(6 * MB));
    api.make.mockResolvedValue(made());
    line.dialogs.working = null;
    line.dialogs.stop = null;
    said.shown = [];
    said.told = [];
    said.failed = [];
    smallerPdf.close();
  });
  afterEach(() => {
    smallerPdf.close();
    vi.useRealTimers();
  });

  it('opens for a PDF with the first choices, and asks at once what they come to', async () => {
    await smallerPdf.ask(A);
    expect(smallerPdf.asking).toEqual({ hash: A, name: 'scan.pdf' });
    expect(smallerPdf.choices).toEqual(FIRST_CHOICES);
    expect(smallerPdf.estimating).toEqual({ state: 'trying' });
    await vi.advanceTimersByTimeAsync(0);
    expect(api.estimate).toHaveBeenCalledWith(
      A,
      { dpi: 300, quality: 70, colour: 'asItIs' },
      expect.any(String),
    );
    expect(smallerPdf.estimating).toEqual({ state: 'told', estimate: estimate(6 * MB) });
  });

  it('does not open for a file that is no PDF, nor where the line at the foot is taken', async () => {
    await smallerPdf.ask('c'.repeat(64));
    expect(smallerPdf.asking).toBeNull();
    await smallerPdf.ask('d'.repeat(64));
    expect(smallerPdf.asking).toBeNull();
    line.dialogs.working = 'Something else';
    await smallerPdf.ask(A);
    expect(smallerPdf.asking).toBeNull();
  });

  it('asks again a moment after the last change, and the one before is stopped and not shown', async () => {
    let first: (value: SmallerEstimate) => void = () => {};
    api.estimate.mockImplementationOnce(
      () => new Promise<SmallerEstimate>((resolve) => (first = resolve)),
    );
    await smallerPdf.ask(A);
    await vi.advanceTimersByTimeAsync(0);
    const firstTicket = api.estimate.mock.calls[0][2];

    smallerPdf.choose({ resolution: '200' });
    await vi.advanceTimersByTimeAsync(ESTIMATE_AFTER_MS / 2);
    smallerPdf.choose({ quality: 'low' });
    expect(api.stop).toHaveBeenCalledWith(firstTicket);
    // Not asked while the choices are still changing.
    await vi.advanceTimersByTimeAsync(ESTIMATE_AFTER_MS - 1);
    expect(api.estimate).toHaveBeenCalledTimes(1);
    api.estimate.mockResolvedValue(estimate(3 * MB));
    await vi.advanceTimersByTimeAsync(1);
    expect(api.estimate).toHaveBeenCalledTimes(2);
    expect(api.estimate.mock.calls[1][1]).toEqual({ dpi: 200, quality: 50, colour: 'asItIs' });
    expect(smallerPdf.estimating).toEqual({ state: 'told', estimate: estimate(3 * MB) });

    // What the first told, late, is not what the choices come to now.
    first(estimate(47 * MB));
    await vi.advanceTimersByTimeAsync(0);
    expect(smallerPdf.estimating).toEqual({ state: 'told', estimate: estimate(3 * MB) });
  });

  it('says that it could not be told, in the words the core gave', async () => {
    api.estimate.mockRejectedValue({ kind: 'invalid', message: 'The PDF is locked.' });
    await smallerPdf.ask(A);
    await vi.advanceTimersByTimeAsync(0);
    expect(smallerPdf.estimating).toEqual({ state: 'failed', message: 'The PDF is locked.' });
  });

  it('closes the dialog and stops what it was asking', async () => {
    api.estimate.mockImplementation(() => new Promise(() => {}));
    await smallerPdf.ask(A);
    await vi.advanceTimersByTimeAsync(0);
    smallerPdf.close();
    expect(smallerPdf.asking).toBeNull();
    expect(api.stop).toHaveBeenCalledTimes(1);
  });

  it('makes the PDF smaller with what was chosen, says how far it has come at the foot, and tells how much smaller', async () => {
    let working: (string | null)[] = [];
    api.make.mockImplementation(async () => {
      working.push(line.dialogs.working);
      api.progress?.({ done: 4, total: 40, page: 4 });
      working.push(line.dialogs.working);
      expect(line.dialogs.stop).toBeTypeOf('function');
      return made();
    });
    await smallerPdf.ask(A);
    smallerPdf.choose({ resolution: '150', colour: 'grey' });
    await smallerPdf.make();

    expect(smallerPdf.asking).toBeNull();
    expect(api.make).toHaveBeenCalledWith(
      A,
      { dpi: 150, quality: 70, colour: 'grey' },
      expect.any(String),
    );
    expect(working).toEqual([
      'Making “scan.pdf” smaller…',
      'Making “scan.pdf” smaller, image 5 of 40',
    ]);
    expect(line.dialogs.working).toBeNull();
    expect(line.dialogs.stop).toBeNull();
    expect(store.put).toHaveBeenCalledWith(made().file);
    expect(said.shown).toHaveLength(1);
    expect(said.shown[0]).toMatchObject({
      kind: 'ok',
      message: 'Made smaller: 48.0 MB → 6.0 MB',
      detail: '2 images were left as they were',
    });
    said.shown[0].action?.run();
    expect(where.go).toHaveBeenCalledWith({ view: 'files', file: 'b'.repeat(64) });
  });

  it('tells nothing of images left as they were where none were', async () => {
    api.make.mockResolvedValue(made({ leftAsTheyAre: 0 }));
    await smallerPdf.ask(A);
    await smallerPdf.make();
    expect(said.shown[0].detail).toBeUndefined();
  });

  it('says when nothing could be made smaller, and keeps nothing', async () => {
    api.make.mockResolvedValue(made({ file: null, after: 48 * MB, changed: 0 }));
    await smallerPdf.ask(A);
    await smallerPdf.make();
    expect(said.told).toEqual(['Nothing in “scan.pdf” could be made smaller']);
    expect(store.put).not.toHaveBeenCalled();
    expect(said.shown).toEqual([]);
  });

  it('tells of a failure, but not of a stop', async () => {
    api.make.mockRejectedValue({ kind: 'invalid', message: 'No.' });
    await smallerPdf.ask(A);
    await smallerPdf.make();
    expect(said.failed).toEqual(['“scan.pdf” could not be made smaller']);
    expect(line.dialogs.working).toBeNull();

    api.make.mockRejectedValue({ kind: 'stopped', message: 'Stopped.' });
    await smallerPdf.ask(A);
    await smallerPdf.make();
    expect(said.failed).toHaveLength(1);
    expect(line.dialogs.working).toBeNull();
  });
});
