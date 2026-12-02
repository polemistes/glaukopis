import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from './tree/snippets.svelte';
import type { FileView } from '$lib/api/files';
import type { PdfPage, PdfPages } from '$lib/api/notebook';

const api = vi.hoisted(() => ({
  make: vi.fn(),
  facts: vi.fn(),
  stop: vi.fn(async () => {}),
  progress: undefined as
    undefined | ((told: { done: number; total: number; page: number }) => void),
}));
vi.mock('$lib/api/notebook', () => ({ notebookPdfPages: api.make }));
vi.mock('$lib/api/viewer', () => ({ fileFacts: api.facts }));
vi.mock('$lib/api/ocr', () => ({
  ocrStop: api.stop,
  onProgress: async (_ticket: string, told: typeof api.progress) => {
    api.progress = told;
    return () => {};
  },
}));
const store = vi.hoisted(() => ({
  files: new Map<string, unknown>(),
}));
vi.mock('$lib/files/store.svelte', () => ({
  files: {
    get: (hash: string) => store.files.get(hash),
    load: async () => {},
    reload: async () => {},
  },
}));
const line = vi.hoisted(() => ({
  dialogs: { working: null as string | null, stop: null as (() => void) | null },
}));
vi.mock('$lib/library/references.svelte', () => line);
const where = vi.hoisted(() => ({
  router: { route: { view: 'files' } as { view: string }, go: vi.fn() },
}));
vi.mock('$lib/state/router.svelte', () => where);
const said = vi.hoisted(() => ({
  shown: [] as {
    kind: string;
    message: string;
    detail?: string;
    action?: { label: string; run: () => void };
  }[],
  failed: [] as string[],
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: (toast: (typeof said.shown)[number]) => said.shown.push(toast) },
  notifyError: (message: string) => said.failed.push(message),
}));
const opened = vi.hoisted(() => ({ notebook: null as unknown }));
vi.mock('./tree/open.svelte', () => ({ theSnippets: { open: async () => opened.notebook } }));
const view = vi.hoisted(() => ({
  box: null as string | null,
  stack: null as { stack: string | null; box: string | null | undefined } | null,
}));
vi.mock('./page-view.svelte', () => ({
  pageView: {
    get box() {
      return view.box;
    },
    setStack: (stack: string | null, box?: string | null) => (view.stack = { stack, box }),
  },
}));

const { boxForPages, canMakePages, pagesItems, pdfPages, settingsOf, FIRST_CHOICES, showStack } =
  await import('./pdf-pages.svelte');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { right } = await import('./right.svelte');

const A = 'a'.repeat(64);

const picture = (n: number): PdfPage => {
  const file = {
    hash: String(n).padStart(64, 'e'),
    name: `Book ${n}.jpg`,
    path: '',
    kind: 'picture',
    size: 1,
    exists: true,
    folder: null,
    origin: null,
    added: '',
    width: 10,
    height: 10,
    alt: '',
    madeFrom: null,
    bookmarks: [],
    references: [],
  } as FileView;
  return {
    number: n,
    label: null,
    taken: { file, shown: file, time: null, taken: null, place: null },
    own: true,
    words: null,
  };
};
const pages = (count: number, leftOut: number[] = []): PdfPages => ({
  pages: Array.from({ length: count }, (_, i) => picture(i + 1)),
  leftOut,
});

describe('which pages and at what resolution', () => {
  it('every page, or those from the first to the last, whichever way round, held within the file', () => {
    expect(settingsOf(FIRST_CHOICES, 24)).toEqual({ dpi: 300, first: 1, last: 24 });
    expect(settingsOf({ all: false, from: 5, to: 9, dpi: 150 }, 24)).toEqual({
      dpi: 150,
      first: 5,
      last: 9,
    });
    expect(settingsOf({ all: false, from: 9, to: 5, dpi: 400 }, 24)).toEqual({
      dpi: 400,
      first: 5,
      last: 9,
    });
    expect(settingsOf({ all: false, from: 0, to: 99, dpi: 200 }, 24)).toEqual({
      dpi: 200,
      first: 1,
      last: 24,
    });
    expect(settingsOf({ all: false, from: Number.NaN, to: 3, dpi: 300 }, 24)).toEqual({
      dpi: 300,
      first: 1,
      last: 3,
    });
  });
});

