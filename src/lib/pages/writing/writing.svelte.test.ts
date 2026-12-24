import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AllAsked,
  LookAsked,
  MapBox,
  PagesMade,
  PagesRequest,
  TextPlace,
} from '$lib/api/pages';
import type { Set as SetPages } from './testing';

// It is written in and mounted, so with the browser's Svelte: see `PagesView.svelte.test.ts`.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../../node_modules/svelte/src/reactivity/index-client.js'),
);

const core = {
  /** What sets the pages as the project is now. */
  set: (() => null) as unknown as (writes?: TextPlace) => SetPages,
  is: null as SetPages | null,
  /** So many times the pages were made. */
  made: 0,
  /** The boxes that stand on the first page besides the running text. */
  boxes: [] as MapBox[],
};
vi.mock('$lib/api/pages', () => ({
  LACKING: 'lacking',
  pagesMake: async (request: PagesRequest): Promise<PagesMade> => {
    core.is = core.set(request.writes);
    core.made++;
    const pages = core.is.maps.map((_, i) => ({
      ...{ stamp: core.made * 100 + i, width: 200, height: 160, label: String(i + 1) },
    }));
    return { pages, single: false, trouble: [] };
  },
  pagesDrawn: async (_: string, numbers: number[]) =>
    numbers.map((number) => ({ number, stamp: core.made * 100 + number - 1, svg: '<svg/>' })),
  pagesMaps: async (_: string, numbers: number[]) => numbers.map((n) => core.is!.maps[n - 1]),
  pagesFind: async () => null,
  pagesLetters: async (_: string, place: TextPlace) => core.is!.letters(place),
  pagesNearest: async (_: string, page: number, x: number, y: number) =>
    core.is!.nearest(page, x, y),
  pagesFirstIn: async (_: string, page: number, box: string) => {
    const of = core.is!.maps[page - 1].boxes.find((one) => one.name === box)!;
    const { x, y } = of;
    return { page, box, x, y, width: 0, height: 12, base: y + 9, space: 5, stops: [[0, x]] };
  },
  pagesBoxes: async () => [],
  pagesLook: async (_: string, { style }: LookAsked) => ({
    look: { font: 'Alpha', size: 10, lineSpacing: 14, align: 'justified' },
    path: `styles/${style}`,
  }),
  pagesAll: async (_: string, asked: AllAsked) =>
    'document' in asked ? { look: { colours: {} } } : { look: { width: 100, height: 50 } },
  pagesFont: async () => null,
  pagesStop: async () => {},
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  fontsList: async () => [],
}));
vi.mock('$lib/document/documents.svelte', async (original) => ({
  ...(await original<object>()),
  documents: {
    choice: () => ({ style: 'harvard', template: 'plain' }),
    choiceRead: async () => ({ style: 'harvard', template: 'plain' }),
    shownAt: () => undefined,
  },
  templateUsedCached: () => null,
  styleAsked: (_: unknown, style: string) => ({ style }),
}));
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
Object.defineProperty(HTMLElement.prototype, 'clientWidth', { get: () => 260 });
Object.defineProperty(HTMLElement.prototype, 'clientHeight', { get: () => 400 });
// The hooks of the scripts, by which it is told where the cursor is.
Object.assign(window, { __glaukopisTesting: true });
Image.prototype.decode = async () => {};
URL.createObjectURL = () => 'blob:page';
URL.revokeObjectURL = () => {};
// Nothing is laid out here: an editor that asks where something stands is told that it does so nowhere.
Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
Range.prototype.getBoundingClientRect = () => new DOMRect();

const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { viewsByDom } = await import('$lib/editor/base/ui.svelte');
const { Set } = await import('./testing');
const { default: PagesView } = await import('../PagesView.svelte');
const { wordAround } = await import('./writing.svelte');

let done = () => {};
beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(core, { made: 0, boxes: [] });
});
afterEach(() => {
  done();
  vi.useRealTimers();
});

