import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PageOf } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { toasts } from '$lib/ui/toast.svelte';

const api = vi.hoisted(() => ({
  log: [] as string[],
  make: vi.fn(),
  stop: vi.fn(),
  drawn: vi.fn(),
  bookletDrawn: vi.fn(),
  pdf: vi.fn(),
  exported: vi.fn(),
  exportStop: vi.fn(),
  printPages: vi.fn(),
  pagesRequest: vi.fn(),
  request: vi.fn(),
  choiceRead: vi.fn(),
  carry: vi.fn(),
  maps: vi.fn(),
}));

vi.mock('$lib/api/pages', () => ({
  pagesMake: api.make,
  pagesStop: api.stop,
  pagesDrawn: api.drawn,
  pagesBookletDrawn: api.bookletDrawn,
  pagesPdf: api.pdf,
  pagesMaps: api.maps,
}));
vi.mock('$lib/api/documents', () => ({
  documentExport: api.exported,
  documentExportStop: api.exportStop,
}));
vi.mock('$lib/document/documents.svelte', () => ({
  documentRequest: api.request,
  documents: { choiceRead: api.choiceRead },
}));
vi.mock('$lib/document/carrying-fonts', () => ({ carryFonts: api.carry, fontsTold: () => [] }));
vi.mock('$lib/pages', async (original) => ({
  ...(await original<object>()),
  pagesRequest: api.pagesRequest,
}));
vi.mock('$lib/files/print-pages', async (original) => ({
  ...(await original<typeof import('$lib/files/print-pages')>()),
  printPages: api.printPages,
}));

const {
  PRINT_BATCH,
  claimPrinting,
  exportDocument,
  printBookletSides,
  printDocument,
  printKey,
  printMadePages,
  releasePrinting,
  requestOf,
} = await import('./document');
const { shortUi } = await import('./short.svelte');

const project = { node: () => ({ title: 'Iliad' }) } as unknown as Project;

/** So many pages as they were made, each of this size in points. */
const pagesOf = (count: number, width = 300, height = 400): PageOf[] =>
  Array.from({ length: count }, (_, i) => ({ stamp: i, width, height, label: String(i + 1) }));
const made = (pages: PageOf[]) => ({ pages, single: false, trouble: [] });
const numbers = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

let urls = 0;
let revoked: string[] = [];

beforeEach(() => {
  api.log = [];
  urls = 0;
  revoked = [];
  URL.createObjectURL = () => `blob:page-${++urls}`;
  URL.revokeObjectURL = (url: string) => void revoked.push(url);
  for (const toast of [...toasts.list]) toasts.dismiss(toast.id);
  api.choiceRead.mockReset().mockResolvedValue({});
  api.request.mockReset().mockResolvedValue({ document: {}, key: 'p1' });
  api.pagesRequest.mockReset().mockImplementation(async (key: string) => ({ key }));
  api.make.mockReset().mockImplementation(async () => {
    api.log.push('make');
    return made(pagesOf(3));
  });
  api.stop.mockReset().mockImplementation(async (key: string) => void api.log.push(`stop ${key}`));
  api.drawn
    .mockReset()
    .mockImplementation(async (_key: string, asked: number[]) =>
      asked.map((number) => ({ number, stamp: 1, svg: '<svg></svg>' })),
    );
  api.bookletDrawn
    .mockReset()
    .mockImplementation(async (_key: string, _booklet: unknown, asked: number[]) =>
      asked.map((number) => ({ number, stamp: 1, svg: '<svg></svg>' })),
    );
  api.pdf.mockReset().mockImplementation(async () => void api.log.push('pdf'));
  api.exported
    .mockReset()
    .mockResolvedValue({ path: '/out.docx', also: [], warnings: [], missing: [] });
  api.exportStop.mockReset().mockResolvedValue(undefined);
  api.printPages.mockReset().mockImplementation(async () => void api.log.push('print'));
  api.maps
    .mockReset()
    .mockImplementation(async (_key: string, asked: number[]) =>
      asked.map((number) => ({ number, stamp: 1, left: false, boxes: [] })),
    );
});

