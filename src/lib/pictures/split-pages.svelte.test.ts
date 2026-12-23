import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileView, Fold } from '$lib/api/files';
import type { ImageFold, ImageSplit, ImageToSplit } from '$lib/api/splitting';

const api = vi.hoisted(() => ({
  folds: vi.fn(),
  split: vi.fn(),
  stop: vi.fn(async () => {}),
  progress: undefined as
    undefined | ((told: { done: number; total: number; page: number }) => void),
}));
vi.mock('$lib/api/splitting', () => ({
  notebookImageFolds: api.folds,
  notebookSplitImages: api.split,
}));
vi.mock('$lib/api/ocr', () => ({
  PICTURE_ENDINGS: ['png', 'jpg', 'jpeg'],
  ocrStop: api.stop,
  onProgress: async (_ticket: string, told: typeof api.progress) => {
    api.progress = told;
    return () => {};
  },
}));
const line = vi.hoisted(() => ({
  dialogs: { working: null as string | null, stop: null as (() => void) | null },
}));
vi.mock('$lib/references/references.svelte', () => line);
const said = vi.hoisted(() => ({
  shown: [] as {
    kind: string;
    message: string;
    detail?: string;
    more?: string[];
    ms?: number;
    action?: { label: string; run: () => void };
  }[],
  failed: [] as string[],
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: {
    show: (toast: (typeof said.shown)[number], ms?: number) => said.shown.push({ ...toast, ms }),
  },
  notifyError: (message: string) => said.failed.push(message),
}));
const opened = vi.hoisted(() => ({ notebook: null as unknown }));
vi.mock('$lib/notebook/tree/open.svelte', () => ({
  theSnippets: {
    open: async () => opened.notebook,
    get current() {
      return opened.notebook;
    },
  },
}));
// Show goes to what was made, in whatever shows the tree (`show.ts`).
const shown = vi.hoisted(() => ({ stacks: [] as string[] }));
vi.mock('./show', () => ({
  showMade: (_project: unknown, id: string) => shown.stacks.push(id),
}));

const { splitPages } = await import('./split-pages.svelte');
const { treeKeptNowhere } = await import('$lib/notebook/tree/snippets.svelte');

const hashOf = (n: number) => String(n).padStart(64, 'f');
const sure = (at: number): Fold => ({ at, confidence: 0.95, sure: true });
const folds = (specs: [number, number, number, Fold | null, number?][]): ImageFold[] =>
  specs.map(([n, width, height, fold, angle = 0]) => ({
    hash: hashOf(n),
    width,
    height,
    fold,
    angle,
  }));
const halfOf = (hash: string, name: string): FileView =>
  ({ hash, name, width: 1000, height: 1600, alt: '' }) as FileView;
const answers = (asked: ImageToSplit[]): ImageSplit[] =>
  asked.map((a, i) =>
    a.at === null
      ? {
          hash: a.hash,
          halves: null,
          straightened: halfOf(`${i}c`.padStart(64, 'c'), 'turned.jpg'),
        }
      : {
          hash: a.hash,
          halves: [
            halfOf(`${i}a`.padStart(64, 'a'), 'left.jpg'),
            halfOf(`${i}b`.padStart(64, 'b'), 'right.jpg'),
          ],
          straightened: null,
        },
  );

/** A notebook with a stack of the pages of a book: a cover, then two double pages and one the finder is not sure of. */
function withBook() {
  const nb = treeKeptNowhere();
  const ids = [1, 2, 3, 4].map((n) =>
    nb.addImageSnippet(
      { hash: hashOf(n), extension: 'jpg', name: `Book ${n}.jpg` },
      { name: n === 1 ? 'Cover' : `Page ${n}` },
    ),
  );
  const stack = nb.addStack({ name: 'Book' });
  nb.layInStack(stack, ids);
  opened.notebook = nb;
  return { nb, ids, stack };
}

const FOLDS = folds([
  [1, 1200, 1600, null],
  [2, 2400, 1600, sure(0.46)],
  [3, 2400, 1600, sure(0.48)],
  [4, 2400, 1600, { at: 0.5, confidence: 0.1, sure: false }],
]);

