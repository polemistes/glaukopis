import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AllAsked,
  AllTold,
  Found,
  Leads,
  LookAsked,
  MapThing,
  PageMap,
  PagesMade,
  PagesRequest,
  Spot,
} from '$lib/api/pages';
import type { PagesLeft } from '$lib/project/layout';

// The view is mounted, pressed and scrolled, so with the browser's Svelte:
// the tests otherwise run with the server's, in which nothing is followed.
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

/** The core, as far as the view knows it. */
const core = {
  stamps: [] as number[],
  labels: (n: number) => String(n),
  single: false,
  fails: null as string | null,
  found: null as Found | null,
  sought: [] as [Spot, number | undefined][],
  trouble: [] as PagesMade['trouble'],
  element: 'a',
  asked: [] as LookAsked[],
  on: undefined as string | undefined,
  called: {} as Record<string, string>,
  /** What the pages were asked for with the last time. */
  request: null as PagesRequest | null,
  /** Whether the map says of its page where the design has it. */
  designed: false,
  /** What stands on every page, where it is not the paragraph. */
  things: null as MapThing[] | null,
  /** Where the letters that are asked about lead. */
  leads: null as Leads | null,
  /** The addresses that the system was asked to open. */
  opened: [] as string[],
  /** Whether the text stands further down on its page the larger it is. */
  moves: false,
};
/** What a length comes to by what is said of it for the whole document. */
const comesTo = (length: number, path: string) => {
  for (const changes of core.request?.changes ?? []) {
    const said = changes[path] as number | { by: number } | undefined;
    if (said !== undefined) length = typeof said === 'number' ? said : length + said.by;
  }
  return length;
};
const down = () => (core.moves ? (comesTo(10.5, 'styles/text/size') - 10.5) * 200 : 0);
const map = (number: number): PageMap => ({
  number,
  stamp: core.stamps[number - 1],
  left: number % 2 === 0,
  margins: { inner: comesTo(50, 'pages/text/inner'), outer: 50, top: 50, foot: 50 },
  ...(core.designed
    ? {
        paths: Object.fromEntries(
          ['inner', 'outer', 'top', 'foot', 'width', 'height'].map((s) => [s, `pages/text/${s}`]),
        ) as PageMap['paths'],
        from: { element: core.element, steps: [{ block: number }], at: 0 },
      }
    : {}),
  boxes: [
    {
      name: 'text',
      carries: 'text',
      x: 50,
      y: 50,
      width: 300,
      height: 500,
      things: core.things ?? [
        {
          kind: 'text',
          place: { element: core.element, steps: [{ block: number }] },
          style: 'text',
          x: 50,
          y: 50 + down(),
          width: 300,
          height: 30,
          lines: [
            { x: 50, y: 50, base: 60, width: 300, height: 14, words: [[50, 100, 0, 5]] },
            { x: 50, y: 64, base: 74, width: 300, height: 14, words: [[50, 100, 6, 11]] },
          ],
        },
      ],
    },
  ],
});
vi.mock('$lib/api/pages', () => ({
  LACKING: 'lacking',
  pagesMake: async (request: PagesRequest): Promise<PagesMade> => {
    core.request = structuredClone(request);
    if (core.fails) throw { kind: 'failed', message: core.fails };
    return {
      pages: core.stamps.map((stamp, i) => ({
        stamp,
        width: 400,
        height: 600,
        label: core.labels(i + 1),
        on: core.on,
      })),
      single: core.single,
      trouble: core.trouble,
      called: core.called,
    };
  },
  pagesDrawn: async (_: string, numbers: number[]) =>
    numbers.map((number) => ({ number, stamp: core.stamps[number - 1], svg: '<svg/>' })),
  pagesMaps: async (_: string, numbers: number[]) => numbers.map(map),
  pagesFind: async (_: string, spot: Spot, from?: number) => {
    core.sought.push([spot, from]);
    return core.found;
  },
  pagesLook: async (_: string, asked: LookAsked) => {
    core.asked.push(asked);
    const size = comesTo(10.5, 'styles/text/size');
    const look = { font: 'Libertinus Serif', size, lineSpacing: 14, align: 'justified' };
    const { leads } = core;
    return { look, path: `styles/${asked.style}`, ...(asked.letter && leads ? { leads } : {}) };
  },
  pagesAll: async (_: string, asked: AllAsked): Promise<AllTold> =>
    'document' in asked
      ? { look: { single: false, colours: { text: '#000000' } }, paths: { single: 'single' } }
      : {
          look: { width: 400, height: 600, inner: comesTo(50, 'pages/text/inner'), outer: 50 },
          paths: Object.fromEntries(
            ['width', 'height', 'inner', 'outer'].map((name) => [name, `pages/text/${name}`]),
          ),
        },
  pagesFont: async () => null,
  pagesStop: async () => {},
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  fontsList: async () => [
    { name: 'Libertinus Serif', whose: 'glaukopis' },
    { name: 'Gentium Plus', whose: 'computer' },
  ],
  openPath: async (path: string) => void core.opened.push(path),
}));
vi.mock('$lib/document/documents.svelte', async (original) => ({
  ...(await original<object>()),
  documents: {
    choice: () => ({ style: 'harvard', template: 'plain' }),
    choiceRead: async () => ({ style: 'harvard', template: 'plain' }),
  },
  styleAsked: (_: unknown, style: string) => ({ style }),
}));
const going = vi.hoisted(() => ({
  shown: [] as unknown[],
  wanted: null as unknown,
  taken: [] as unknown[],
}));
vi.mock('./going.svelte', () => ({
  wantedOnPages: () => going.wanted,
  taken: (what: unknown) => going.taken.push(what),
}));

