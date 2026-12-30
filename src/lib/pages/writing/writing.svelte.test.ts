import { TextSelection } from 'prosemirror-state';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AllAsked,
  LookAsked,
  MapBox,
  MapSign,
  PagesMade,
  PagesRequest,
  TextPlace,
} from '$lib/api/pages';
import type { Inline } from '$lib/api/text';
import type { Set as SetPages } from './testing';

const NEXT = { kind: 'field', says: 'next', marks: {} };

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
  /** What is said of the line that the box of the running text prints itself, where it prints one. */
  onward: () => undefined as Inline[] | undefined,
  /** The small signs in the first paragraph of each element. */
  signs: [] as Omit<MapSign, 'on'>[],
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
    'document' in asked
      ? { look: { colours: {} } }
      : {
          look: {
            ...{ width: 100, height: 50 },
            ...(core.onward() ? { continuedOn: true, continuedOnSays: core.onward() } : {}),
          },
          paths: { continuedOnSays: 'pages/text/boxes/text/continuedOnSays' },
        },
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
    styleOf: () => undefined,
    kindsOfTypes: [],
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

const { giveKinds } = await import('$lib/document/typed');
const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { viewsByDom } = await import('$lib/editor/base/ui.svelte');
const { Set } = await import('./testing');
const { default: PagesView } = await import('../PagesView.svelte');
const { closeMenu, menuState } = await import('$lib/ui/menu.svelte');
const { wordAround } = await import('./writing.svelte');

