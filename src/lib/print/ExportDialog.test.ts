import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Booklet, Lack, PageOf } from '$lib/api/pages';

// The dialog is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);

const api = vi.hoisted(() => ({
  make: vi.fn(),
  lacks: vi.fn(),
  stop: vi.fn(),
  takeIn: vi.fn(),
  request: vi.fn(),
  save: vi.fn(),
  open: vi.fn(),
  filePath: vi.fn(),
  booklet: vi.fn(),
  paper: vi.fn(),
  maps: vi.fn(),
}));
vi.mock('$lib/api/pages', async (original) => ({
  ...(await original<object>()),
  pagesMake: api.make,
  pagesLacks: api.lacks,
  pagesStop: api.stop,
  pressProfileTakeIn: api.takeIn,
  pagesBooklet: api.booklet,
  pagesMaps: api.maps,
}));
vi.mock('$lib/api/printing', () => ({ printPaper: api.paper }));
vi.mock('$lib/api/files', async (original) => ({
  ...(await original<object>()),
  filePath: api.filePath,
}));
vi.mock('$lib/pages', async (original) => ({
  ...(await original<object>()),
  pagesRequest: api.request,
}));
vi.mock('$lib/document/carrying-fonts', () => ({ carryFonts: vi.fn() }));
vi.mock('@tauri-apps/plugin-dialog', () => ({ save: api.save, open: api.open }));

const { flushSync, mount, unmount, tick } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { asked: askedByScript, kindFor } = await import('./export.svelte');
const { default: ExportDialog } = await import('./ExportDialog.svelte');
const { kindsAside } = await import('./kinds-of-file.svelte');

const hash = 'd'.repeat(64);
const pages: PageOf[] = [
  { stamp: 1, width: 400, height: 600, label: '1', past: 8.5039 },
  { stamp: 2, width: 800, height: 600, label: '2', past: 8.5039, folds: [400] },
];
const lacks: Lack[] = [
  {
    page: 2,
    at: [10, 20, 30, 40],
    what: { kind: 'notSharp', dots: 143, file: null, name: 'sea.jpg' },
  },
  { page: 1, at: [0, 500, 400, 100], what: { kind: 'atTheEdge', sides: ['foot'], past: true } },
];

/** Lets what was asked of the core come back. */
async function settle() {
  for (let i = 0; i < 6; i++) {
    await tick();
    await Promise.resolve();
  }
  flushSync();
}

function press(target: HTMLElement, words: string) {
  const button = [...target.querySelectorAll('button')].find(
    (b) => b.textContent?.trim() === words,
  );
  if (!button) throw new Error(`no button “${words}”`);
  button.click();
  flushSync();
}

function choosePdf(target: HTMLElement) {
  const pdf = target.querySelector<HTMLInputElement>('.kinds input[value="pdf"]')!;
  pdf.checked = true;
  pdf.dispatchEvent(new Event('change', { bubbles: true }));
  flushSync();
}

function open(project: InstanceType<typeof Project>, make = vi.fn(), ongo = vi.fn()) {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  const target = document.createElement('div');
  document.body.append(target);
  const dialog = mount(ExportDialog, {
    target,
    props: { make, name: 'Iliad', pdf: { project, at: PROJECT, ongo }, onclose: () => {} },
  });
  flushSync();
  return { target, dialog, make, ongo };
}

beforeEach(() => {
  api.make.mockReset().mockResolvedValue({ pages, single: false, trouble: [] });
  api.maps.mockReset().mockResolvedValue([]);
  api.lacks.mockReset().mockResolvedValue(lacks);
  api.stop.mockReset().mockResolvedValue(undefined);
  api.request.mockReset().mockImplementation(async (key: string) => ({ key }));
  api.filePath.mockReset().mockImplementation(async (h: string) => `/library/${h}/Press.icc`);
  api.takeIn.mockReset().mockResolvedValue({
    hash,
    name: 'Press.icc',
    extension: 'icc',
    said: 'The printer’s own',
  });
  api.save.mockReset().mockResolvedValue(null);
  api.open.mockReset().mockResolvedValue('/from/the/printer/Press.icc');
  api.paper.mockReset().mockResolvedValue({ width: 612, height: 792 });
  api.booklet.mockReset().mockImplementation(async (_key: string, booklet: Booklet) => ({
    sheets: 1,
    width: Math.max(booklet.paper.width, booklet.paper.height),
    height: Math.min(booklet.paper.width, booklet.paper.height),
    smaller: 0.75,
    empty: 2,
    moved: 0,
  }));
});