/** The pages of two chapters, which go over two pages, with the cursor in none of them yet. */
async function setUp(boxes: MapBox[] = []) {
  const target = document.createElement('div');
  target.dataset.sideKey = 'left';
  document.body.append(target);
  const project = new Project(null);
  project.begin('The sea');
  const add = (title: string, body: string) => project.addChild(PROJECT, { title, body })!;
  const one = add('Tides', 'Twice a day the sea rises and falls again.\n\nSo it has always done.');
  const two = add('Winds', 'They come from the west.');
  project.checkpoint();
  core.boxes = boxes;
  core.set = (writes) => new Set(project, PROJECT, core.boxes, writes);
  const view = mount(PagesView, {
    target,
    props: { project, projectId: 'p', side: 'left', at: PROJECT, ontext: () => {}, focused: true },
  });
  flushSync();
  done = () => {
    void unmount(view);
    target.remove();
    flushSync();
  };
  const settled = async (ms = 0) => {
    for (let i = 0; i < 6; i++) {
      await vi.advanceTimersByTimeAsync(i ? 0 : ms);
      flushSync();
    }
  };
  view.showPanel(true);
  await settled(20);
  const pages = () =>
    (window as unknown as { __glaukopisPages: Record<string, () => unknown> }).__glaukopisPages;
  const page = (n: number) => target.querySelector<HTMLElement>(`[data-page="${n}"]`)!;
  /** The page is as large as on paper: a third more pixels than points, and from its corner in a window that lays nothing out. */
  const scale = () => parseFloat(page(1).style.width) / 200;
  const click = async (n: number, x: number, y: number, more: MouseEventInit = {}) => {
    const at = { clientX: x * scale(), clientY: y * scale(), bubbles: true, detail: 1, ...more };
    page(n).dispatchEvent(new MouseEvent('click', at));
    await settled();
  };
  const editor = () => viewsByDom.get(target.querySelector('.ProseMirror')!)!;
  const cursor = () => {
    const at = target.querySelector<SVGRectElement>('[data-cursor]');
    if (!at) return null;
    const box = at.closest<HTMLElement>('[data-page]')!;
    const x = Number(at.getAttribute('x')) + Number(at.getAttribute('width')) / 2;
    return [Number(box.dataset.page), Math.round(x), Number(at.getAttribute('y'))];
  };
  /** Presses a key in the editor; what the editor itself does with it in a browser is not done here. */
  const key = async (name: string, more: KeyboardEventInit = {}) => {
    const at = { key: name, bubbles: true, cancelable: true, ...more };
    editor().dom.dispatchEvent(new KeyboardEvent('keydown', at));
    await settled();
  };
  /** Types where the cursor is, as the editor takes it in. */
  const type = async (text: string) => {
    const v = editor();
    v.dispatch(v.state.tr.insertText(text));
    await settled(30);
  };
  return {
    ...{ target, project, view, one, two, settled, page, click, editor, cursor, key, type },
    text: (id: string) =>
      project
        .blocksOf(id)
        .map((block) =>
          block.kind === 'paragraph'
            ? block.content.map((c) => ('text' in c ? c.text : '#')).join('')
            : '',
        ),
    at: () => pages().cursor() as { at: TextPlace & { at: number }; part: unknown } | null,
    selected: () => pages().selected() as Promise<{ text: string }>,
    /** What the panel is of, with the way in to it. */
    panel: () =>
      [...target.querySelectorAll('[data-step], [data-taken-name]')].map((e) =>
        e.textContent!.trim(),
      ),
    marks: () =>
      [...target.querySelectorAll('.lit')].map((e) => [
        ...['x', 'y', 'width'].map((name) => Number(e.getAttribute(name))),
      ]),
  };
}

/** The lines of the first page: the name; "Twice a day the sea", "rises and falls", "again."; "So it has always", "done."; on the next "Winds" and "They come from the", "west.". */
const FIRST = [57, 60] as const;

