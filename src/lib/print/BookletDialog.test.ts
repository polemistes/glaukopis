import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Booklet, PageOf } from '$lib/api/pages';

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
  log: [] as string[],
  make: vi.fn(),
  lacks: vi.fn(),
  stop: vi.fn(),
  request: vi.fn(),
  booklet: vi.fn(),
  drawn: vi.fn(),
  paper: vi.fn(),
  printPages: vi.fn(),
}));
vi.mock('$lib/api/pages', async (original) => ({
  ...(await original<object>()),
  pagesMake: api.make,
  pagesLacks: api.lacks,
  pagesStop: api.stop,
  pagesBooklet: api.booklet,
  pagesBookletDrawn: api.drawn,
}));
vi.mock('$lib/api/printing', () => ({ printPaper: api.paper }));
vi.mock('$lib/pages', () => ({ pagesRequest: api.request }));
vi.mock('$lib/document/carrying-fonts', () => ({ carryFonts: vi.fn() }));
vi.mock('$lib/files/print-pages', async (original) => ({
  ...(await original<typeof import('$lib/files/print-pages')>()),
  printPages: api.printPages,
}));

const { flushSync, mount, unmount, tick } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { bookletTo, bookletUi } = await import('./booklet.svelte');
const { claimPrinting, releasePrinting } = await import('./document');
const { default: BookletDialog } = await import('./BookletDialog.svelte');

const pages: PageOf[] = Array.from({ length: 10 }, (_, i) => ({
  stamp: i,
  width: 340,
  height: 500,
  label: String(i + 1),
}));