describe('the pages that were made, printed', () => {
  it('are fetched a batch at a time and handed to the page together', async () => {
    const printed = await printMadePages('k', pagesOf(50), 'Iliad');
    expect(api.drawn.mock.calls).toEqual([
      ['k', numbers(1, PRINT_BATCH)],
      ['k', numbers(PRINT_BATCH + 1, 2 * PRINT_BATCH)],
      ['k', numbers(2 * PRINT_BATCH + 1, 50)],
    ]);
    expect(api.printPages).toHaveBeenCalledTimes(1);
    const [pages, name, options] = api.printPages.mock.calls[0];
    expect(pages).toHaveLength(50);
    expect(name).toBe('Iliad');
    expect(options).toEqual({ toFile: undefined });
    // Each has the size it was made with; the page takes the pictures over.
    expect(pages[0]).toEqual({ url: 'blob:page-1', width: 300, height: 400 });
    expect(revoked).toEqual([]);
    expect(printed).toEqual({ count: 50, width: 300, height: 400 });
  });

  it('go to a file where one is named', async () => {
    await printMadePages('k', pagesOf(1), 'Iliad', { toFile: '/tmp/out.pdf' });
    expect(api.printPages.mock.calls[0][2]).toEqual({ toFile: '/tmp/out.pdf' });
  });

  it('are counted in a notice that is gone when the printing is handed over', async () => {
    let during = -1;
    api.printPages.mockImplementationOnce(async () => void (during = toasts.list.length));
    let fetching = -1;
    api.drawn.mockImplementationOnce(async () => {
      fetching = toasts.list.length;
      return [{ number: 1, stamp: 1, svg: '<svg></svg>' }];
    });
    await printMadePages('k', pagesOf(1), 'Iliad');
    expect(fetching).toBe(1);
    expect(during).toBe(0);
    expect(toasts.list).toHaveLength(0);
  });

  it('are not printed with some of them missing, and what was fetched is let go of', async () => {
    api.drawn.mockImplementationOnce(async () => [{ number: 1, stamp: 1, svg: '<svg></svg>' }]);
    await expect(printMadePages('k', pagesOf(2), 'Iliad')).rejects.toThrow();
    api.drawn.mockRejectedValueOnce(new Error('no more'));
    await expect(printMadePages('k', pagesOf(2), 'Iliad')).rejects.toThrow('no more');
    expect(api.printPages).not.toHaveBeenCalled();
    expect(toasts.list).toHaveLength(0);
  });
});

describe('the sides of a booklet, printed', () => {
  const booklet = { paper: { width: 595.28, height: 841.89 }, moved: null };
  const told = { sheets: 15, width: 841.89, height: 595.28, smaller: 1, empty: 2, moved: 0 };

  it('are every side in turn, on the sheet lying across, where the printer prints on both sides', async () => {
    const printed = await printBookletSides('k', booklet, told, 'both', 'Iliad', {
      toFile: '/tmp/booklet.pdf',
    });
    expect(api.bookletDrawn.mock.calls).toEqual([
      ['k', booklet, numbers(1, PRINT_BATCH)],
      ['k', booklet, numbers(PRINT_BATCH + 1, 30)],
    ]);
    const [pages, name, options] = api.printPages.mock.calls[0];
    expect(pages).toHaveLength(30);
    expect(pages[29]).toMatchObject({ width: 841.89, height: 595.28 });
    expect(name).toBe('Iliad');
    expect(options).toEqual({ toFile: '/tmp/booklet.pdf', paper: [841.89, 595.28] });
    expect(printed).toEqual({ count: 30, width: 841.89, height: 595.28 });
  });

  it('are the fronts of all sheets first, and then their backs', async () => {
    await printBookletSides('k', booklet, { ...told, sheets: 3 }, 'fronts', 'Iliad');
    await printBookletSides('k', booklet, { ...told, sheets: 3 }, 'backs', 'Iliad');
    expect(api.bookletDrawn.mock.calls.map((call) => call[2])).toEqual([
      [1, 3, 5],
      [2, 4, 6],
    ]);
    expect(api.printPages).toHaveBeenCalledTimes(2);
  });

  it('are fetched before the pages may be let go of, and the dialog opens after', async () => {
    const fetched = vi.fn(async () => void api.log.push('fetched'));
    await printBookletSides('k', booklet, told, 'backs', 'Iliad', { fetched });
    expect(api.log).toEqual(['fetched', 'print']);
  });
});