/** The view has the size a test gives it: jsdom lays nothing out. */
const room = { width: 500, height: 700 };
let resized = () => {};
vi.stubGlobal(
  'ResizeObserver',
  class {
    constructor(seen: () => void) {
      resized = seen;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
Object.defineProperty(HTMLElement.prototype, 'clientWidth', { get: () => room.width });
Object.defineProperty(HTMLElement.prototype, 'clientHeight', { get: () => room.height });
URL.createObjectURL = () => 'blob:page';
URL.revokeObjectURL = () => {};

const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { fillBody } = await import('$lib/project/model/text');
const { PROJECT } = await import('$lib/project/model/types');
const { shortcuts } = await import('$lib/shell/keys.svelte');
const { closeMenu, menuState } = await import('$lib/ui/menu.svelte');
const { lineOf, tableAt } = await import('./fixtures');
const { default: PagesView } = await import('./PagesView.svelte');

let done = () => {};

/** The pages of a project in a side, once they are there. */
async function setUp(
  props: { left?: PagesLeft | null; reveal?: string | null; onreveal?: () => void } = {},
) {
  const target = document.createElement('div');
  target.dataset.sideKey = 'left';
  document.body.append(target);
  const project = new Project(null);
  project.begin('Wrath');
  const first = project.addChild(PROJECT, { title: 'One', body: 'Sing, goddess' })!;
  const onleft = vi.fn();
  const view = mount(PagesView, {
    target,
    props: {
      project,
      projectId: 'p',
      side: 'left',
      at: PROJECT,
      onleft,
      ontext: (...what: unknown[]) => void going.shown.push(what),
      focused: true,
      ...props,
    },
  });
  flushSync();
  done = () => {
    void unmount(view);
    target.remove();
    flushSync();
  };
  const settled = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
    flushSync();
  };
  await settled();
  const scroller = target.querySelector<HTMLElement>('[data-pages-scroller]')!;
  return {
    target,
    view,
    project,
    onleft,
    settled,
    scroller,
    scroll(top: number) {
      scroller.scrollTop = top;
      scroller.dispatchEvent(new Event('scroll'));
      flushSync();
    },
    /** The numbers of the pages that stand in the document. */
    there: () =>
      [...target.querySelectorAll<HTMLElement>('[data-page]')].map((p) => Number(p.dataset.page)),
    page: (n: number) => target.querySelector<HTMLElement>(`[data-page="${n}"]`)!,
    write: (text: string) =>
      project.transact(() => fillBody(project.fragment(first, 'body')!, text)),
    resize(width: number, height = room.height) {
      room.width = width;
      room.height = height;
      resized();
      flushSync();
    },
  };
}
const key = (name: string, ctrlKey = false) => {
  const event = new KeyboardEvent('keydown', { key: name, ctrlKey, cancelable: true });
  shortcuts.handle(event);
  flushSync();
  return event.defaultPrevented;
};

beforeEach(() => {
  vi.useFakeTimers();
  room.width = 448;
  room.height = 600;
  Object.assign(core, {
    stamps: Array.from({ length: 20 }, (_, i) => i + 1),
    labels: (n: number) => String(n),
    single: false,
    fails: null,
    found: null,
    sought: [],
    trouble: [],
    element: 'a',
    asked: [],
    on: undefined,
    called: {},
    request: null,
    designed: false,
    moves: false,
    things: null,
    leads: null,
    opened: [],
  });
  Object.assign(going, { shown: [], wanted: null, taken: [] });
});
afterEach(() => {
  done();
  done = () => {};
  vi.useRealTimers();
});

describe('the pages in a side', () => {
  it('are those in view and near it, each an image with its number for those who cannot see', async () => {
    core.labels = (n) => (n === 2 ? 'ii' : '');
    const { there, page, scroll } = await setUp();
    expect(there()).toEqual([1, 2, 3]);
    expect(page(1).getAttribute('aria-label')).toBe('Page 1');
    expect(page(2).getAttribute('aria-label')).toBe('Page ii');
    expect(page(1).querySelector('canvas')).not.toBeNull();
    // As wide as the side, with the room at the sides.
    expect(page(1).style.width).toBe('400px');
    scroll(24 + 10 * 624);
    expect(there()).toEqual([9, 10, 11, 12, 13]);
  });

  it('are one under another in a narrow side, and two and two where there is room', async () => {
    const { view, resize, page } = await setUp();
    expect(view.twoShown()).toBe(false);
    resize(1200);
    expect(view.twoShown()).toBe(true);
    expect(page(2).style.left).not.toBe(page(3).style.left);
    expect(page(2).style.top).toBe(page(3).style.top);
    view.setTwo(false);
    flushSync();
    expect(view.twoShown()).toBe(false);
  });

  it('show the page that was gone to when two become one', async () => {
    room.width = 1200;
    const { view, resize } = await setUp();
    view.toPage(7);
    expect(view.pageNow()).toBe(7);
    resize(448);
    expect(view.twoShown()).toBe(false);
    expect(view.pageNow()).toBe(7);
  });

  it('are stood where they stood elsewhere, shown as they were there', async () => {
    const { view } = await setUp();
    const left: PagesLeft = { place: { page: 9, x: 0.5, y: 0.25 }, zoom: 1.5, two: false };
    view.standAt(left);
    flushSync();
    expect([view.pageNow(), view.zoomChosen(), view.twoShown()]).toEqual([9, 1.5, false]);
    const { place, ...shown } = view.leftNow();
    expect([shown, place.page]).toEqual([{ zoom: 1.5, two: false }, 9]);
    expect(place.y).toBeCloseTo(0.25, 2);
  });

  it('have no two to choose where no page faces another', async () => {
    core.single = true;
    room.width = 2000;
    const { view } = await setUp();
    expect(view.twoShown()).toBeNull();
  });

  it('keep what is in the middle of the view there, when larger, when the side is wider, and when pages came before it', async () => {
    const { view, scroller, scroll, resize, write, settled } = await setUp();
    // The middle of page 6.
    scroll(24 + 5 * 624 + 300 - 300);
    expect(view.pageNow()).toBe(6);
    view.zoomTo(1.5);
    flushSync();
    expect(scroller.scrollTop).toBe(24 + 5 * (1200 + 24) + 600 - 300);
    expect(view.pageNow()).toBe(6);
    resize(300);
    expect(view.pageNow()).toBe(6);
    view.zoomTo('width');
    flushSync();
    expect(scroller.scrollTop).toBe(24 + 5 * (378 + 24) + 189 - 300);

    core.stamps = [1, 101, 102, ...core.stamps.slice(1)];
    write('much more');
    await settled(3000);
    expect(view.pageCount()).toBe(22);
    expect(view.pageNow()).toBe(8);
    expect(scroller.scrollTop).toBe(24 + 7 * (378 + 24) + 189 - 300);
  });

  it('stay at the text that is read where pages came before it and every number printed is another', async () => {
    const { view, project, scroll, write, settled } = await setUp();
    core.element = project.addChild(PROJECT, { title: 'Two', body: 'of Achilles' })!;
    scroll(24 + 5 * 624);
    await settled(3000);
    expect(view.pageNow()).toBe(6);
    core.found = { page: 8, x: 50, y: 60, width: 10, height: 10 };
    core.stamps = Array.from({ length: 22 }, (_, i) => 100 + i);
    write('much more');
    await settled(3000);
    expect(core.sought.map(([spot]) => spot.element)).toEqual([core.element]);
    expect(view.pageNow()).toBe(8);
  });

  it('do not move while one writes beside and the pages before are as they were', async () => {
    const { scroller, scroll, write, settled } = await setUp();
    scroll(1234);
    const set = vi.fn();
    Object.defineProperty(scroller, 'scrollTop', { get: () => 1234, set, configurable: true });
    core.stamps = core.stamps.map((s) => (s === 2 ? 99 : s));
    write('other');
    await settled(3000);
    expect(set).not.toHaveBeenCalled();
  });

  it('are found again where they were left, and say where they are left', async () => {
    const left = { place: { page: 9, x: 0.5, y: 0.5 }, zoom: 1.5, two: false };
    const { view, scroller, scroll, onleft, settled } = await setUp({ left });
    expect(view.pageNow()).toBe(9);
    expect(view.factor()).toBe(1.5);
    expect(scroller.scrollTop).toBe(24 + 8 * 1224 + 600 - 300);
    // Being put there is no scrolling of the reader's.
    scroller.dispatchEvent(new Event('scroll'));
    await settled(1000);
    expect(onleft).not.toHaveBeenCalled();
    scroll(24);
    done();
    done = () => {};
    expect(onleft).toHaveBeenCalledWith(PROJECT, {
      place: { page: 1, x: 0.5, y: 0.25 },
      zoom: 1.5,
      two: false,
    });
  });

  it('begin at the top where they were not read before, and wait for the window to have a size', async () => {
    room.width = 0;
    const { view, there, resize, settled } = await setUp();
    resize(448);
    await settled();
    expect(there()).toEqual([1, 2, 3]);
    expect(view.pageNow()).toBe(1);
  });

  it('go to the first page and the last, larger and smaller, by the keys of the side that has the focus', async () => {
    const { view } = await setUp();
    expect(key('End')).toBe(true);
    expect(view.pageNow()).toBe(20);
    key('Home');
    expect(view.pageNow()).toBe(1);
    const before = view.factor();
    key('+', true);
    expect(view.factor()).toBeGreaterThan(before);
    key('0', true);
    expect(view.factor()).toBe(before);
    const other = document.createElement('input');
    document.body.append(other);
    other.focus();
    expect(key('+', true)).toBe(false);
    other.remove();
  });

  it('say why they could not be made, and are made when tried again', async () => {
    core.fails = 'There is no Pandoc';
    const { target, there, settled, write } = await setUp();
    expect(target.textContent).toContain('There is no Pandoc');
    core.fails = null;
    target.querySelector<HTMLButtonElement>('button')!.click();
    await settled();
    expect(there()).toEqual([1, 2, 3]);
    // Where there were pages, they stay.
    core.fails = 'Too long';
    write('other');
    await settled(3000);
    expect(there()).toEqual([1, 2, 3]);
    expect(target.querySelector('[role="alert"]')?.textContent).toContain('Too long');
  });

  it('are of the project they were made for, also once what holds them has let go of it', async () => {
    // As the window of the pages does when it follows another document: it lets go of the
    // project before the view is gone, and its bar reads the view meanwhile.
    const target = document.createElement('div');
    document.body.append(target);
    const project = new Project(null);
    project.begin('Wrath');
    project.addChild(PROJECT, { title: 'One', body: 'Sing, goddess' });
    const held = $state<{ project: InstanceType<typeof Project> | null }>({ project });
    const view = mount(PagesView, {
      target,
      props: {
        get project() {
          return held.project!;
        },
        projectId: 'p',
        side: 'left',
        at: PROJECT,
        ontext: () => {},
      },
    });
    done = () => {
      void unmount(view);
      target.remove();
      flushSync();
    };
    await vi.advanceTimersByTimeAsync(0);
    flushSync();
    expect(view.pageCount()).toBe(20);
    held.project = null;
    flushSync();
    expect(() => [view.keptShown(), view.remarks(), view.pageNow()]).not.toThrow();
    expect(view.keptShown()).toBe(false);
  });
});

describe('from the pages to the text, and back', () => {
  const press = (page: HTMLElement, x: number, y: number) =>
    page.dispatchEvent(new MouseEvent('dblclick', { clientX: x, clientY: y, bubbles: true }));

  it('a word pressed twice is shown in the text, and nothing is where no word is', async () => {
    const { page, settled } = await setUp();
    press(page(2), 60, 70);
    await settled();
    expect(going.shown).toEqual([[{ element: 'a', steps: [{ block: 2 }], at: 6 }, 11]]);
    press(page(2), 60, 400);
    await settled();
    expect(going.shown).toHaveLength(1);
  });

  it('a letter asked for in the text is gone to, lit for a moment, and taken', async () => {
    const spot = { element: 'a', steps: [{ block: 0 }], at: 3 };
    going.wanted = { project: 'p', side: 'left', spot };
    core.found = { page: 12, x: 60, y: 300, width: 30, height: 12 };
    const { view, scroller, target, settled } = await setUp();
    expect(core.sought).toEqual([[spot, 1]]);
    expect(view.pageNow()).toBe(12);
    const top = 24 + 11 * 624 + 300;
    expect(scroller.scrollTop).toBeLessThan(top);
    expect(scroller.scrollTop + room.height).toBeGreaterThan(top + 12);
    expect(going.taken).toEqual([going.wanted]);
    expect(target.querySelector<HTMLElement>('[data-page="12"] [data-lit]')?.style.top).toBe(
      '298px',
    );
    await settled(2000);
    expect(target.querySelector('[data-lit]')).toBeNull();
  });

  it('what is seen already stays where it is', async () => {
    going.wanted = { project: 'p', side: 'left', spot: { element: 'a', steps: [], at: 0 } };
    core.found = { page: 1, x: 60, y: 200, width: 30, height: 12 };
    const { scroller } = await setUp();
    expect(scroller.scrollTop).toBe(0);
  });

  it('an element that is asked for is sought by its name', async () => {
    core.found = { page: 3, x: 0, y: 0, width: 10, height: 10 };
    const onreveal = vi.fn();
    const { view } = await setUp({ reveal: 'a', onreveal });
    // Once: turned away from and back to, the pages are where they were left.
    expect(onreveal).toHaveBeenCalledTimes(1);
    expect(core.sought).toEqual([[{ element: 'a', steps: ['name'], at: 0 }, 1]]);
    expect(view.pageNow()).toBe(3);
  });

  it('the first letter in view is told, for the text to open at', async () => {
    const { view, scroll } = await setUp();
    expect(await view.spotInView()).toEqual({ element: 'a', steps: [{ block: 1 }], at: 0 });
    // Scrolled past the first line of page 1, and then past all of its text.
    scroll(24 + 65);
    expect(await view.spotInView()).toEqual({ element: 'a', steps: [{ block: 1 }], at: 6 });
    scroll(24 + 200);
    expect(await view.spotInView()).toEqual({ element: 'a', steps: [{ block: 2 }], at: 0 });
  });
});

// ---- the bar at what is taken ----

/** A click at a point of a page; `detail` 2 for the second of two that follow at once. */
const click = (page: HTMLElement, x: number, y: number, detail = 1, ctrlKey = false) =>
  page.dispatchEvent(
    new MouseEvent('click', { clientX: x, clientY: y, bubbles: true, detail, ctrlKey }),
  );
const twice = (page: HTMLElement, x: number, y: number) =>
  page.dispatchEvent(new MouseEvent('dblclick', { clientX: x, clientY: y, bubbles: true }));
const over = (page: HTMLElement, x: number, y: number) =>
  page.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: y, bubbles: true }));