describe('writing on the pages', () => {
  it('begins with the second click, where that is, and the panel is of the paragraph', async () => {
    const { click, cursor, at, one, panel, editor, target } = await setUp();
    await click(1, ...FIRST);
    expect([cursor(), panel().at(-1)]).toEqual([null, 'Text box']);
    await click(1, ...FIRST);
    expect(at()?.at).toEqual({ element: one, steps: [{ block: 0 }], at: 1 });
    expect(cursor()).toEqual([1, 55, 54]);
    expect(panel()).toEqual(['Page 1', 'Text box', 'Paragraph']);
    expect(editor().hasFocus()).toBe(true);
    // What is written in is there and is not seen.
    expect(target.querySelector('[data-pen="body"]')).not.toBeNull();
    expect([wordAround('a few words', 3), wordAround('a, b', 2)]).toEqual([[2, 5], null]);
  });

  it('is seen at once, the cursor after it, and one undo takes it back', async () => {
    const { click, cursor, type, text, one, project, settled } = await setUp();
    await click(1, ...FIRST);
    await click(1, ...FIRST);
    const made = core.made;
    await type('oo');
    expect(text(one)[0]).toBe('Toowice a day the sea rises and falls again.');
    // It waits for no pause in the writing, and the same is not made once more after it.
    expect(core.made).toBe(made + 1);
    expect(cursor()).toEqual([1, 65, 54]);
    await settled(3000);
    expect(core.made).toBe(made + 1);
    project.undo();
    await settled(30);
    expect(text(one)[0]).toBe('Twice a day the sea rises and falls again.');
    expect(cursor()).toEqual([1, 55, 54]);
  });

  it('goes by the lines of the pages, as far across as it was, and over the end of a page', async () => {
    const { click, cursor, key, at, two } = await setUp();
    await click(1, 88, 60);
    await click(1, 88, 60);
    expect(cursor()).toEqual([1, 90, 54]);
    await key('ArrowDown');
    expect(cursor()).toEqual([1, 90, 68]);
    await key('ArrowDown');
    // The third line has six letters.
    expect(cursor()).toEqual([1, 80, 82]);
    await key('ArrowDown');
    expect(cursor()).toEqual([1, 90, 96]);
    await key('End');
    expect(cursor()).toEqual([1, 130, 96]);
    await key('Home');
    expect(cursor()).toEqual([1, 50, 96]);
    await key('ArrowDown');
    await key('ArrowDown');
    expect([cursor(), at()?.at.element]).toEqual([[2, 50, 40], two]);
    await key('ArrowUp');
    expect(cursor()).toEqual([1, 50, 110]);
  });

  it('goes on in the next text past the end of one, and back', async () => {
    const { click, key, at, one, two, editor } = await setUp();
    // After the last letter of the first element.
    await click(1, 75, 116);
    await click(1, 75, 116);
    expect(at()?.at).toMatchObject({ element: one, at: 22 });
    await key('ArrowRight');
    expect(at()?.at).toEqual({ element: two, steps: ['name'], at: 0 });
    expect(editor().state.doc.textContent).toBe('Winds');
    await key('ArrowLeft');
    expect(at()?.at).toMatchObject({ element: one, steps: [{ block: 1 }], at: 22 });
  });

  it('has a new paragraph on the page before anything is in it', async () => {
    const { click, key, cursor, text, one, type } = await setUp();
    await click(1, 110, 88);
    await click(1, 110, 88);
    await key('Enter');
    expect(text(one)).toEqual([
      'Twice a day the sea rises and falls again.',
      '',
      'So it has always done.',
    ]);
    expect(cursor()).toEqual([1, 50, 96]);
    await type('And');
    expect(cursor()).toEqual([1, 65, 96]);
  });

  it('marks with the keys, the pointer and more clicks, and the panel is then of the words', async () => {
    const { click, key, marks, panel, selected, cursor, target } = await setUp();
    await click(1, 81, 60);
    await click(1, 81, 60, { detail: 2 });
    expect(marks()).toEqual([]);
    // The next that follows at once marks the word, and the one after it the paragraph.
    await click(1, 81, 60, { detail: 3 });
    expect([marks(), cursor(), panel().at(-1)]).toEqual([[[80, 54, 5]], null, 'Words']);
    expect((await selected()).text).toBe('a');
    await click(1, 81, 60, { detail: 4 });
    expect(marks().map(([x, y]) => [x, y])).toEqual([
      [50, 54],
      [50, 68],
      [50, 82],
    ]);
    await click(1, 50, 60);
    await key('ArrowDown', { shiftKey: true });
    expect(marks()).toEqual([[50, 54, 95]]);
    await click(1, 65, 75, { shiftKey: true });
    expect((await selected()).text).toBe('Twice a day the sea ris');
    await click(2, 62, 58, { shiftKey: true });
    expect((await selected()).text).toMatch(/^Twice a day the sea rises [^]*Winds\n\nTh$/);
    expect(target.querySelector('[data-action="copy"]')).not.toBeNull();
  });

  it('marks over several elements, which can be copied', async () => {
    const { click, key, marks, selected, panel, at, one, two } = await setUp();
    await click(1, 65, 116);
    await click(1, 65, 116);
    await key('ArrowDown', { shiftKey: true });
    expect(marks()).toEqual([
      [65, 110, 10],
      [50, 40, 15],
    ]);
    expect((await selected()).text).toBe('e.\n\nWin');
    expect([at()?.at.element, panel().at(-1)]).toEqual([two, 'Words']);
    // Without Shift the cursor is at the end that is gone towards.
    await key('ArrowLeft');
    expect(at()?.at).toMatchObject({ element: one, at: 20 });
  });

  it('lets go of what is marked where the way in is pressed, and stays there', async () => {
    const { click, key, panel, marks, cursor, target, settled } = await setUp();
    await click(1, ...FIRST);
    await click(1, ...FIRST);
    await key('End', { shiftKey: true });
    expect([panel().at(-1), marks().length]).toEqual(['Words', 1]);
    target.querySelector<HTMLElement>('[data-step="thing"]')!.click();
    await settled();
    expect([panel().at(-1), marks(), cursor()?.[2]]).toEqual(['Paragraph', [], 54]);
  });

  it('takes the line that the cursor is on from the panel, as long as it stays there', async () => {
    const { click, target, panel, settled, key } = await setUp();
    await click(1, ...FIRST);
    await click(1, ...FIRST);
    target.querySelector<HTMLElement>('[data-step-in="line"]')!.click();
    await settled();
    expect(panel()).toEqual(['Page 1', 'Text box', 'Paragraph', 'Line']);
    await key('End');
    expect(panel().at(-1)).toBe('Paragraph');
  });

  it('goes to another text of its box by one click, on the next page too, and to the nearest beside them', async () => {
    const { click, cursor, at, two } = await setUp();
    await click(1, ...FIRST);
    await click(1, ...FIRST);
    await click(2, 62, 58);
    expect([cursor()?.[0], at()?.at.element]).toEqual([2, two]);
    await click(2, 52, 118);
    expect(cursor()).toEqual([2, 50, 68]);
  });

  it('is left by Escape, for the box, and by a click on something else', async () => {
    const { click, key, panel, target, cursor } = await setUp();
    await click(1, ...FIRST);
    await click(1, ...FIRST);
    await key('Escape');
    expect([panel().at(-1), cursor()]).toEqual(['Text box', null]);
    expect(target.querySelector('[data-pen]')).toBeNull();
    await click(1, ...FIRST);
    expect(cursor()).not.toBeNull();
    await click(1, 5, 5);
    expect([panel().at(-1), cursor()]).toEqual(['Page 1', null]);
  });
});