beforeEach(() => {
  splitPages.cancel();
  api.folds.mockReset();
  api.split.mockReset();
  api.stop.mockClear();
  api.progress = undefined;
  line.dialogs.working = null;
  line.dialogs.stop = null;
  said.shown = [];
  said.failed = [];
  shown.stacks = [];
});

describe('beginning', () => {
  it('looks for the folds, says so at the foot of the window with Stop, and shows the images with a mark where they are to be split', async () => {
    const { nb, stack, ids } = withBook();
    let told: string | null = null;
    api.folds.mockImplementation(async () => {
      told = line.dialogs.working;
      api.progress?.({ done: 2, total: 4, page: 2 });
      expect(line.dialogs.working).toBe('Looking for the folds in “Book”, image 3 of 4');
      expect(line.dialogs.stop).toBeTypeOf('function');
      return FOLDS;
    });
    await splitPages.ask(nb.project, [stack]);
    expect(told).toBe('Looking for the folds in “Book”, image 1 of 4');
    expect(api.folds).toHaveBeenCalledWith(
      ids.map((_, i) => hashOf(i + 1)),
      expect.any(String),
    );
    const now = splitPages.now!;
    expect(now.phase).toBe('choosing');
    expect(now.cards.map((c) => [c.name, c.split, c.unsure])).toEqual([
      ['Cover', false, false],
      ['Page 2', true, false],
      ['Page 3', true, false],
      ['Page 4', true, true],
    ]);
    expect(now.stackName).toBe('Book (pages)');
    expect([splitPages.splitCount, splitPages.unsureCount]).toEqual([3, 1]);
    // The line at the foot is gone with the work.
    expect([line.dialogs.working, line.dialogs.stop]).toEqual([null, null]);
  });

  it('is begun on images selected, with no name of a stack', async () => {
    const { nb, ids } = withBook();
    api.folds.mockResolvedValue(FOLDS);
    await splitPages.ask(nb.project, [ids[1], ids[2]]);
    expect(splitPages.now!.name).toBeNull();
    expect(splitPages.now!.stackName).toBe('Pages');
    expect(splitPages.now!.cards).toHaveLength(2);
  });

  it('is not begun for what has no image of pixels, nor while another is going on', async () => {
    const nb = treeKeptNowhere();
    const text = nb.addTextSnippet({ name: 'Words' });
    const drawing = nb.addImageSnippet({ hash: hashOf(1), extension: 'svg', name: 'owl.svg' });
    await splitPages.ask(nb.project, [text, drawing]);
    expect(splitPages.now).toBeNull();
    expect(api.folds).not.toHaveBeenCalled();
    const { nb: book, stack } = withBook();
    api.folds.mockResolvedValue(FOLDS);
    await splitPages.ask(book.project, [stack]);
    await splitPages.ask(book.project, [stack]);
    expect(api.folds).toHaveBeenCalledTimes(1);
  });

  it('is not begun where the looking is stopped or fails', async () => {
    const { nb, stack } = withBook();
    api.folds.mockRejectedValueOnce({ kind: 'stopped', message: 'stopped' });
    await splitPages.ask(nb.project, [stack]);
    expect(splitPages.now).toBeNull();
    expect(said.failed).toEqual([]);
    api.folds.mockRejectedValueOnce({ kind: 'invalid', message: 'no' });
    await splitPages.ask(nb.project, [stack]);
    expect(splitPages.now).toBeNull();
    expect(said.failed).toEqual(['The pages of “Book” could not be split']);
  });
});