/** The bar as it is read: what is taken, the path, and what is said of it. */
const bar = (target: HTMLElement) => {
  const at = target.querySelector<HTMLElement>('[data-taken-bar]');
  if (!at) return null;
  const words = (of: string) => [...at.querySelectorAll(of)].map((e) => e.textContent!.trim());
  return {
    is: at.dataset.takenBar,
    path: words('[data-step]'),
    facts: [
      ...[...at.querySelectorAll('[data-fact]')].map((e) =>
        [...e.children].map((c) => c.textContent).join(' '),
      ),
      ...[...at.querySelectorAll<HTMLElement>('[data-dial]')].map(
        (e) => `${e.querySelector('.name')!.textContent} ${e.dataset.told}`,
      ),
    ],
  };
};
const step = (target: HTMLElement, name: string) =>
  target.querySelector<HTMLButtonElement>(`[data-taken-bar] button[data-step="${name}"]`)!;

describe('what is taken of a page', () => {
  it('is nothing at first; then the paragraph, the line and the word, each with its path', async () => {
    const { target, page, settled } = await setUp();
    expect(bar(target)).toBeNull();
    const at = [60, 70] as const;
    click(page(2), ...at);
    await settled();
    expect(bar(target)).toEqual({
      is: 'thing',
      path: ['Page 2', 'Text', 'Paragraph'],
      facts: ['Font Libertinus Serif', 'Size 10.5 pt', 'Line spacing 14 pt'],
    });
    expect(core.asked).toEqual([
      { element: 'a', steps: [{ block: 2 }], at: 0, kind: 'text', style: 'text' },
    ]);
    const marked = () => target.querySelector<HTMLElement>('[data-taken]')!.style;
    expect([marked().left, marked().top, marked().width]).toEqual(['46px', '46px', '308px']);

    click(page(2), ...at);
    await settled();
    expect(bar(target)).toMatchObject({ is: 'line', facts: ['Spaces Normal'] });
    click(page(2), ...at);
    await settled();
    expect(bar(target)).toMatchObject({
      path: ['Page 2', 'Text', 'Paragraph', 'Line', 'Word'],
      facts: ['Font Libertinus Serif', 'Size 10.5 pt'],
    });
    expect(core.asked.at(-1)).toMatchObject({ at: 6, letter: true });
  });

  it('is what the path is clicked at, out to the document, and Escape lets it go', async () => {
    const { target, page, scroller, settled } = await setUp();
    click(page(1), 60, 70);
    await settled();
    step(target, 'box').click();
    await settled();
    expect(bar(target)).toMatchObject({ is: 'box', facts: ['Size 105.8 × 176.4 mm'] });
    step(target, 'page').click();
    await settled();
    expect(bar(target)).toMatchObject({ is: 'page', facts: ['Size 141.1 × 211.7 mm'] });
    expect(target.querySelector('[data-holds]')).toBeNull();
    expect(bar(target)!.path).toEqual(['Wrath', 'Page 1']);
    step(target, 'document').click();
    await settled();
    expect(bar(target)).toEqual({ is: 'document', path: ['Wrath'], facts: ['Pages 20'] });
    scroller.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    flushSync();
    expect(bar(target)).toBeNull();
    expect(target.querySelector('[data-taken]')).toBeNull();
  });

  it('an element is called by its own name, with the pages it has', async () => {
    const { target, project, page, write, settled } = await setUp();
    core.on = project.addChild(PROJECT, { title: 'The tides', body: '' })!;
    write('other');
    await settled(3000);
    click(page(1), 5, 300);
    await settled();
    expect(bar(target)).toEqual({
      is: 'margin',
      path: ['Page 1', 'Inner margin'],
      facts: ['Width 17.6 mm'],
    });
    step(target, 'page').click();
    await settled();
    expect(bar(target)!.path).toEqual(['Wrath', 'The tides', 'Page 1']);
    step(target, 'element').click();
    await settled();
    expect(bar(target)).toMatchObject({ is: 'element', facts: ['Pages 1–20', 'Number None'] });
  });

  it('an element without a name is called by the division that it is', async () => {
    const { target, project, page, write, settled } = await setUp();
    core.on = project.addChild(PROJECT, { title: '', body: 'It rains.' })!;
    write('other');
    await settled(3000);
    click(page(1), 5, 300);
    await settled();
    step(target, 'page').click();
    await settled();
    expect(bar(target)!.path).toEqual(['Wrath', 'Untitled', 'Page 1']);
    core.called = { [core.on]: 'Scene 2' };
    write('and another');
    await settled(3000);
    expect(bar(target)!.path).toEqual(['Wrath', 'Scene 2', 'Page 1']);
  });

  it('where no page faces another the margins are those at the left and the right', async () => {
    core.single = true;
    const { target, page, settled } = await setUp();
    click(page(1), 395, 300);
    await settled();
    expect(bar(target)!.path).toEqual(['Page 1', 'Right margin']);
  });

  it('what a click would take is marked under the pointer, and not what is taken', async () => {
    const { target, page, settled } = await setUp();
    over(page(1), 60, 70);
    await settled();
    const next = () => target.querySelector<HTMLElement>('[data-next]');
    expect(next()!.style.height).toBe('38px');
    click(page(1), 60, 70);
    await settled();
    expect(next()).toBeNull();
    over(page(1), 61, 70);
    await settled();
    expect(next()!.style.height).toBe('18px');
    page(1).dispatchEvent(new MouseEvent('pointerleave'));
    flushSync();
    expect(next()).toBeNull();
  });

  it('a double click goes to the text, and nothing is left taken', async () => {
    const { target, page, settled } = await setUp();
    click(page(2), 60, 70);
    click(page(2), 60, 70, 2);
    page(2).dispatchEvent(new MouseEvent('dblclick', { clientX: 60, clientY: 70, bubbles: true }));
    await settled();
    expect(going.shown).toHaveLength(1);
    expect(bar(target)).toBeNull();
  });

  it('a click beside the pages lets go, and one in the bar does not', async () => {
    const { target, page, scroller, settled } = await setUp();
    click(page(1), 60, 70);
    await settled();
    target
      .querySelector('[data-taken-bar]')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    flushSync();
    expect(bar(target)).not.toBeNull();
    scroller.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    flushSync();
    expect(bar(target)).toBeNull();
  });

  it('stays while the pages are made anew, and is let go of where its own text was changed', async () => {
    const { target, project, page, write, settled } = await setUp();
    core.element = project.addChild(PROJECT, { title: 'Two', body: 'of Achilles' })!;
    await settled(3000);
    click(page(2), 60, 70);
    await settled();
    expect(bar(target)!.is).toBe('thing');
    core.stamps = core.stamps.map((s) => s + 100);
    write('otherwise');
    await settled(3000);
    expect(bar(target)).toMatchObject({ is: 'thing', path: ['Page 2', 'Text', 'Paragraph'] });

    project.transact(() => fillBody(project.fragment(core.element, 'body')!, 'no more'));
    core.stamps = core.stamps.map((s) => s + 100);
    await settled(3000);
    expect(bar(target)).toBeNull();
  });
});