describe('the printing of documents', () => {
  it('is claimed by one at a time: a document is not printed while a booklet is', async () => {
    expect(claimPrinting()).toBe(true);
    expect(claimPrinting()).toBe(false);
    expect(await printDocument(project, 'p1', 'e1')).toBeNull();
    expect(api.make).not.toHaveBeenCalled();
    releasePrinting();
    expect(await printDocument(project, 'p1', 'e1')).not.toBeNull();
  });
});

describe('a document printed', () => {
  it('is made under a key of its own, printed, and let go of', async () => {
    const printed = await printDocument(project, 'p1', 'e1');
    expect(printKey('p1')).toBe('p1-print');
    expect(api.pagesRequest.mock.calls).toEqual([['p1-print', project, 'e1']]);
    expect(api.make.mock.calls).toEqual([[{ key: 'p1-print' }]]);
    expect(api.printPages.mock.calls[0][1]).toBe('Iliad');
    expect(printed).toEqual({ count: 3, width: 300, height: 400 });
    // The core is let go of before the dialog may open and stay open.
    expect(api.log).toEqual(['make', 'stop p1-print', 'print']);
    expect(toasts.list).toHaveLength(0);
  });

  it('says at once that the pages are being made', async () => {
    let said = '';
    api.make.mockImplementationOnce(async () => {
      said = toasts.list.map((toast) => toast.message).join('|');
      return made(pagesOf(1));
    });
    await printDocument(project, 'p1', 'e1');
    expect(said).toBe(t('project-print-setting'));
  });

  it('is let go of, and says why, where its pages cannot be made; and nothing is printed', async () => {
    api.make.mockRejectedValueOnce({ kind: 'failed', message: 'it could not be made' });
    expect(await printDocument(project, 'p1', 'e1')).toBeNull();
    expect(api.printPages).not.toHaveBeenCalled();
    expect(api.stop.mock.calls).toEqual([['p1-print']]);
    // The notice of the making is gone.
    expect(toasts.list.map((toast) => [toast.kind, toast.message])).toEqual([
      ['error', t('export-print-failed')],
    ]);
  });

  it('is let go of once only, where the printing fails after its pages were fetched', async () => {
    api.printPages.mockRejectedValueOnce(new Error('the dialog could not open'));
    expect(await printDocument(project, 'p1', 'e1')).toBeNull();
    expect(api.stop.mock.calls).toEqual([['p1-print']]);
    expect(toasts.list.map((toast) => toast.kind)).toEqual(['error']);
  });

  it('asks the core for nothing where its request cannot be made, and has nothing to let go of', async () => {
    api.pagesRequest.mockRejectedValueOnce(new Error('no type'));
    expect(await printDocument(project, 'p1', 'e1')).toBeNull();
    expect(api.make).not.toHaveBeenCalled();
    expect(api.stop).not.toHaveBeenCalled();
    expect(toasts.list.map((toast) => toast.kind)).toEqual(['error']);
  });

  it('is never printed twice at once, and again when the first is over', async () => {
    let release: () => void = () => {};
    api.make.mockImplementationOnce(
      () => new Promise((done) => (release = () => done(made(pagesOf(1))))),
    );
    const first = printDocument(project, 'p1', 'e1');
    await vi.waitFor(() => expect(api.make).toHaveBeenCalledTimes(1));
    expect(await printDocument(project, 'p1', 'e1')).toBeNull();
    expect(api.make).toHaveBeenCalledTimes(1);
    release();
    expect(await first).not.toBeNull();
    expect(await printDocument(project, 'p1', 'e1')).not.toBeNull();
    expect(api.make).toHaveBeenCalledTimes(2);
  });

  it('asks first where boxes of its pages do not show all that is in them, and is printed all the same', async () => {
    api.make.mockImplementationOnce(async () => {
      api.log.push('make');
      const trouble = [{ kind: 'over', page: 2, box: 'a', lines: 3, others: 0, wide: false }];
      return { ...made(pagesOf(3)), trouble, called: { e2: 'Chapter 2' } };
    });
    const printing = printDocument(project, 'p1', 'e1', { side: 's1' });
    await vi.waitFor(() => expect(shortUi.asked).not.toBeNull());
    expect(api.maps.mock.calls).toEqual([['p1-print', [2]]]);
    expect(shortUi.asked).toMatchObject({
      side: 's1',
      called: { e2: 'Chapter 2' },
      short: [{ page: 2, box: 'a', lines: true }],
    });
    // Nothing is printed, and the pages are kept, while it is asked.
    expect(api.log).toEqual(['make']);
    shortUi.answer(true);
    expect(await printing).toEqual({ count: 3, width: 300, height: 400 });
    expect(api.log).toEqual(['make', 'stop p1-print', 'print']);
  });

  it('prints nothing where the writer does not print it all the same, and lets go of the pages', async () => {
    api.make.mockImplementationOnce(async () => {
      api.log.push('make');
      const trouble = [{ kind: 'over', page: 1, box: 'a', lines: 1, others: 0, wide: false }];
      return { ...made(pagesOf(3)), trouble };
    });
    const printing = printDocument(project, 'p1', 'e1');
    await vi.waitFor(() => expect(shortUi.asked).not.toBeNull());
    shortUi.answer(false);
    expect(await printing).toBeNull();
    expect(api.printPages).not.toHaveBeenCalled();
    expect(api.log).toEqual(['make', 'stop p1-print']);
    // And it can be printed again.
    expect(await printDocument(project, 'p1', 'e1')).not.toBeNull();
  });

  it('prints nothing of a document that has no pages', async () => {
    api.make.mockResolvedValueOnce(made([]));
    expect(await printDocument(project, 'p1', 'e1')).toBeNull();
    expect(api.drawn).not.toHaveBeenCalled();
    expect(api.stop.mock.calls).toEqual([['p1-print']]);
  });
});