describe('what is chosen', () => {
  async function begun() {
    const book = withBook();
    api.folds.mockResolvedValue(FOLDS);
    await splitPages.ask(book.nb.project, [book.stack]);
    return { ...book, now: splitPages.now! };
  }

  it('a press on the mark changes whether an image is split, and an image higher than wide can be made one to split', async () => {
    const { now } = await begun();
    splitPages.toggle(now.cards[0]);
    splitPages.toggle(now.cards[1]);
    expect(now.cards.map((c) => c.split)).toEqual([true, false, true, true]);
    expect(splitPages.splitCount).toBe(3);
  });

  it('puts a line by hand, which is then no more marked as not sure', async () => {
    const { now } = await begun();
    splitPages.place(now.cards[3], 0.52);
    expect([now.cards[3].at, now.cards[3].unsure, splitPages.unsureCount]).toEqual([
      0.52,
      false,
      0,
    ]);
    splitPages.place(now.cards[3], 9);
    expect(now.cards[3].at).toBe(0.98);
  });

  it('puts every line at the median of the folds found, with Same place for all', async () => {
    const { now } = await begun();
    splitPages.placeAlike();
    expect(now.cards.map((c) => c.at)).toEqual([0.5, 0.47, 0.47, 0.47]);
    expect(splitPages.unsureCount).toBe(0);
  });

  it('has the order of the pages and what is cut away for all', async () => {
    const { now } = await begun();
    splitPages.setLeftFirst(false);
    splitPages.setCut('little');
    expect([now.leftFirst, now.cut]).toEqual([false, 'little']);
  });

  it('shows an image large and steps to the one before and the one after, to the ends and no further', async () => {
    const { now, ids } = await begun();
    splitPages.showLarge(ids[1]);
    expect(now.large).toBe(ids[1]);
    splitPages.stepLarge(1);
    expect(now.large).toBe(ids[2]);
    splitPages.stepLarge(-1);
    splitPages.stepLarge(-1);
    expect(now.large).toBe(ids[0]);
    splitPages.stepLarge(-1);
    expect(now.large).toBe(ids[0]);
    splitPages.showLarge(null);
    expect(now.large).toBeNull();
  });

  it('is left with Cancel, and nothing was made', async () => {
    const { nb, now } = await begun();
    splitPages.cancel();
    expect(splitPages.now).toBeNull();
    expect(nb.stacks.size).toBe(1);
    expect(now.phase).toBe('choosing');
  });
});

