import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Found, PageMap, PagesMade, Spot } from '$lib/api/pages';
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
};
const map = (number: number): PageMap => ({
  number,
  stamp: core.stamps[number - 1],
  boxes: [
    {
      name: 'text',
      carries: 'text',
      x: 50,
      y: 50,
      width: 300,
      height: 500,
      things: [
        {
          kind: 'text',
          place: { element: core.element, steps: [{ block: number }] },
          style: 'text',
          x: 50,
          y: 50,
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
  pagesMake: async (): Promise<PagesMade> => {
    if (core.fails) throw { kind: 'failed', message: core.fails };
    return {
      pages: core.stamps.map((stamp, i) => ({
        stamp,
        width: 400,
        height: 600,
        label: core.labels(i + 1),
      })),
      single: core.single,
      trouble: core.trouble,
    };
  },
  pagesDrawn: async (_: string, numbers: number[]) =>
    numbers.map((number) => ({ number, stamp: core.stamps[number - 1], svg: '<svg/>' })),
  pagesMaps: async (_: string, numbers: number[]) => numbers.map(map),
  pagesFind: async (_: string, spot: Spot, from?: number) => {
    core.sought.push([spot, from]);
    return core.found;
  },
  pagesStop: async () => {},
}));
vi.mock('$lib/document/documents.svelte', () => ({
  documents: {
    choice: () => ({ style: 'harvard', template: 'plain' }),
    choiceRead: async () => ({ style: 'harvard', template: 'plain' }),
  },
  styleAsked: (_: unknown, style: string) => ({ style }),
}));
vi.mock('$lib/document/designs', () => ({ designAt: () => ({ changes: {} }) }));
const going = vi.hoisted(() => ({
  shown: [] as unknown[],
  wanted: null as unknown,
  taken: [] as unknown[],
}));
vi.mock('./going.svelte', () => ({
  showInText: (...what: unknown[]) => going.shown.push(what),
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
    props: { project, projectId: 'p', side: 'left', at: PROJECT, onleft, focused: true, ...props },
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
});

describe('from the pages to the text, and back', () => {
  const press = (page: HTMLElement, x: number, y: number) =>
    page.dispatchEvent(new MouseEvent('dblclick', { clientX: x, clientY: y, bubbles: true }));

  it('a word pressed twice is shown in the text, and nothing is where no word is', async () => {
    const { page, settled } = await setUp();
    press(page(2), 60, 70);
    await settled();
    expect(going.shown).toEqual([['left', { element: 'a', steps: [{ block: 2 }], at: 6 }, 11]]);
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