describe('a table on a page', () => {
  it('is taken by its cells, and the path leads out to it; it is asked how wide it is', async () => {
    core.things = tableAt(50);
    const { target, page, settled } = await setUp();
    click(page(1), 60, 80);
    await settled();
    expect(bar(target)!.path).toEqual(['Page 1', 'Text', 'Table', 'Cell', 'Paragraph']);
    step(target, 'cell').click();
    await settled();
    expect(bar(target)).toEqual({
      is: 'cell',
      path: ['Page 1', 'Text', 'Table', 'Cell'],
      facts: ['Column width 35.3 mm'],
    });
    // The table stands in dots about it.
    expect(target.querySelector<HTMLElement>('.within')?.style.width).toBe('308px');
    step(target, 'table').click();
    await settled();
    expect(bar(target)).toEqual({
      is: 'table',
      path: ['Page 1', 'Text', 'Table'],
      facts: ['Width 105.8 mm', 'Make smaller to fit Off'],
    });
    expect(core.asked.at(-1)).toEqual({
      element: 'a',
      steps: [{ block: 2 }],
      at: 0,
      kind: 'table',
      style: 'table',
    });
    // A cell that nothing is written in is taken by a click.
    click(page(1), 200, 80);
    await settled();
    expect(bar(target)!.is).toBe('cell');
  });

  it('opens the text in a cell by a double click, also where that is empty', async () => {
    core.things = tableAt(50);
    const { page, settled } = await setUp();
    twice(page(1), 60, 85);
    twice(page(1), 200, 85);
    await settled();
    const cell = (n: number) => [{ block: 2 }, { cell: [1, n] }, { block: 0 }];
    expect(going.shown).toEqual([
      [{ element: 'a', steps: cell(0), at: 0 }, 5],
      [{ element: 'a', steps: cell(1), at: 0 }, 0],
    ]);
  });
});