describe('splitting', () => {
  async function begun(setting?: () => void) {
    const book = withBook();
    api.folds.mockResolvedValue(FOLDS);
    await splitPages.ask(book.nb.project, [book.stack]);
    setting?.();
    return book;
  }

  it('asks the core for the images to be split, with the order and the strip, and makes the new stack beside the old, in order', async () => {
    const { nb, stack } = await begun(() => {
      splitPages.setLeftFirst(false);
      splitPages.setCut('more');
      splitPages.place(splitPages.now!.cards[1], 0.45);
    });
    api.split.mockImplementation(async (asked: ImageToSplit[]) => {
      expect(line.dialogs.working).toBe('Splitting the pages of “Book”, image 1 of 3');
      api.progress?.({ done: 1, total: 3, page: 1 });
      expect(line.dialogs.working).toBe('Splitting the pages of “Book”, image 2 of 3');
      return answers(asked);
    });
    await splitPages.split();
    expect(api.split).toHaveBeenCalledWith(
      [
        { hash: hashOf(2), at: 0.45, angle: 0 },
        { hash: hashOf(3), at: 0.48, angle: 0 },
        { hash: hashOf(4), at: 0.5, angle: 0 },
      ],
      false,
      0.02,
      expect.any(String),
    );
    expect(splitPages.now).toBeNull();
    const made = [...nb.stacks.values()].find((s) => s.name === 'Book (pages)')!;
    expect(made.snippets.map((id) => nb.snippet(id)!.name)).toEqual([
      'Cover',
      'Page 2 1',
      'Page 2 2',
      'Page 3 1',
      'Page 3 2',
      'Page 4 1',
      'Page 4 2',
    ]);
    // The old stack is as it was.
    expect(nb.stacks.get(stack)!.snippets).toHaveLength(4);
    expect(said.shown).toHaveLength(1);
    expect(said.shown[0].message).toBe('7 pages are made, under a new element');
    expect(said.shown[0].more).toBeUndefined();
    said.shown[0].action!.run();
    expect(shown.stacks).toEqual([made.id]);
    // One step of undo takes it away.
    nb.undo();
    expect([...nb.stacks.values()].map((s) => s.name)).toEqual(['Book']);
  });

  it('says how many could not be split, and that they lie in the new stack whole', async () => {
    const { nb } = await begun();
    api.split.mockImplementation(async (asked: ImageToSplit[]) =>
      answers(asked).map((a, i) => (i === 1 ? { ...a, halves: null } : a)),
    );
    await splitPages.split();
    expect(said.shown[0].message).toBe('6 pages are made, under a new element');
    // In a line of its own, and the message stays until it is dismissed.
    expect(said.shown[0].more).toEqual(['One image could not be split, and lies in it whole.']);
    expect(said.shown[0].ms).toBe(0);
    const made = [...nb.stacks.values()].find((s) => s.name === 'Book (pages)')!;
    expect(made.snippets).toHaveLength(6);
  });

  it('keeps nothing where it is stopped, and the view is as it was', async () => {
    const { nb } = await begun(() => splitPages.setCut('little'));
    api.split.mockRejectedValue({ kind: 'stopped', message: 'stopped' });
    await splitPages.split();
    expect(splitPages.now!.phase).toBe('choosing');
    expect(splitPages.now!.cut).toBe('little');
    expect(splitPages.splitCount).toBe(3);
    expect(nb.stacks.size).toBe(1);
    expect(said.shown).toEqual([]);
    expect(said.failed).toEqual([]);
    // The line at the foot is gone, and it can be done again.
    expect(line.dialogs.working).toBeNull();
    api.split.mockImplementation(async (asked: ImageToSplit[]) => answers(asked));
    await splitPages.split();
    expect(splitPages.now).toBeNull();
    expect(nb.stacks.size).toBe(2);
  });

  it('says so where it fails, and the view stays', async () => {
    await begun();
    api.split.mockRejectedValue({ kind: 'invalid', message: 'no' });
    await splitPages.split();
    expect(said.failed).toEqual(['The pages of “Book” could not be split']);
    expect(splitPages.now!.phase).toBe('choosing');
  });

  it('is not begun with nothing to split', async () => {
    await begun(() => splitPages.now!.cards.forEach((c) => (c.split = false)));
    await splitPages.split();
    expect(api.split).not.toHaveBeenCalled();
    expect(splitPages.now!.phase).toBe('choosing');
  });

  it('is stopped from the foot of the window, and Cancel while it goes on stops it and leaves the view', async () => {
    await begun();
    let release: (v: ImageSplit[]) => void = () => {};
    api.split.mockImplementation(() => new Promise<ImageSplit[]>((r) => (release = r)));
    const going = splitPages.split();
    await Promise.resolve();
    expect(splitPages.now!.phase).toBe('splitting');
    line.dialogs.stop!();
    expect(api.stop).toHaveBeenCalledTimes(1);
    splitPages.cancel();
    expect(api.stop).toHaveBeenCalledTimes(2);
    expect(splitPages.now!.phase).toBe('splitting');
    release([]);
    await going;
  });
});

describe('stopped while the folds are looked for', () => {
  it('ends all of it', async () => {
    const { nb, stack } = withBook();
    let release: (v: ImageFold[]) => void = () => {};
    api.folds.mockImplementation(() => new Promise<ImageFold[]>((r) => (release = r)));
    const going = splitPages.ask(nb.project, [stack]);
    await Promise.resolve();
    expect(splitPages.now!.phase).toBe('looking');
    splitPages.cancel();
    expect(splitPages.now).toBeNull();
    expect(api.stop).toHaveBeenCalledTimes(1);
    release(FOLDS);
    await going;
    expect(splitPages.now).toBeNull();
  });
});