it('opens at a PDF from the pages and at Word from elsewhere, else at the first that is made, and offers no kind that is left aside', () => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  let kinds: string[] = [];
  const at = (mode: string, targets?: ('pdf' | 'odt' | 'html')[]) => {
    const target = document.createElement('div');
    document.body.append(target);
    const props = {
      make: vi.fn(),
      name: 'Iliad',
      targets,
      begin: kindFor(mode),
      onclose: () => {},
    };
    const dialog = mount(ExportDialog, { target, props });
    flushSync();
    const chosen = [...target.querySelectorAll('.kind.chosen .name')].map((k) => k.textContent);
    const focused = (document.activeElement as HTMLInputElement).value;
    kinds = [...target.querySelectorAll<HTMLInputElement>('.kinds input')].map((k) => k.value);
    void unmount(dialog);
    target.remove();
    return [chosen, focused];
  };
  expect(at('pages')).toEqual([['PDF.pdf'], 'pdf']);
  expect(at('text')).toEqual([['Word.docx'], 'docx']);
  expect(kinds).toEqual(['pdf', 'docx', 'odt']);
  expect(at('diagram', ['odt', 'html'])[1]).toBe('odt');
  // A type that makes nothing else is made as those that are offered.
  expect(at('diagram', ['html'])[1]).toBe('docx');
  kindsAside.offered = true;
  expect(at('diagram', ['html'])[1]).toBe('html');
  kindsAside.offered = false;
});