let done = () => {};
beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(core, { made: 0, boxes: [], signs: [], onward: () => undefined });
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
  core.set = (writes) => new Set(project, PROJECT, core.boxes, writes, core.onward(), core.signs);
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
    selected: () => pages().selected() as Promise<{ text: string; html: string }>,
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

  it('has the names of elements as headings in what is copied over several, also where something is said of the number of a line there', async () => {
    const { click, key, selected, settled, project, two } = await setUp();
    project.addNumberings(PROJECT, [{ id: 'L', numbers: 'lines', every: 1 }]);
    const line = { element: two, steps: [{ block: 0 }], at: 0 };
    project.sayNumber(line, { id: 'L', numbers: 'lines' }, { number: '7' });
    await settled(3000);
    // From the end of the first to the text of the second.
    await click(1, 65, 116);
    await click(1, 65, 116);
    for (let i = 0; i < 2; i++) await key('ArrowDown', { shiftKey: true });
    const { body } = new DOMParser().parseFromString((await selected()).html, 'text/html');
    const all = [...body.querySelectorAll('h1, p')].map((el) => [el.tagName, el.textContent]);
    // The mark of the line, which says its number, is a letter of it to the engine of these tests.
    expect(all).toEqual([
      ['P', 'e.'],
      ['H1', 'Winds'],
      ['P', 'Th'],
    ]);
  });

  it('does not leave its box where what was written found no room in it', async () => {
    const { click, cursor, type } = await setUp();
    await click(1, 75, 116);
    await click(1, 75, 116);
    expect(cursor()).toEqual([1, 75, 110]);
    const all = core.set!;
    // Of the last line nothing is printed but what was there.
    core.set = (writes) => {
      const set = all(writes);
      set.lines.splice(set.lines.findIndex(({ page, y }) => page === 1 && y === 110) + 1);
      return set;
    };
    await type(' And so it will for as long as there is a sea.');
    // The box ends at 150.
    expect(cursor()).toEqual([1, 150, 110]);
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
    // On a dark ground it is seen by the white that lies under it.
    expect(document.querySelectorAll('.veil + .lit').length).toBe(1);
    await click(1, 65, 75, { shiftKey: true });
    expect((await selected()).text).toBe('Twice a day the sea ris');
    await click(2, 62, 58, { shiftKey: true });
    expect((await selected()).text).toMatch(/^Twice a day the sea rises [^]*Winds\n\nTh$/);
    expect(target.querySelector('[data-action="copy"]')).not.toBeNull();
  });

  it('marks the word that is clicked twice also where a note with words of its own stands before it', async () => {
    const { click, editor, settled, selected, text, one } = await setUp();
    await click(1, ...FIRST);
    await click(1, ...FIRST);
    const { state } = editor();
    const note = state.schema.nodes.footnote.create(null, state.schema.text('In most places.'));
    editor().dispatch(state.tr.insert(6, note));
    await settled(1000);
    expect(text(one)[0]).toBe('Twice# a day the sea rises and falls again.');
    // "the" on the first line, after "Twice# a day ".
    await click(1, 50 + 14.4 * 5, 60);
    await click(1, 50 + 14.4 * 5, 60, { detail: 2 });
    expect((await selected()).text).toBe('the');
  });

  it('writes a note in its own panel, which lies over no note of the page', async () => {
    const { click, editor, settled, one, page } = await setUp();
    await click(1, ...FIRST);
    await click(1, ...FIRST);
    const { state } = editor();
    const note = (words: string) =>
      state.schema.nodes.footnote.create(null, state.schema.text(words));
    editor().dispatch(state.tr.insert(10, note('Not all.')).insert(6, note('In most places.')));
    // The two stand after one another at the foot of the page, the first on two lines.
    const all = core.set!;
    core.set = (writes) => {
      const set = all(writes);
      const put = (n: number, ...at: [x: number, y: number][]) => {
        const place = { element: one, steps: [{ block: 0 }, { note: n }] };
        const lines = at.map(([x, y], i) => ({
          ...{ x, y, base: y + 6, width: 40, height: 8 },
          words: [[x, 40, i * 5, i * 5 + 4]] as [number, number, number, number][],
        }));
        const height = lines[lines.length - 1].y + 8 - lines[0].y;
        const of = { kind: 'note' as const, place, style: 'note', x: 50, y: lines[0].y, height };
        set.maps[0].boxes[0].things.push({ ...of, width: 100, lines });
        for (const line of lines)
          set.lines.push({ ...line, page: 1, box: 'text', place, space: 5, stops: [[0, line.x]] });
      };
      put(5, [50, 126], [50, 136]);
      put(10, [100, 136], [50, 146]);
      return set;
    };
    await settled(3000);
    const [wide, high] = (['offsetWidth', 'offsetHeight'] as const).map((of) =>
      vi.spyOn(HTMLElement.prototype, of, 'get').mockReturnValue(100),
    );
    await click(1, 70, 130);
    const panel = document.querySelector<HTMLElement>('.note-panel')!;
    expect(panel.querySelector('.prose')!.textContent).toBe('In most places.');
    // Under the last of them, and not under the lines of the first, where the second goes on.
    const { width, top } = page(1).style;
    const foot = parseFloat(top) + (154 * parseFloat(width)) / 200;
    expect(parseFloat(panel.style.top)).toBe(Math.round(foot + 8));
    wide.mockRestore();
    high.mockRestore();
  });

  it('marks what was just written, where it stands now', async () => {
    const { click, key, type, marks } = await setUp();
    // After the last word of a line that has room for more.
    await click(1, 75, 116);
    await click(1, 75, 116);
    await type(' Always');
    await key('Home', { shiftKey: true });
    expect(marks()).toEqual([[50, 110, 60]]);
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
    // It is copied with the key of a C, whatever letter the keyboard writes with it.
    const writeText = vi.fn(async () => {});
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    await key('ψ', { code: 'KeyC', ctrlKey: true });
    expect(writeText).toHaveBeenCalledWith('e.\n\nWin');
    // Without Shift the cursor is at the end that is gone towards.
    await key('ArrowLeft');
    expect(at()?.at).toMatchObject({ element: one, at: 20 });
  });

  it('marks only what is in the first again as the mark is taken back into it', async () => {
    const { click, key, marks, type, text, one, editor } = await setUp();
    await click(1, 65, 116);
    await click(1, 65, 116);
    await key('End', { shiftKey: true });
    await key('ArrowRight', { shiftKey: true });
    expect(marks().length).toBe(1);
    await key('ArrowLeft', { shiftKey: true });
    expect(marks()).toEqual([[65, 110, 10]]);
    const { from, to } = editor().state.selection;
    expect(to - from).toBe(2);
    await type('ing');
    expect(text(one).at(-1)).toBe('So it has always doning');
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

  it('gives way to a small sign of its paragraph, which is taken by the next click on it', async () => {
    core.signs = [
      { style: 'lead', from: 0, to: 11 },
      { style: 'note-call', from: 16, to: 19 },
    ];
    const { click, cursor, panel, marks, target } = await setUp();
    const holds = () => target.querySelector('[data-holds]')?.getAttribute('data-holds');
    // The word "sea" stands for the number of a note. The first two clicks are as anywhere in a text.
    const call = [137, 60] as const;
    await click(1, ...call);
    await click(1, ...call);
    expect([cursor()?.[0], panel().at(-1)]).toEqual([1, 'Paragraph']);
    await click(1, ...call);
    expect(panel()).toEqual(['Page 1', 'Text box', 'Paragraph', 'Note number in the text']);
    // What is said of it is said of all like it, and nothing is written there.
    expect([cursor(), holds()]).toEqual([null, 'everywhere']);
    // The second of two clicks after each other marks the word, as it does anywhere.
    await click(1, ...call, { detail: 2 });
    expect([panel().at(-1), marks()]).toEqual(['Words', [[130, 54, 15]]]);
    // The first words are written in as the rest is, and are taken where the cursor is in them already.
    await click(1, ...call);
    await click(1, ...FIRST);
    expect([cursor()?.[1], panel().at(-1)]).toEqual([55, 'Paragraph']);
    await click(1, ...FIRST);
    expect([cursor(), panel().at(-1), holds()]).toEqual([null, 'First words', 'everywhere']);
    await click(1, ...FIRST);
    expect([cursor()?.[1], panel().at(-1)]).toEqual([55, 'Paragraph']);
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

describe('the line that a box prints itself', () => {
  const PATH = 'pages/text/boxes/text/continuedOnSays';
  /** The line as the design has it: at first the words of the language, with the number of the page. */
  const USUAL = [{ kind: 'text', text: 'On page ', marks: {} }, NEXT] as Inline[];
  async function withLine() {
    const there = await setUp();
    const { project, settled, click } = there;
    const said = () => project.designSaid(PROJECT)[PATH] as Inline[] | undefined;
    core.onward = () => said() ?? USUAL;
    project.setTitle(PROJECT, 'The waters');
    await settled(3000);
    // The first click takes the box, and the second goes to the letter that is pressed.
    await click(1, 66, 128);
    await click(1, 66, 128);
    const words = () =>
      (said() ?? []).map((one) => (one.kind === 'text' ? one.text : '#')).join('');
    return { ...there, said, words };
  }

  it('is written in where it stands, while the panel is of the box and has the same words', async () => {
    const { cursor, at, panel, target, type, words, project, settled } = await withLine();
    expect(at()?.at).toEqual({ element: null, steps: [{ onward: 0 }], at: 3 });
    expect([cursor(), panel()]).toEqual([
      [1, 65, 124],
      ['Page 1', 'Text box'],
    ]);
    const field = () => target.querySelector('[data-setting="continuedOnSays"] [role="textbox"]');
    expect(field()?.textContent).toMatch(/^On page Page of the next box/);
    await type('the ');
    expect([words(), cursor()]).toEqual(['On the page #', [1, 85, 124]]);
    expect(field()?.textContent).toMatch(/^On the page Page of the next box/);
    // Written without a pause it is one step of undo, which the panel is of too.
    await type('last ');
    project.undo();
    await settled(30);
    expect([words(), field()?.textContent?.slice(0, 8), cursor()?.[0]]).toEqual([
      '',
      'On page ',
      1,
    ]);
  });

  it('has the number of the page as one letter, which goes and is put in again', async () => {
    const { key, editor, words, settled, target, cursor } = await withLine();
    await key('End');
    expect(cursor()).toEqual([1, 95, 124]);
    const { state } = editor();
    editor().dispatch(state.tr.delete(state.selection.head - 1, state.selection.head));
    await settled(30);
    expect(words()).toBe('On page ');
    target.querySelector<HTMLElement>('[data-action="field"]')!.click();
    await settled();
    const { menuState, closeMenu } = await import('$lib/ui/menu.svelte');
    (menuState.current!.items[0] as { action(): void }).action();
    closeMenu();
    await settled(30);
    expect(words()).toBe('On page #');
  });

  it('is a line also with nothing in it, and is left for its box, or for a text there by one click', async () => {
    const { editor, said, settled, cursor, key, panel, click, at, one } = await withLine();
    const { state } = editor();
    editor().dispatch(state.tr.delete(0, state.doc.content.size));
    await settled(30);
    expect([said(), cursor()]).toEqual([[{ kind: 'text', text: '', marks: {} }], [1, 50, 124]]);
    await key('Escape');
    expect([cursor(), panel()]).toEqual([null, ['Page 1', 'Text box']]);
    await click(1, 60, 128);
    expect(at()?.at.element).toBeNull();
    await click(1, ...FIRST);
    expect([at()?.at.element, panel().at(-1)]).toEqual([one, 'Paragraph']);
    await click(1, 60, 128);
    expect([at()?.at.element, panel().at(-1)]).toEqual([null, 'Text box']);
  });

  it('is marked within itself alone', async () => {
    const { click, key, marks, at, selected } = await withLine();
    await key('Home');
    await key('End', { shiftKey: true });
    expect([marks(), (await selected()).text]).toEqual([[[50, 124, 45]], 'On page {next}']);
    // A click with Shift in the text over it marks nothing there.
    await click(1, ...FIRST, { shiftKey: true });
    expect([marks(), at()?.at.element]).toEqual([[[50, 124, 45]], null]);
  });
});

describe('several paragraphs that are marked', () => {
  it('have each what is said of the paragraph only here, and lose it each as it is let go of', async () => {
    const { click, editor, settled, target, project, one } = await setUp();
    await click(1, ...FIRST);
    await click(1, ...FIRST);
    const v = editor();
    // From the middle of the first to the middle of the second.
    const marked = TextSelection.create(v.state.doc, 6, v.state.doc.content.size - 5);
    v.dispatch(v.state.tr.setSelection(marked));
    await settled(30);
    const chosen = (css: string) => target.querySelector<HTMLElement>(css)!;
    chosen('[data-holds]').click();
    await settled();
    const items = menuState.current!.items as { label: string; action(): void }[];
    items.find((item) => item.label === 'Only here')!.action();
    closeMenu();
    await settled();
    chosen('[data-setting="size"] [data-more]').click();
    await settled(30);
    const said = () =>
      Object.fromEntries(
        project.adjustmentsOf(one).map(({ from, said }) => [JSON.stringify(from!.steps), said]),
      );
    expect(said()).toEqual({
      '[{"block":0}]': { size: { by: 0.5 } },
      '[{"block":1}]': { size: { by: 0.5 } },
    });
    chosen('[data-setting="size"] [data-let-go]').click();
    await settled(30);
    expect(said()).toEqual({});
  });
});

HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false;
};

describe('a box that has no text', () => {
  /** Asked where new texts go, the writer takes what is chosen from the start. */
  const answered = async (target: HTMLElement, settled: (ms?: number) => Promise<void>) => {
    await settled();
    const [ok] = [...target.querySelectorAll<HTMLElement>('dialog footer .button.primary')];
    ok.click();
    await settled(30);
  };
  const box: MapBox = {
    ...{ name: 'side', carries: 'nothing', path: 'pages/text/boxes/side', order: 1 },
    ...{ x: 160, y: 40, width: 30, height: 60, things: [] },
  };
  it('is written in: it is asked where new texts go, an element is made there with the first letters, and named by its first words when it is left', async () => {
    const { click, target, project, cursor, settled, type, panel, key, text } = await setUp([box]);
    const made = () => project.tree().children.get(project.node(PROJECT)!.newTextsIn ?? '') ?? [];
    // It is a box of all pages.
    project.sayDesign(PROJECT, { 'pages/text/boxes/side/width': 30 });
    project.checkpoint();
    await settled(30);
    await click(1, 170, 60);
    await click(1, 170, 60);
    const pen = target.querySelector<HTMLTextAreaElement>('[data-pen="empty"]')!;
    expect([cursor(), made(), document.activeElement]).toEqual([[1, 160, 40], [], pen]);
    // Before anything is there the keys undo what was done last, as in a text.
    project.setTitle(PROJECT, 'The land');
    project.checkpoint();
    const press = (key: string, more: KeyboardEventInit = {}) =>
      pen.dispatchEvent(
        new KeyboardEvent('keydown', { key, code: 'KeyZ', ctrlKey: true, bubbles: true, ...more }),
      );
    press('z');
    expect(project.node(PROJECT)?.title).toBe('The sea');
    // Also where the keyboard writes another letter with them.
    press('Ζ', { shiftKey: true });
    expect(project.node(PROJECT)?.title).toBe('The land');
    press('ζ');
    expect(project.node(PROJECT)?.title).toBe('The sea');
    core.boxes = [box];
    pen.value = 'O';
    pen.dispatchEvent(new Event('input', { bubbles: true }));
    await settled();
    // Nothing is made until it is answered, and what is typed meanwhile comes after the first letter.
    const asked = target.querySelector('[data-new-texts-asked]')!;
    expect(made()).toEqual([]);
    const types = (key: string) =>
      asked.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    types('h');
    types('Enter');
    const [id] = made();
    expect([text(id), project.node(project.node(PROJECT)!.newTextsIn!)?.title]).toEqual([
      ['Oh'],
      'Loose elements',
    ]);
    core.boxes = [{ ...box, carries: 'element', said: id }];
    await settled(30);
    // A first letter has room in it: so it is the same on each.
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/text/boxes/side/width': 30,
      'pages/text/boxes/side/carries': { element: id },
      'pages/text/boxes/side/same': true,
    });
    await type(', the sea, and all that is in it');
    expect(project.node(id)?.title).toBe('');
    // The name is no step of undo, however long one waits: what was undone before can be redone, and the first then takes
    // back what was written last.
    const all = 'Oh, the sea, and all that is in it';
    project.checkpoint();
    await type(' of it');
    project.undo();
    project.checkpoint();
    await key('Escape');
    expect([project.node(id)?.title, panel().at(-1)]).toEqual(['Oh, the sea, and all', 'Text box']);
    expect(project.canRedo).toBe(true);
    project.redo();
    expect(text(id)).toEqual([`${all} of it`]);
    project.undo();
    expect(text(id)).toEqual([all]);
    project.undo();
    expect(text(id)).not.toEqual([all]);
  });

  it('has what is written in it once where it prints the name of what it contains: that gets no name', async () => {
    const { click, target, project, settled, type, key } = await setUp([box]);
    project.sayDesign(PROJECT, { 'pages/text/boxes/side/heading': true });
    await settled(3000);
    await click(1, 170, 60);
    await click(1, 170, 60);
    const pen = target.querySelector<HTMLTextAreaElement>('[data-pen="empty"]')!;
    pen.value = 'O';
    pen.dispatchEvent(new Event('input', { bubbles: true }));
    await answered(target, settled);
    const [id] = project.tree().children.get(project.node(PROJECT)!.newTextsIn!)!;
    core.boxes = [{ ...box, carries: 'element', said: id }];
    await settled(30);
    await type('h, the sea');
    await key('Escape');
    expect(project.node(id)?.title).toBe('');
  });

  it('takes what is pasted before anything is written with its paragraphs, as any text does', async () => {
    const { click, target, project, text, settled } = await setUp([box]);
    await click(1, 170, 60);
    await click(1, 170, 60);
    const pen = target.querySelector<HTMLTextAreaElement>('[data-pen="empty"]')!;
    const words = 'Saturday\n\nThe hall opens\nat ten\n\nSunday';
    const paste = new Event('paste', { bubbles: true, cancelable: true });
    const getData = (type: string) => (type === 'text/plain' ? words : '');
    Object.assign(paste, { clipboardData: { types: ['text/plain'], getData, files: [] } });
    pen.dispatchEvent(paste);
    await answered(target, settled);
    const [id] = project.tree().children.get(project.node(PROJECT)!.newTextsIn!)!;
    expect([paste.defaultPrevented, text(id)]).toEqual([
      true,
      ['Saturday', 'The hall opens#at ten', 'Sunday'],
    ]);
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
    expect([text(id), project.node(PROJECT)!.newTextsIn, project.node(id)?.title]).toEqual([
      ['Oh'],
      null,
      'Aside',
    ]);
  });
});

describe('the kind of a paragraph', () => {
  it('is the first row of its panel, and is given to all that are marked, in one step of undo', async () => {
    const { click, editor, settled, target, project, one } = await setUp();
    giveKinds(project, PROJECT, ['quote']);
    project.checkpoint();
    const row = () => target.querySelector<HTMLElement>('[data-row="kind"] button');
    const kinds = () =>
      project.blocksOf(one).map((block) => block.kind === 'paragraph' && block.name);
    await click(1, ...FIRST);
    expect(row()).toBeNull();
    await click(1, ...FIRST);
    expect(row()!.textContent!.trim()).toBe('Text');
    const applies = target.querySelector('[data-holds]')!;
    expect(row()!.compareDocumentPosition(applies) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const v = editor();
    const marked = TextSelection.create(v.state.doc, 6, v.state.doc.content.size - 5);
    v.dispatch(v.state.tr.setSelection(marked));
    await settled(30);
    row()!.click();
    await settled();
    const items = menuState.current!.items as {
      label: string;
      shortcut?: string;
      action(): void;
    }[];
    const quotation = items.find((item) => item.label === 'Quotation')!;
    quotation.action();
    closeMenu();
    await settled(30);
    expect(kinds()).toEqual(['quote', 'quote']);
    expect(row()!.textContent!.trim()).toBe('Quotation');
    project.undo();
    await settled(30);
    expect(kinds()).toEqual(['text', 'text']);
  });

  it('is said of no name', async () => {
    const { click, target, panel } = await setUp();
    await click(1, 57, 46);
    await click(1, 57, 46);
    expect(panel().at(-1)).toBe('Heading');
    expect(target.querySelector('[data-row="kind"]')).toBeNull();
  });
});