describe('straightening each page', () => {
  /** A cover the finder found crooked, and three double pages, two of them crooked. */
  const CROOKED = folds([
    [1, 1200, 1600, null, 12],
    [2, 2400, 1600, sure(0.46), -32],
    [3, 2400, 1600, sure(0.48), 0],
    [4, 2400, 1600, sure(0.5), 21],
  ]);

  async function begun() {
    const book = withBook();
    api.folds.mockResolvedValue(CROOKED);
    await splitPages.ask(book.nb.project, [book.stack]);
    return book;
  }

  it('is on at first, the angle found for each image being its own', async () => {
    await begun();
    const now = splitPages.now!;
    expect(now.straighten).toBe(true);
    expect(now.cards.map((c) => [c.angle, c.own])).toEqual([
      [12, null],
      [-32, null],
      [0, null],
      [21, null],
    ]);
  });

  it('gives the core the angle of each image to be split, and has the one not split straightened alone', async () => {
    const { nb } = await begun();
    api.split.mockImplementation(async (asked: ImageToSplit[]) => answers(asked));
    await splitPages.split();
    expect(api.split).toHaveBeenCalledWith(
      [
        { hash: hashOf(1), at: null, angle: 12 },
        { hash: hashOf(2), at: 0.46, angle: -32 },
        { hash: hashOf(3), at: 0.48, angle: 0 },
        { hash: hashOf(4), at: 0.5, angle: 21 },
      ],
      true,
      0,
      expect.any(String),
    );
    const made = [...nb.stacks.values()].find((s) => s.name === 'Book (pages)')!;
    // The cover is the file the core made of it, not the file it was.
    const cover = nb.snippet(made.snippets[0])!;
    expect(cover.name).toBe('Cover');
    expect(cover.image!.hash).not.toBe(hashOf(1));
    expect(made.snippets).toHaveLength(7);
    // The line at the foot tells of the images the core was asked about.
    expect(said.shown[0].message).toBe('7 pages are made, under a new element');
  });

  it('leaves the images as they lie, with no angle asked, where it is off', async () => {
    const { nb } = await begun();
    splitPages.setStraighten(false);
    api.split.mockImplementation(async (asked: ImageToSplit[]) => answers(asked));
    await splitPages.split();
    expect(api.split).toHaveBeenCalledWith(
      [
        { hash: hashOf(2), at: 0.46, angle: 0 },
        { hash: hashOf(3), at: 0.48, angle: 0 },
        { hash: hashOf(4), at: 0.5, angle: 0 },
      ],
      true,
      0,
      expect.any(String),
    );
    const made = [...nb.stacks.values()].find((s) => s.name === 'Book (pages)')!;
    expect(nb.snippet(made.snippets[0])!.image!.hash).toBe(hashOf(1));
  });

  it('has the angle put by hand used whether it is on or off, and one by hand to nothing left as it lies', async () => {
    await begun();
    const now = splitPages.now!;
    splitPages.setStraighten(false);
    splitPages.setAngle(now.cards[2], 15);
    splitPages.setAngle(now.cards[1], 0);
    splitPages.setStraighten(true);
    api.split.mockImplementation(async (asked: ImageToSplit[]) => answers(asked));
    await splitPages.split();
    expect(api.split.mock.calls[0][0]).toEqual([
      { hash: hashOf(1), at: null, angle: 12 },
      { hash: hashOf(2), at: 0.46, angle: 0 },
      { hash: hashOf(3), at: 0.48, angle: 15 },
      { hash: hashOf(4), at: 0.5, angle: 21 },
    ]);
  });

  it('keeps an angle put by hand within ten degrees, and changes nothing while the core is at work', async () => {
    await begun();
    const now = splitPages.now!;
    splitPages.setAngle(now.cards[2], 400);
    expect(now.cards[2].own).toBe(100);
    now.phase = 'splitting';
    splitPages.setAngle(now.cards[2], 5);
    splitPages.setStraighten(false);
    expect([now.cards[2].own, now.straighten]).toEqual([100, true]);
    now.phase = 'choosing';
  });

  it('says how far it has come of the images the core is asked about', async () => {
    await begun();
    let told: string | null = null;
    api.split.mockImplementation(async (asked: ImageToSplit[]) => {
      told = line.dialogs.working;
      return answers(asked);
    });
    await splitPages.split();
    expect(told).toBe('Splitting the pages of “Book”, image 1 of 4');
  });
});