describe('what leads somewhere', () => {
  const spot: Spot = { element: 'b', steps: [{ block: 3 }], at: 4 };
  const at: Found = { page: 12, x: 60, y: 300, width: 30, height: 12 };
  const entry = (): MapThing => ({
    kind: 'text',
    place: { element: 'a', steps: [{ block: 0 }, { made: 2 }] },
    style: 'contents-1',
    x: 50,
    y: 50,
    width: 300,
    height: 14,
    lines: [lineOf(50, 50, 0, 3)],
  });
  const button = (target: HTMLElement) => target.querySelector<HTMLElement>('[data-leads]');

  it('has a button in the bar at a word, which goes there, lights it and lets go', async () => {
    core.leads = { spot, at };
    core.labels = (n) => String(n - 2);
    const { target, view, page, settled } = await setUp();
    click(page(1), 60, 70);
    await settled();
    expect(button(target)).toBeNull();
    click(page(1), 60, 70);
    await settled();
    click(page(1), 60, 70);
    await settled();
    expect(button(target)!.textContent!.trim()).toBe('Go to page 10');
    button(target)!.click();
    await settled();
    expect(view.pageNow()).toBe(12);
    expect(target.querySelector('[data-page="12"] [data-lit]')).not.toBeNull();
    expect(bar(target)).toBeNull();
    // It was told where that stands, and is not sought again.
    expect(core.sought).toEqual([]);
  });

  it('an address is shown as it is, and opened by the system; one that could run something is not', async () => {
    core.leads = { address: 'https://example.org/sea' };
    const { target, page, settled } = await setUp();
    for (let i = 0; i < 3; i++) {
      click(page(1), 60, 70);
      await settled();
    }
    expect(button(target)!.textContent!.trim()).toBe('https://example.org/sea');
    button(target)!.click();
    await settled();
    expect(core.opened).toEqual(['https://example.org/sea']);
    expect(bar(target)!.is).toBe('word');
    core.leads = { address: 'javascript:alert(1)' };
    click(page(1), 60, 70, 1, true);
    await settled();
    expect([core.opened.length, button(target)]).toEqual([1, null]);
  });

  it('is gone to at once by Ctrl and a click, which is a click as any where nothing leads', async () => {
    const { target, view, page, settled } = await setUp();
    click(page(1), 60, 70, 1, true);
    await settled();
    expect([bar(target)!.is, view.pageNow()]).toEqual(['thing', 1]);
    core.leads = { spot, at };
    click(page(1), 60, 70, 1, true);
    await settled();
    expect([bar(target), view.pageNow()]).toEqual([null, 12]);
    expect(core.asked.at(-1)).toMatchObject({ at: 6, letter: true });
  });

  it('what the program made is opened by a double click where it leads, or else at its element', async () => {
    core.things = [entry()];
    const { target, page, settled } = await setUp();
    click(page(1), 60, 56);
    await settled();
    expect(bar(target)!.path).toEqual(['Page 1', 'Text', 'Entry in the contents']);
    expect(target.querySelector<HTMLElement>('[data-holds]')!.dataset.holds).toBe('everywhere');
    expect(button(target)).toBeNull();
    twice(page(1), 60, 56);
    await settled();
    const made = { element: 'a', steps: [{ block: 0 }, { made: 2 }], at: 0 };
    core.leads = { spot, at };
    twice(page(1), 60, 56);
    await settled();
    // What was made is opened at the name of its element (`inWriting`).
    expect(going.shown).toEqual([
      [made, 5],
      [spot, 4],
    ]);
    // Taken whole it leads as its words do, and looks as it does.
    click(page(1), 60, 56);
    await settled();
    expect(bar(target)!.is).toBe('thing');
    expect(button(target)!.textContent!.trim()).toBe('Go to page 12');
  });

  it('a note that stands at the end is opened as one at the foot', async () => {
    const steps = [{ block: 0 }, { note: 9 }];
    core.things = [{ ...entry(), kind: 'note', style: 'endnote', place: { element: 'a', steps } }];
    const { target, page, settled } = await setUp();
    click(page(1), 60, 56);
    await settled();
    expect(bar(target)!.path.at(-1)).toBe('Note');
    twice(page(1), 110, 56);
    await settled();
    expect(going.shown).toEqual([[{ element: 'a', steps, at: 6 }, 11]]);
  });
});