describe('a box that has no text', () => {
  const box: MapBox = {
    ...{ name: 'side', carries: 'nothing', path: 'pages/text/boxes/side', order: 1 },
    ...{ x: 160, y: 40, width: 30, height: 60, things: [] },
  };
  it('is written in: an element is made in Boxes with the first letter, and named by its first words when it is left', async () => {
    const { click, target, project, cursor, settled, type, panel, key } = await setUp([box]);
    const made = () => project.tree().children.get(project.boxesOf(PROJECT) ?? '') ?? [];
    await click(1, 170, 60);
    await click(1, 170, 60);
    const pen = target.querySelector<HTMLTextAreaElement>('[data-pen="empty"]')!;
    expect([cursor(), made(), document.activeElement]).toEqual([[1, 160, 40], [], pen]);
    // Before anything is there the keys undo what was done last, as in a text.
    project.setTitle(PROJECT, 'The land');
    project.checkpoint();
    pen.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    expect(project.node(PROJECT)?.title).toBe('The sea');
    core.boxes = [box];
    pen.value = 'O';
    pen.dispatchEvent(new Event('input', { bubbles: true }));
    const [id] = made();
    core.boxes = [{ ...box, carries: 'element', said: id }];
    await settled(30);
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/text/boxes/side/carries': { element: id },
    });
    expect(cursor()).toEqual([1, 165, 40]);
    await type('h, the sea, and all that is in it');
    expect(project.node(id)?.title).toBe('');
    await key('Escape');
    expect([project.node(id)?.title, panel().at(-1)]).toEqual(['Oh, the sea, and all', 'Text box']);
  });

  it('whose element is there and has nothing in it has the letters put in that', async () => {
    const held = { ...box, carries: 'element' as const };
    const { click, target, project, one, settled, text, type } = await setUp([held]);
    const id = project.addChild(PROJECT, { title: 'Aside' })!;
    project.setExcluded(id, true);
    core.boxes = [{ ...held, said: id }];
    // The pages are made anew, with the box as it is now.
    project.setTitle(one, 'Tide');
    await settled(3000);
    await click(1, 170, 60);
    await click(1, 170, 60);
    const pen = target.querySelector<HTMLTextAreaElement>('[data-pen="empty"]')!;
    pen.value = 'O';
    pen.dispatchEvent(new Event('input', { bubbles: true }));
    await settled(30);
    await type('h');
    expect([text(id), project.boxesOf(PROJECT), project.node(id)?.title]).toEqual([
      ['Oh'],
      null,
      'Aside',
    ]);
  });
});