/** Lets what was asked of the core come back. */
async function settle() {
  for (let i = 0; i < 8; i++) {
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

function open(project: InstanceType<typeof Project>) {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  const target = document.createElement('div');
  document.body.append(target);
  const onclose = vi.fn();
  const dialog = mount(BookletDialog, {
    target,
    props: { project, projectId: 'p1', at: PROJECT, onclose },
  });
  flushSync();
  return { target, dialog, onclose };
}

/** The sides each printing was handed, by their numbers. */
const printedSides = () => api.drawn.mock.calls.map((call) => call[2] as number[]);

beforeEach(() => {
  api.log = [];
  URL.createObjectURL = () => 'blob:side';
  URL.revokeObjectURL = () => {};
  bookletUi.printer = 'both';
  bookletTo.path = null;
  api.make.mockReset().mockResolvedValue({ pages, single: false, trouble: [] });
  api.lacks.mockReset().mockResolvedValue([]);
  api.stop.mockReset().mockImplementation(async (key: string) => void api.log.push(`stop ${key}`));
  api.request.mockReset().mockImplementation(async (key: string) => ({ key }));
  api.paper.mockReset().mockResolvedValue({ width: 595.28, height: 841.89 });
  api.booklet.mockReset().mockImplementation(async (_key: string, booklet: Booklet) => ({
    sheets: 3,
    width: 841.89,
    height: 595.28,
    smaller: 1,
    empty: 2,
    moved: booklet.moved ? 2 * 0.1 * (72 / 25.4) : 0,
  }));
  api.drawn
    .mockReset()
    .mockImplementation(async (_key: string, _booklet: Booklet, sides: number[]) =>
      sides.map((number) => ({ number, stamp: 1, svg: '<svg></svg>' })),
    );
  api.printPages.mockReset().mockImplementation(async () => void api.log.push('print'));
});

describe('a document printed as a booklet', () => {
  it('is made under the key of printing, says what it comes to, and prints every side on the sheet lying across', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    const { target, dialog, onclose } = open(project);
    await settle();
    expect(api.request.mock.calls[0][0]).toBe('p1-print');
    expect(api.lacks).not.toHaveBeenCalled();
    expect(target.querySelector<HTMLSelectElement>('[data-booklet] select')!.value).toBe('a4');
    expect(
      [...target.querySelectorAll('[data-booklet-told] li')].map((li) => li.textContent?.trim()),
    ).toEqual(['10 pages on 3 sheets', '2 empty pages at the end.']);
    expect(target.querySelector('[data-booklet-how]')?.textContent?.trim()).toBe(
      'In the printer’s dialog, print on both sides, turned on the short edge.',
    );

    bookletTo.path = '/tmp/booklet.pdf';
    press(target, 'Print…');
    await settle();
    expect(printedSides()).toEqual([[1, 2, 3, 4, 5, 6]]);
    const [sides, name, options] = api.printPages.mock.calls[0];
    expect(sides).toHaveLength(6);
    expect(name).toBe('Iliad');
    expect(options).toEqual({ toFile: '/tmp/booklet.pdf', paper: [841.89, 595.28] });
    expect(bookletTo.path).toBeNull();
    // The pages are let go of before the system's dialog opens, and the dialog closes.
    expect(api.log).toEqual(['stop p1-print', 'print']);
    expect(onclose).toHaveBeenCalled();
    // What was asked is kept with the document, the paper of the system with it.
    expect(project.documentOf(PROJECT).settings.print?.booklet).toMatchObject({
      paper: 'a4',
      moved: false,
    });
    unmount(dialog);
    await settle();
  });

  it('is no step of undo, and what had been undone can still be done again', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    const written = project.addChild(PROJECT, { title: 'The catalogue' })!;
    project.checkpoint();
    project.setDocument(PROJECT, { subtitle: 'A poem' });
    project.checkpoint();
    project.setTitle(written, 'Ships');
    project.undo();
    const { target, dialog } = open(project);
    await settle();
    press(target, 'Print…');
    await settle();
    project.redo();
    expect(project.node(written)!.title).toBe('Ships');
    project.undo();
    expect(project.node(written)!.title).toBe('The catalogue');
    // What was said of the document before is undone in its turn, and what was asked is there yet.
    project.undo();
    expect(project.documentOf(PROJECT).settings.subtitle).toBeUndefined();
    expect(project.node(written)).toBeDefined();
    expect(project.documentOf(PROJECT).settings.print?.booklet).toBeDefined();
    unmount(dialog);
    await settle();
  });

  it('on a printer that prints on one side prints the fronts, says to turn the pile over, and then prints the backs', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    const { target, dialog, onclose } = open(project);
    await settle();
    press(target, 'On one side');
    expect(target.querySelector('[data-booklet-how]')?.textContent?.trim()).toBe(
      'The fronts of the sheets are printed first, then their backs.',
    );
    press(target, 'Print…');
    await settle();
    expect(printedSides()).toEqual([[1, 3, 5]]);
    // The pages are kept for the backs.
    expect(api.stop).not.toHaveBeenCalled();
    expect(onclose).not.toHaveBeenCalled();
    expect(target.querySelector('[data-booklet-turn]')?.textContent?.trim()).toBe(
      'The fronts are printed. Turn the pile over, and put it in the printer again.',
    );
    press(target, 'Print the backs…');
    await settle();
    expect(printedSides()).toEqual([
      [1, 3, 5],
      [2, 4, 6],
    ]);
    expect(api.log).toEqual(['print', 'stop p1-print', 'print']);
    expect(onclose).toHaveBeenCalled();
    // The printer is remembered on this computer, not with the document.
    expect(bookletUi.printer).toBe('fronts');
    expect(project.documentOf(PROJECT).settings.print).not.toHaveProperty('printer');
    unmount(dialog);
    await settle();
  });

  it('moves the inner pages by the thickness of the paper where that is chosen, as it is said', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    const { target, dialog } = open(project);
    await settle();
    target.querySelector<HTMLInputElement>('[data-booklet-moved]')!.click();
    flushSync();
    const by = target.querySelector<HTMLSelectElement>('[data-booklet-thickness] select')!;
    by.value = 'thickness';
    by.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
    const field = target.querySelector<HTMLInputElement>('[data-booklet-millimetres]')!;
    field.value = '0.12';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    await settle();
    expect(api.booklet.mock.calls.at(-1)![1].moved).toEqual({ by: 'said', millimetres: 0.12 });
    expect(target.querySelector('[data-booklet-told]')?.textContent).toContain(
      'The innermost pages are moved 0.2 mm towards the fold.',
    );
    press(target, 'Print…');
    await settle();
    expect(api.drawn.mock.calls[0][1].moved).toEqual({ by: 'said', millimetres: 0.12 });
    expect(project.documentOf(PROJECT).settings.print?.booklet).toMatchObject({
      moved: true,
      by: 'thickness',
      millimetres: 0.12,
    });
    unmount(dialog);
    await settle();
  });

  it('has a weight that a paper can have, and shows the one that holds when its field is left', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    const { target, dialog } = open(project);
    await settle();
    target.querySelector<HTMLInputElement>('[data-booklet-moved]')!.click();
    flushSync();
    const field = target.querySelector<HTMLInputElement>('[data-booklet-grams]')!;
    const write = async (value: string) => {
      field.value = value;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      await settle();
    };
    await write('160');
    const holds = { by: 'weight', grams: 160 };
    expect(api.booklet.mock.calls.at(-1)![1].moved).toEqual(holds);
    for (const value of ['99999', '-3', '']) {
      await write(value);
      expect(api.booklet.mock.calls.at(-1)![1].moved, value).toEqual(holds);
      field.dispatchEvent(new Event('blur'));
      expect(field.value).toBe('160');
    }
    unmount(dialog);
    await settle();
  });

  it('is not begun while a document is being printed', async () => {
    const project = new Project(null);
    project.begin('Iliad');
    expect(claimPrinting()).toBe(true);
    const { target, dialog, onclose } = open(project);
    await settle();
    expect(onclose).toHaveBeenCalled();
    expect(api.make).not.toHaveBeenCalled();
    expect(target.querySelector('[data-booklet]')).toBeNull();
    unmount(dialog);
    releasePrinting();
  });
});