describe('adjusting by the bar', () => {
  /** A press in the bar, as the pointer makes it: it stays on the bar until it leaves. */
  const pressIn = (target: HTMLElement, what: string) => {
    const button = target.querySelector<HTMLButtonElement>(`[data-taken-bar] ${what}`)!;
    for (const type of ['pointerdown', 'mousedown', 'click'])
      button.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
    flushSync();
  };
  const field = (target: HTMLElement) =>
    target.querySelector<HTMLInputElement>('[data-on] input[data-dial-value]')!;
  const type = async (target: HTMLElement, text: string, key = 'Enter') => {
    const at = field(target);
    at.focus();
    at.value = text;
    at.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    at.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    flushSync();
  };

  it('asks for more and less, says how it is now, and lets go', async () => {
    const { target, project, page, settled } = await setUp();
    click(page(1), 60, 70);
    await settled();
    const go = () => target.querySelector<HTMLButtonElement>('[data-let-go]')!;
    expect([go().disabled, go().classList.contains('unseen')]).toEqual([true, true]);
    pressIn(target, '[data-more]');
    expect(bar(target)!.facts[1]).toBe('Size 11 pt');
    pressIn(target, '[data-more]');
    await settled();
    await settled();
    expect(bar(target)!.facts[1]).toBe('Size 11.5 pt');
    expect(project.designSaid(PROJECT)).toEqual({ 'styles/text/size': { by: 1 } });
    pressIn(target, '[data-less]');
    expect(project.designSaid(PROJECT)).toEqual({ 'styles/text/size': { by: 0.5 } });
    expect(go().disabled).toBe(false);
    pressIn(target, '[data-let-go]');
    await settled();
    await settled();
    expect(project.designSaid(PROJECT)).toEqual({});
    expect(bar(target)!.facts[1]).toBe('Size 10.5 pt');
  });

  it('another of its dials is turned where that is pressed', async () => {
    const { target, project, page, scroller, settled } = await setUp();
    click(page(1), 60, 70);
    await settled();
    const on = () => target.querySelector<HTMLElement>('[data-on]')!;
    expect(on().dataset.dial).toBe('size');
    pressIn(target, '[data-dial="spacing"]');
    expect(on().dataset.dial).toBe('spacing');
    expect(on().textContent).toContain('Looser');
    pressIn(target, '[data-pin]');
    expect(project.designSaid(PROJECT)).toEqual({ 'styles/text/lineSpacing': 14 });
    expect(on().querySelector('[data-pin]')!.getAttribute('aria-pressed')).toBe('true');
    pressIn(target, '[data-dial="font"]');
    await settled();
    expect(on().querySelector('[data-more], [data-pin]')).toBeNull();
    pressIn(target, '[data-on] [aria-haspopup="dialog"]');
    await settled();
    const list = [...document.querySelectorAll<HTMLElement>('[data-fonts-of], [data-font]')];
    expect(list.map((el) => el.textContent!.trim())).toEqual([
      'Glaukopis',
      'Libertinus Serif',
      'This computer',
      'Gentium Plus',
    ]);
    list[3].click();
    flushSync();
    expect(project.designSaid(PROJECT)['styles/text/font']).toBe('Gentium Plus');
    await settled();
    expect(document.activeElement).toBe(scroller);
  });

  it('what is typed is fixed, and what is no length is refused; then the pages have the keys', async () => {
    core.designed = true;
    const { target, project, page, scroller, settled } = await setUp();
    click(page(1), 5, 300);
    await settled();
    expect(bar(target)).toMatchObject({ is: 'margin', facts: ['Inner margin 17.6 mm'] });
    await type(target, 'wide');
    expect(field(target).getAttribute('aria-invalid')).toBe('true');
    expect(project.designSaid(PROJECT)).toEqual({});
    // Escape leaves the field, and what is taken stays.
    await type(target, '30', 'Escape');
    expect([field(target).value, document.activeElement]).toEqual(['17.6 mm', scroller]);
    await type(target, '2,54 cm');
    expect(project.designSaid(PROJECT)).toEqual({ 'pages/text/inner': 72 });
    expect(document.activeElement).toBe(scroller);
    await settled();
    await settled();
    expect(bar(target)!.facts).toEqual(['Inner margin 25.4 mm']);
    expect(target.querySelector('[data-pin]')!.getAttribute('aria-pressed')).toBe('true');
  });

  it('a menu says where it holds, and there another place is chosen', async () => {
    core.designed = true;
    const { target, project, page, settled } = await setUp();
    core.element = project.addChild(PROJECT, { title: 'Two', body: 'of Achilles' })!;
    await settled(3000);
    click(page(1), 60, 70);
    await settled();
    pressIn(target, '[data-more]');
    const holds = () => target.querySelector<HTMLElement>('[data-holds]')!;
    expect(holds().textContent!.trim()).toBe('Everywhere like this');
    pressIn(target, '[data-holds]');
    const items = menuState.current!.items as { label: string; checked: boolean; action(): void }[];
    expect(items.map(({ label, checked }) => [label, checked])).toEqual([
      ['Only here', false],
      ['In “Two”', false],
      ['Everywhere like this', true],
    ]);
    items[1].action();
    closeMenu();
    flushSync();
    expect(holds().dataset.holds).toBe(core.element);
    expect(project.designSaid(PROJECT)).toEqual({});
    expect(project.designSaid(core.element)).toEqual({ 'styles/text/size': { by: 0.5 } });
  });

  it('it stays where it is while the pointer is on it, though what is taken moves', async () => {
    const { target, page, settled } = await setUp();
    click(page(1), 60, 70);
    await settled();
    const at = () => target.querySelector<HTMLElement>('[data-taken-bar]')!;
    const before = at().style.top;
    core.moves = true;
    pressIn(target, '[data-more]');
    await settled();
    await settled();
    expect(at().style.top).toBe(before);
    at().dispatchEvent(new MouseEvent('pointerleave'));
    flushSync();
    expect(parseFloat(at().style.top)).toBe(parseFloat(before) + 100);
  });

  describe('dragging', () => {
    const pull = (target: HTMLElement, side: string, type: string, x: number) => {
      const edge = target.querySelector<HTMLElement>(`[data-edge="${side}"]`)!;
      edge.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: 300, bubbles: true }));
      flushSync();
    };
    HTMLElement.prototype.setPointerCapture = () => {};

    it('a margin is dragged by its edge, with a line and the bar that follow, and is fixed there', async () => {
      core.designed = true;
      const { target, project, page, settled } = await setUp();
      click(page(1), 5, 300);
      await settled();
      pull(target, 'right', 'pointerdown', 50);
      pull(target, 'right', 'pointermove', 52);
      expect(target.querySelector('[data-dragged]')).toBeNull();
      pull(target, 'right', 'pointermove', 107);
      expect(bar(target)!.facts).toEqual(['Inner margin 37.5 mm']);
      const line = target.querySelector<HTMLElement>('[data-dragged]')!;
      expect(parseFloat(line.style.left)).toBeCloseTo((37.5 * 72) / 25.4 - 1, 1);
      expect(project.designSaid(PROJECT)).toEqual({});
      pull(target, 'right', 'pointerup', 107);
      pull(target, 'right', 'click', 107);
      await settled();
      await settled();
      expect(project.designSaid(PROJECT)).toEqual({ 'pages/text/inner': 106.2992 });
      // Nothing else is taken by it.
      expect(bar(target)).toMatchObject({ is: 'margin', facts: ['Inner margin 37.5 mm'] });
      expect(target.querySelector('[data-dragged]')).toBeNull();
      project.undo();
      expect(project.designSaid(PROJECT)).toEqual({});
    });

    it('Escape leaves it as it was, and what is taken stays; a press that moves nothing is a click', async () => {
      core.designed = true;
      const { target, project, page, settled } = await setUp();
      click(page(1), 5, 300);
      await settled();
      pull(target, 'right', 'pointerdown', 50);
      pull(target, 'right', 'pointermove', 90);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
      flushSync();
      pull(target, 'right', 'pointerup', 90);
      pull(target, 'right', 'click', 90);
      await settled();
      expect(project.designSaid(PROJECT)).toEqual({});
      expect(bar(target)).toMatchObject({ is: 'margin', facts: ['Inner margin 17.6 mm'] });
      // At the paragraph that begins there.
      for (const type of ['pointerdown', 'pointerup', 'click'])
        target
          .querySelector('[data-edge]')!
          .dispatchEvent(new MouseEvent(type, { clientX: 51, clientY: 60, bubbles: true }));
      await settled();
      expect(bar(target)!.is).toBe('thing');
    });
  });
});