describe('a PDF where a document is exported', () => {
  it('is made for a screen unless something else is asked, of the pages made as it was chosen, and nothing is kept of it', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    const make = vi
      .fn()
      .mockResolvedValue({ path: '/out.pdf', also: [], warnings: [], missing: [] });
    const { target, dialog } = open(project, make);
    // Nothing is made while another kind of file is chosen.
    await settle();
    expect(api.make).not.toHaveBeenCalled();
    choosePdf(target);
    await settle();
    expect(target.querySelector('[data-press]')).toBeNull();
    expect(api.make).toHaveBeenCalledTimes(1);
    expect(api.lacks).not.toHaveBeenCalled();
    // No box is full, and nothing is said of any.
    expect(api.maps).not.toHaveBeenCalled();
    expect(target.querySelector('[data-short]')).toBeNull();
    const key = api.request.mock.calls[0][0];
    askedByScript.path = '/out.pdf';
    press(target, 'Export…');
    await settle();
    expect(make.mock.calls[0][0]).toBe('pdf');
    expect(make.mock.calls[0][2]).toMatchObject({ made: { for: 'screen' }, key });
    expect(project.documentOf(PROJECT).settings.print).toBeUndefined();
    unmount(dialog);
    await settle();
    expect(api.stop.mock.calls).toEqual([[key]]);
  });

  it('says before it is written which boxes do not show all that is in them, each leading to its box, and is written all the same', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    const book = project.addChild(PROJECT, { title: 'The wrath' })!;
    api.make.mockResolvedValue({
      pages,
      single: false,
      trouble: [
        { kind: 'over', page: 2, box: 'drawn-1', contains: book, lines: 4, others: 0, wide: false },
        { kind: 'over', page: 1, box: 'number', lines: 1, others: 0, wide: false },
      ],
    });
    api.maps.mockResolvedValue([
      {
        number: 2,
        stamp: 2,
        left: false,
        boxes: [
          {
            name: 'drawn-1',
            carries: 'element',
            said: book,
            x: 50,
            y: 60,
            width: 70,
            height: 80,
            things: [],
          },
        ],
      },
    ]);
    const make = vi
      .fn()
      .mockResolvedValue({ path: '/out.pdf', also: [], warnings: [], missing: [] });
    const { target, dialog, ongo } = open(project, make);
    choosePdf(target);
    await settle();
    expect(api.maps.mock.calls[0][1]).toEqual([1, 2]);
    const said = [...target.querySelectorAll('[data-short] li')].map((li) =>
      li.textContent?.trim(),
    );
    expect(said).toEqual([
      'Page 1: a box does not show all that is in it.',
      'Page 2: the box of “The wrath” does not show all its text.',
    ]);
    target.querySelector<HTMLButtonElement>('[data-short] li:last-child button')!.click();
    expect(ongo.mock.calls[0][0]).toEqual({ page: 2, x: 50, y: 60, width: 70, height: 80 });
    // Where the box is not known, the whole page.
    target.querySelector<HTMLButtonElement>('[data-short] li:first-child button')!.click();
    expect(ongo.mock.calls[1][0]).toEqual({ page: 1, x: 0, y: 0, width: 400, height: 600 });
    // Nothing is held back.
    askedByScript.path = '/out.pdf';
    press(target, 'Export…');
    await settle();
    expect(make).toHaveBeenCalledTimes(1);

    // Word has the text whole, and nothing is said of the boxes.
    press(target, 'Export another');
    flushSync();
    const word = target.querySelector<HTMLInputElement>('.kinds input[value="docx"]')!;
    word.checked = true;
    word.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
    expect(target.querySelector('[data-short]')).toBeNull();
    unmount(dialog);
  });

  it('for a press says of each of two images with one name that it is not sharp', async () => {
    const image = (file: string): Lack => ({
      page: 2,
      at: [0, 0, 10, 10],
      what: { kind: 'notSharp', dots: 143, file: file.repeat(64), name: 'image.png' },
    });
    api.lacks.mockResolvedValue([image('a'), image('b'), lacks[1]]);
    const project = new Project(null);
    project.begin('Iliad');
    const { target, dialog } = open(project, vi.fn());
    choosePdf(target);
    press(target, 'A printing press');
    await settle();
    expect(target.querySelectorAll('[data-lacks] li')).toHaveLength(3);
    unmount(dialog);
  });

  it('for a press says what the document lacks before it is written, and is written of those pages', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    const make = vi
      .fn()
      .mockResolvedValue({ path: '/out.pdf', also: [], warnings: [], missing: [] });
    const { target, dialog, ongo } = open(project, make);
    choosePdf(target);
    press(target, 'A printing press');
    await settle();
    expect(api.make).toHaveBeenCalledTimes(1);
    const key = api.request.mock.calls[0][0];
    expect(api.lacks.mock.calls).toEqual([[key]]);
    const said = [...target.querySelectorAll('[data-lacks] li')].map((li) =>
      li.textContent?.trim(),
    );
    expect(said).toEqual([
      'Page 1: something reaches the foot of the page, where there is no bleed.',
      'Page 2: an image, sea.jpg, has 143 dots to an inch, and a press asks for 300.',
    ]);
    expect(target.querySelector('[data-past]')?.textContent?.trim()).toBe('Bleed: 3 mm');
    // A page is folded: its marks are asked about.
    expect(target.textContent).toContain('Fold marks');
    // A line takes the writer to its page.
    target.querySelector<HTMLButtonElement>('[data-lacks] li:last-child button')!.click();
    expect(ongo.mock.calls[0][0]).toEqual({ page: 2, x: 10, y: 20, width: 30, height: 40 });

    // Black printed over is let be; the marks of cutting are not wanted.
    const cut = [...target.querySelectorAll<HTMLLabelElement>('label.option')].find((l) =>
      l.textContent?.includes('Crop marks'),
    )!;
    cut.querySelector('input')!.click();
    flushSync();
    askedByScript.path = '/out.pdf';
    press(target, 'Export…');
    await settle();
    expect(make.mock.calls[0][2]).toMatchObject({
      key,
      made: {
        for: 'print',
        press: { profile: { included: 'FOGRA39L_coated' }, blackOver: true },
        marks: { cut: false, folds: true },
      },
    });
    expect(project.documentOf(PROJECT).settings.print).toEqual({
      for: 'print',
      press: { included: 'FOGRA39L_coated' },
      cut: false,
      folds: true,
      blackOver: true,
      booklet: { paper: '', moved: false, by: 'weight', grams: 80, millimetres: 0.1 },
    });
    unmount(dialog);
    await settle();
    expect(api.stop.mock.calls).toEqual([[key]]);
  });

  it('for a press of the writer’s own has the document carry it, and asks the same the next time', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    const make = vi
      .fn()
      .mockResolvedValue({ path: '/out.pdf', also: [], warnings: [], missing: [] });
    const first = open(project, make);
    choosePdf(first.target);
    press(first.target, 'A printing press');
    await settle();
    press(first.target, 'Add a profile…');
    await settle();
    expect(api.open).toHaveBeenCalledTimes(1);
    expect(api.takeIn.mock.calls).toEqual([['/from/the/printer/Press.icc']]);
    expect(project.profiles.map((p) => p.hash)).toEqual([hash]);
    const field = first.target.querySelector<HTMLSelectElement>('[data-press] select')!;
    expect(field.value).toBe(`own:${hash}`);
    expect(field.selectedOptions[0].textContent).toBe('The printer’s own');
    askedByScript.path = '/out.pdf';
    press(first.target, 'Export…');
    await settle();
    expect(make.mock.calls[0][2].made.press.profile).toEqual({
      own: `/library/${hash}/Press.icc`,
    });
    unmount(first.dialog);

    const next = open(project);
    choosePdf(next.target);
    await settle();
    expect(
      next.target.querySelector('[role="radio"][aria-checked="true"]')?.textContent?.trim(),
    ).toBe('A printing press');
    expect(next.target.querySelector<HTMLSelectElement>('[data-press] select')!.value).toBe(
      `own:${hash}`,
    );
    unmount(next.dialog);
  });

  it('for a booklet is asked its paper, that of the system first, says what it comes to, and is written of those pages', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    const make = vi
      .fn()
      .mockResolvedValue({ path: '/out.pdf', also: [], warnings: [], missing: [] });
    const { target, dialog } = open(project, make);
    choosePdf(target);
    press(target, 'A booklet');
    await settle();
    // The pages are made, and nothing is looked for that a press would lack.
    expect(api.make).toHaveBeenCalledTimes(1);
    expect(api.lacks).not.toHaveBeenCalled();
    const key = api.request.mock.calls[0][0];
    expect(target.querySelector<HTMLSelectElement>('[data-booklet] select')!.value).toBe('letter');
    const letter = { width: expect.closeTo(612, 2), height: expect.closeTo(792, 2) };
    expect(api.booklet.mock.calls.at(-1)).toEqual([key, { paper: letter, moved: null }]);
    const told = [...target.querySelectorAll('[data-booklet-told] li')].map((li) =>
      li.textContent?.trim(),
    );
    expect(told).toEqual([
      '2 pages on one sheet',
      'The pages are made smaller, to 75% of their size, to fit half the sheet.',
      '2 empty pages at the end.',
    ]);
    expect(target.querySelector('[data-booklet-sides]')?.textContent?.trim()).toBe(
      'Print it on both sides, turned on the short edge.',
    );

    // The inner pages moved, by the paper's weight.
    target.querySelector<HTMLInputElement>('[data-booklet-moved]')!.click();
    flushSync();
    const grams = target.querySelector<HTMLInputElement>('[data-booklet-grams]')!;
    expect(grams.value).toBe('80');
    grams.value = '120';
    grams.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    await settle();
    expect(api.booklet.mock.calls.at(-1)![1].moved).toEqual({ by: 'weight', grams: 120 });

    askedByScript.path = '/out.pdf';
    press(target, 'Export…');
    await settle();
    expect(make.mock.calls[0][2]).toMatchObject({
      key,
      made: {
        for: 'booklet',
        paper: letter,
        moved: { by: 'weight', grams: 120 },
      },
    });
    expect(project.documentOf(PROJECT).settings.print).toMatchObject({
      for: 'booklet',
      booklet: { paper: 'letter', moved: true, by: 'weight', grams: 120 },
    });
    unmount(dialog);
    await settle();
    expect(api.stop.mock.calls).toEqual([[key]]);
  });
});