describe('a document exported', () => {
  it('as a PDF is its pages written, with what there is to know of them but the boxes said before, and they are let go of', async () => {
    api.make.mockImplementationOnce(async () => {
      api.log.push('make');
      const trouble = [
        { kind: 'work', id: 'gone' },
        { kind: 'over', page: 1, box: 'a', lines: 1, others: 0, wide: false },
        { kind: 'picture', page: 2, name: 'A map', place: { element: null, steps: [] } },
      ];
      return { ...made(pagesOf(2)), trouble };
    });
    const done = await exportDocument(project, 'p1', 'e1', 'pdf', '/out.pdf');
    const key = api.pagesRequest.mock.calls[0][0];
    expect(key).not.toBe('p1-print');
    expect(api.pdf.mock.calls).toEqual([[key, '/out.pdf', undefined]]);
    expect(api.log).toEqual(['make', 'pdf', `stop ${key}`]);
    expect(done).toEqual({
      path: '/out.pdf',
      also: [],
      warnings: [
        t('pages-picture-gone', { page: '2', name: 'A map' }),
        t('pages-works-gone', { count: 1 }),
      ],
      missing: [],
    });
    expect(api.exported).not.toHaveBeenCalled();
  });

  it('as a PDF for a press is written of the pages made for it, which are kept by whoever made them', async () => {
    const made = {
      for: 'print' as const,
      press: { profile: { included: 'FOGRA39L_coated' }, blackOver: true },
      marks: { cut: true, folds: false },
    };
    await exportDocument(project, 'p1', 'e1', 'pdf', '/out.pdf', { made, key: 'k-export' });
    expect(api.pagesRequest.mock.calls[0][0]).toBe('k-export');
    expect(api.pdf.mock.calls).toEqual([['k-export', '/out.pdf', made]]);
    expect(api.stop).not.toHaveBeenCalled();
  });

  it('as a PDF writes nothing once it was stopped', async () => {
    const stop = new AbortController();
    api.make.mockImplementationOnce(async () => {
      stop.abort();
      return made(pagesOf(1));
    });
    await expect(
      exportDocument(project, 'p1', 'e1', 'pdf', '/out.pdf', { signal: stop.signal }),
    ).rejects.toThrow();
    expect(api.stop).toHaveBeenCalled();
    expect(api.pdf).not.toHaveBeenCalled();
  });

  it('as another kind of file is made of the document, and stopped by its ticket', async () => {
    const stop = new AbortController();
    api.exported.mockImplementationOnce(async () => {
      stop.abort();
      throw { kind: 'stopped', message: '' };
    });
    await expect(
      exportDocument(project, 'p1', 'e1', 'latex', '/out.tex', {
        biblatex: true,
        signal: stop.signal,
      }),
    ).rejects.toEqual({ kind: 'stopped', message: '' });
    const [, target, path, options, ticket] = api.exported.mock.calls[0];
    expect([target, path, options]).toEqual(['latex', '/out.tex', { biblatex: true }]);
    expect(api.exportStop.mock.calls).toEqual([[ticket]]);
    expect(api.make).not.toHaveBeenCalled();
  });

  it('for Word is made with the pages of the document where something of them was chosen, which are then let go of', async () => {
    api.exported.mockImplementationOnce(async () => {
      api.log.push('export');
      return { path: '/out.docx', also: [], warnings: [], missing: [] };
    });
    api.make.mockImplementationOnce(async () => {
      api.log.push('make');
      return made(pagesOf(2));
    });
    await exportDocument(project, 'p1', 'e1', 'docx', '/out.docx', { byPages: true });
    const key = api.pagesRequest.mock.calls[0][0];
    expect(api.exported.mock.calls[0][5]).toBe(key);
    expect(api.log).toEqual(['make', 'export', `stop ${key}`]);

    await exportDocument(project, 'p1', 'e1', 'docx', '/out.docx');
    expect(api.exported.mock.calls[1][5]).toBeUndefined();
    expect(api.pagesRequest).toHaveBeenCalledTimes(1);
  });
  it('is made from what its type and its styles are once they are read', async () => {
    const order: string[] = [];
    api.choiceRead.mockImplementationOnce(async () => void order.push('read'));
    api.request.mockImplementationOnce(async () => {
      order.push('request');
      return { document: {} };
    });
    await requestOf(project, 'p1', 'e1');
    expect(order).toEqual(['read', 'request']);
  });

  it('hands the kinds over by the names that the window has for them', async () => {
    const kind = (id: string, name: string) => ({ id, name, family: 'paragraph', basedOn: '' });
    api.request.mockResolvedValueOnce({
      key: 'p1',
      document: { kinds: [kind('line', '@editor-verse'), kind('k1', 'Letter')] },
      types: { e2: { kinds: [kind('quote', '@editor-quotation')] }, e3: { design: {} } },
      kindsWithin: { e2: { kinds: [kind('odd', '@editor-no-such-word')], said: {} } },
    });
    const { document, types, kindsWithin } = await requestOf(project, 'p1', 'e1');
    expect(document.kinds?.map(({ name }) => name)).toEqual(['Verse', 'Letter']);
    expect(types?.e2.kinds?.[0].name).toBe('Quotation');
    expect(types?.e3).toEqual({ design: {} });
    // A word that there is none of stays as it is said.
    expect(kindsWithin?.e2.kinds[0].name).toBe('@editor-no-such-word');
  });
});