describe('where Pages to Snippets is offered', () => {
  it('for one PDF, and for nothing else', () => {
    expect(canMakePages([{ hash: A, extension: 'pdf' }])).toBe(true);
    expect(canMakePages([{ hash: A, extension: 'PDF' }])).toBe(true);
    expect(canMakePages([{ hash: A, extension: 'png' }])).toBe(false);
    expect(canMakePages([{ hash: A }])).toBe(false);
    expect(
      canMakePages([
        { hash: A, extension: 'pdf' },
        { hash: A, extension: 'pdf' },
      ]),
    ).toBe(false);
    expect(canMakePages([])).toBe(false);
    expect(
      pagesItems([{ hash: A, extension: 'pdf' }]).map((i) => ('label' in i ? i.label : '')),
    ).toEqual(['Pages to Snippets…']);
    expect(pagesItems([{ hash: A, extension: 'jpg' }])).toEqual([]);
  });
});

describe('the box the stack is made in', () => {
  it('the box in view where Snippets is open and shows one, else the box that receives', () => {
    const nb = treeKeptNowhere();
    const plates = nb.addBox('Plates');
    const inbox = nb.addBox('Inbox');
    nb.receiveIn(inbox);
    where.router.route = { view: 'files' };
    view.box = plates;
    expect(boxForPages(nb)).toBe(inbox);
    where.router.route = { view: 'notebook' };
    expect(boxForPages(nb)).toBe(plates);
    // All snippets in view, or a box gone: the one that receives.
    view.box = null;
    expect(boxForPages(nb)).toBe(inbox);
    view.box = 'gone';
    expect(boxForPages(nb)).toBe('first');
  });
});