describe('everything about what is taken', () => {
  const panel = (target: HTMLElement) => target.querySelector<HTMLElement>('[data-everything]');
  const name = (target: HTMLElement) =>
    panel(target)?.querySelector('[data-taken-name]')?.textContent;
  const row = (target: HTMLElement, id: string) =>
    panel(target)!.querySelector<HTMLElement>(`[data-setting="${id}"]`)!;
  const press = (of: HTMLElement | null | undefined) => {
    of!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    flushSync();
  };
  const escape = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    flushSync();
  };
  /** The paragraph of the first page is taken, and everything about it shown. */
  async function opened() {
    const all = await setUp();
    click(all.page(1), 60, 70);
    await all.settled();
    press(all.target.querySelector<HTMLElement>('[data-everything-open]'));
    await all.settled();
    await all.settled();
    return all;
  }

  it('is opened by the three dots of the bar, in place of that, and closed again', async () => {
    const { target, settled } = await opened();
    expect([name(target), bar(target)]).toEqual(['Paragraph', null]);
    expect(
      [...panel(target)!.querySelectorAll<HTMLElement>('[data-setting]')].map(
        (one) => one.dataset.setting,
      ),
    ).toEqual(
      ['font', 'size', 'spacing', 'align'].map((id) => (id === 'spacing' ? 'lineSpacing' : id)),
    );
    press(panel(target)!.querySelector<HTMLElement>('[data-everything-close]'));
    await settled();
    expect([panel(target), bar(target)?.is]).toEqual([null, 'thing']);
  });

  it('a setting is said there at the place that is shown, and let go of', async () => {
    const { target, project, settled } = await opened();
    const more = () => row(target, 'size').querySelectorAll<HTMLElement>('button')[1];
    expect(row(target, 'size').dataset.said).toBeUndefined();
    press(more());
    await settled();
    await settled();
    expect(project.designSaid(PROJECT)).toEqual({ 'styles/text/size': { by: 0.5 } });
    expect(row(target, 'size').dataset.said).toBe('true');
    press(row(target, 'align').querySelector<HTMLElement>('[role="radio"]'));
    await settled();
    await settled();
    expect(project.designSaid(PROJECT)).toMatchObject({ 'styles/text/align': 'start' });
    press(row(target, 'size').querySelector<HTMLElement>('[data-let-go]'));
    await settled();
    expect(project.designSaid(PROJECT)).toEqual({ 'styles/text/align': 'start' });
  });

  it('a setting is found by its name; one of the page is gone to', async () => {
    const { target, settled } = await opened();
    const field = panel(target)!.querySelector<HTMLInputElement>('[data-find-setting]')!;
    const write = (what: string) => {
      field.value = what;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      flushSync();
    };
    write('leading');
    const there = () =>
      [...panel(target)!.querySelectorAll<HTMLElement>('[data-setting]')].map(
        (one) => one.dataset.setting,
      );
    expect(there()).toEqual(['lineSpacing']);
    write('inner mar');
    const beyond = panel(target)!.querySelector<HTMLElement>('[data-beyond]')!;
    expect([there(), beyond.textContent!.trim()]).toEqual([[], 'Inner margin']);
    press(beyond);
    await settled();
    await settled(50);
    expect([name(target), field.value]).toEqual(['Page 1', '']);
    expect(there()).toContain('inner');
  });

  it('what is taken is followed where it moves as it is adjusted there, and not where one scrolls', async () => {
    room.height = 120;
    const { target, scroller, scroll, settled } = await opened();
    core.moves = true;
    const press_ = async () => {
      // Pages that came out otherwise have other stamps, by which their maps are known.
      core.stamps = core.stamps.map((stamp) => stamp + 100);
      press(row(target, 'size').querySelectorAll<HTMLElement>('button')[1]);
      for (let i = 0; i < 4; i++) await settled();
    };
    // Half a point larger, it stands a hundred points further down, past what is in view.
    await press_();
    expect(scroller.scrollTop).toBeGreaterThan(50);
    scroll(900);
    const was = scroller.scrollTop;
    await press_();
    expect(scroller.scrollTop).toBe(was);
  });

  it('what is taken after something else was is followed too', async () => {
    room.height = 160;
    const { target, page, scroller, scroll, settled } = await opened();
    scroll(500);
    await settled();
    scroll(0);
    press(panel(target)!.querySelector<HTMLElement>('[data-step="page"]'));
    await settled();
    click(page(1), 60, 70);
    await settled();
    await settled();
    core.moves = true;
    core.stamps = core.stamps.map((stamp) => stamp + 100);
    press(row(target, 'size').querySelectorAll<HTMLElement>('button')[1]);
    for (let i = 0; i < 4; i++) await settled();
    expect(scroller.scrollTop).toBeGreaterThan(50);
  });

  it('is of the document where nothing is taken; Escape lets go first, and then closes', async () => {
    const { target, settled } = await opened();
    escape();
    await settled();
    expect(name(target)).toBe('Wrath');
    expect(row(target, 'colours')).not.toBeNull();
    escape();
    await settled();
    expect(panel(target)).toBeNull();
  });
});