describe('a file for Word or Writer', () => {
  const offered = (more: object = {}) => ({
    edges: true,
    breaks: false,
    columns: false,
    fields: true,
    notes: false,
    boxes: false,
    annotations: false,
    numberings: [{ key: 'a/l', name: 'Verses', numbers: 'lines', position: 'left' }],
    byPages: false,
    ...more,
  });

  async function opened(project: InstanceType<typeof Project>, make = vi.fn(), has = offered()) {
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    const target = document.createElement('div');
    document.body.append(target);
    const props = { make, name: 'Iliad', pdf: { project, at: PROJECT }, onclose: () => {} };
    const dialog = mount(ExportDialog, {
      target,
      props: { ...props, offered: async () => has as never },
    });
    flushSync();
    await settle();
    return { target, dialog, make };
  }

  const rows = (target: HTMLElement) =>
    [...target.querySelectorAll<HTMLElement>('[data-choice]')].map((row) => row.dataset.choice);
  const lists = (target: HTMLElement, row: string) => [
    ...target.querySelectorAll<HTMLSelectElement>(`[data-choice="${row}"] select`),
  ];
  function choose(select: HTMLSelectElement, value: string) {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
  }

  it('has a row for what the document has, asks for what was chosen, and keeps it with the document', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    project.keepPrint(PROJECT, { for: 'archive' });
    const make = vi.fn(async () => ({ path: '/w.docx', also: [], warnings: [], missing: [] }));
    const { target, dialog } = await opened(project, make);
    expect(rows(target)).toEqual(['look', 'page', 'edges', 'fields', 'a/l']);
    choose(lists(target, 'look')[0], 'plain');
    // Where a number stands in its line is asked where it is to stand there.
    expect(lists(target, 'a/l')).toHaveLength(1);
    choose(lists(target, 'a/l')[0], 'line');
    const [, place, by] = lists(target, 'a/l');
    expect([place.value, by.value]).toEqual(['before', 'tab']);
    choose(by, '3');
    api.save.mockResolvedValue('/w.docx');
    press(target, 'Export…');
    await settle();
    const [, , asked] = make.mock.calls[0] as unknown as [string, string, { choices: object }];
    const chosen = { look: 'plain', numberings: { 'a/l': { way: 'line', spaces: 3 } } };
    expect(asked.choices).toMatchObject(chosen);
    // What a PDF is made for is kept beside it.
    expect(project.documentOf(PROJECT).settings.print).toMatchObject({
      for: 'archive',
      files: chosen,
    });
    await unmount(dialog);
    const again = await opened(project);
    expect(lists(again.target, 'look')[0].value).toBe('plain');
    await unmount(again.dialog);
  });

  it('is asked by a set that the writer saved, in every document, until the set is deleted', async () => {
    const { settings } = await import('$lib/state/settings.svelte');
    settings.value.exportSets = [];
    const { target, dialog } = await opened(new Project(null));
    choose(lists(target, 'edges')[0], 'none');
    press(target, 'Save as…');
    const name = target.querySelector<HTMLInputElement>('.sets input')!;
    name.value = 'The press';
    name.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    press(target, 'Save');
    expect(settings.value.exportSets.map((set) => set.name)).toEqual(['The press']);
    await unmount(dialog);

    const other = await opened(new Project(null));
    const sets = other.target.querySelector<HTMLSelectElement>('.sets select')!;
    expect(lists(other.target, 'edges')[0].value).toBe('pages');
    choose(sets, 'The press');
    expect(lists(other.target, 'edges')[0].value).toBe('none');
    press(other.target, 'Delete');
    expect(settings.value.exportSets).toEqual([]);
    await unmount(other.dialog);
  });
});