describe('the dialog and the making', () => {
  beforeEach(() => {
    store.files.clear();
    store.files.set(A, {
      hash: A,
      name: 'Book.pdf',
      kind: 'pdf',
      exists: true,
      references: [],
    });
    store.files.set('c'.repeat(64), { name: 'plate.png', kind: 'picture', exists: true });
    for (const mock of [api.make, api.facts, api.stop, where.router.go]) mock.mockClear();
    api.facts.mockResolvedValue({ pages: 24 });
    api.make.mockResolvedValue(pages(3));
    line.dialogs.working = null;
    line.dialogs.stop = null;
    said.shown = [];
    said.failed = [];
    where.router.route = { view: 'files' };
    view.box = null;
    view.stack = null;
    opened.notebook = treeKeptNowhere();
    pdfPages.close();
  });

  it('opens for a PDF with the number of its pages, and for nothing else', async () => {
    await pdfPages.ask('c'.repeat(64));
    expect(pdfPages.asking).toBeNull();
    await pdfPages.ask('d'.repeat(64));
    expect(pdfPages.asking).toBeNull();
    const asked = pdfPages.ask(A);
    expect(pdfPages.asking).toBeNull();
    await asked;
    expect(pdfPages.asking).toEqual({ hash: A, name: 'Book.pdf', pages: 24 });
    expect(pdfPages.choices).toEqual({ all: true, from: 1, to: 24, dpi: 300 });
    pdfPages.close();
    expect(pdfPages.asking).toBeNull();
  });

  it('is not opened while other long work goes on', async () => {
    line.dialogs.working = 'Something';
    await pdfPages.ask(A);
    expect(pdfPages.asking).toBeNull();
  });

  it('says it where the pages cannot be counted, and does not open', async () => {
    api.facts.mockRejectedValue(new Error('locked'));
    await pdfPages.ask(A);
    expect(pdfPages.asking).toBeNull();
    expect(said.failed).toEqual([expect.stringContaining('Book.pdf')]);
  });

  it('makes the pictures as chosen, tells how far it has come in the line at the foot, and makes the stack', async () => {
    await pdfPages.ask(A);
    pdfPages.choices = { all: false, from: 3, to: 5, dpi: 200 };
    let during: string | null = null;
    api.make.mockImplementation(async () => {
      during = line.dialogs.working;
      api.progress?.({ done: 1, total: 3, page: 4 });
      expect(line.dialogs.working).toBe('Making pictures of the pages of “Book.pdf”, page 2 of 3');
      expect(line.dialogs.stop).toBeTypeOf('function');
      return pages(3);
    });
    await pdfPages.make();
    expect(api.make).toHaveBeenCalledWith(A, { dpi: 200, first: 3, last: 5 }, expect.any(String));
    expect(during).toBe('Making pictures of the pages of “Book.pdf”…');
    expect(line.dialogs.working).toBeNull();
    expect(line.dialogs.stop).toBeNull();
    expect(pdfPages.asking).toBeNull();
    const nb = opened.notebook as InstanceType<typeof SnippetTree>;
    expect(nb.stacks.size).toBe(1);
    const [stack] = [...nb.stacks.values()];
    expect(stack.name).toBe('Book');
    expect(stack.snippets.length).toBe(3);
    // Said, with Show, which opens Snippets at the stack.
    expect(said.shown).toHaveLength(1);
    expect(said.shown[0].message).toBe('A stack of 3 pages is made');
    expect(said.shown[0].detail).toBeUndefined();
    said.shown[0].action!.run();
    expect(right.take()).toEqual({ kind: 'stack', id: stack.id });
    expect(where.router.go).toHaveBeenCalledWith({ view: 'notebook' });
  });

  it('says the pages that could not be drawn', async () => {
    api.make.mockResolvedValue(pages(2, [3]));
    await pdfPages.ask(A);
    await pdfPages.make();
    expect(said.shown[0].message).toBe('A stack of 2 pages is made');
    expect(said.shown[0].detail).toBe('One page could not be drawn.');
  });

  it('is stopped by its ticket, and makes nothing', async () => {
    await pdfPages.ask(A);
    api.make.mockImplementation(async () => {
      line.dialogs.stop?.();
      throw Object.assign(new Error('stopped'), { kind: 'stopped', message: 'stopped' });
    });
    await pdfPages.make();
    expect(api.stop).toHaveBeenCalledTimes(1);
    expect(api.stop).toHaveBeenCalledWith(api.make.mock.calls[0][2]);
    expect(said.failed).toEqual([]);
    expect(said.shown).toEqual([]);
    expect((opened.notebook as InstanceType<typeof SnippetTree>).stacks.size).toBe(0);
    expect(line.dialogs.working).toBeNull();
  });

  it('says it where it fails, and leaves the line clear', async () => {
    await pdfPages.ask(A);
    api.make.mockRejectedValue({ kind: 'invalid', message: 'The PDF is locked' });
    await pdfPages.make();
    expect(said.failed).toEqual(['The pages of “Book.pdf” could not be made a stack']);
    expect(line.dialogs.working).toBeNull();
  });

  it('makes no stack where no page has a picture, and says so', async () => {
    api.make.mockResolvedValue(pages(0, [1, 2]));
    await pdfPages.ask(A);
    await pdfPages.make();
    expect(said.failed).toEqual(['The pages of “Book.pdf” could not be made a stack']);
    expect(said.shown).toEqual([]);
  });

  it('shows a stack at the right of the page, asked of it, the folder in view unchanged', () => {
    const nb = treeKeptNowhere();
    const box = nb.addBox('Plates');
    const stack = nb.transact(() => {
      const made = nb.addStack({ name: 'S', box });
      nb.layInStack(made, [nb.addTextSnippet({ box })]);
      return made;
    });
    showStack(nb, stack);
    expect(right.take()).toEqual({ kind: 'stack', id: stack });
    expect(view.stack).toBeNull();
  });
});
