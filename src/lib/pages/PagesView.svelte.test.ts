import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AllAsked,
  AllTold,
  Found,
  Laying,
  Leads,
  LookAsked,
  MapBox,
  MapThing,
  PageLaid,
  PageMap,
  PagesMade,
  PagesRequest,
  Spot,
  PagesLeft,
} from '$lib/api/pages';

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
  /** The boxes that lie in front of the text on every page. */
  more: [] as MapBox[],
  /** Where the letters that are asked about lead. */
  leads: null as Leads | null,
  /** The addresses that the system was asked to open. */
  opened: [] as string[],
  /** Whether the text stands further down on its page the larger it is. */
  moves: false,
  /** What each page is in its row, where it can be laid by hand. */
  laid: [] as PageLaid[],
  /** What was asked to be done to a page. */
  layings: [] as [page: number, what: Laying][],
  /** What was asked for by hand and does nothing now. */
  asleep: [] as string[],
};
/** Past the last letter of any text: all the words of a paragraph are asked for. */
const LAST = 2 ** 32 - 1;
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
        design: 'text',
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
      adds: true,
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
    ...core.more,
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
        ...(core.laid[i] ? { laid: core.laid[i] } : {}),
      })),
      single: core.single,
      trouble: core.trouble,
      called: core.called,
      asleep: core.asleep,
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
    return {
      look,
      path: `styles/${asked.style}`,
      ...(asked.to === LAST ? { words: 'Sing, goddess' } : {}),
      ...(asked.letter && leads ? { leads } : {}),
    };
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
  // The texts here are of no element that there is: nothing is written in them (`writing/writing.svelte.test.ts`).
  pagesNearest: async () => null,
  pagesLetters: async () => [],
  pagesFirstIn: async () => null,
  pagesBoxes: async () => [],
  pagesFont: async () => null,
  pagesDesigns: async () => [],
  pagesLay: async (_: string, page: number, what: Laying) => {
    core.layings.push([page, what]);
    return null;
  },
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
    shownAt: () => undefined,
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

const { giveKinds } = await import('$lib/document/typed');
const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { fillBody } = await import('$lib/project/model/text');
const { PROJECT } = await import('$lib/project/model/types');
const { shortcuts } = await import('$lib/shell/keys.svelte');
const { panes } = await import('$lib/sides/panes.svelte');
const { closeMenu, menuState } = await import('$lib/ui/menu.svelte');
const { lineOf, tableAt } = await import('./fixtures');
const { HAS } = await import('./doing/actions');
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
  // In a narrow view the panel lies over the pages, and is shown once it is asked for.
  view.showPanel(true);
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
    more: [],
    leads: null,
    opened: [],
    asleep: [],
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

  it('do not go by what is the same on every page, as the number of the page', async () => {
    const { view, project, scroll, write, settled } = await setUp();
    const number = project.addChild(PROJECT, { title: 'Page number', body: 'Page' })!;
    core.things = [];
    const [x, y, width, height] = [50, 560, 300, 14];
    core.more = [
      {
        ...{ name: 'number', carries: 'element', same: true, said: number },
        ...{ x, y, width, height },
        things: [
          {
            ...{ kind: 'text', place: { element: number, steps: [{ block: 0 }] }, style: 'text' },
            ...{ x, y, width, height },
            lines: [{ x, y, base: 570, width, height, words: [[50, 20, 0, 4]] }],
          },
        ],
      },
    ];
    scroll(24 + 5 * 624);
    await settled(3000);
    // It is on the pages before as well.
    core.found = { page: 4, x, y, width, height };
    core.stamps = core.stamps.map((stamp, i) => (i === 5 ? 99 : stamp));
    write('much more');
    await settled(3000);
    expect(view.pageNow()).toBe(6);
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

// ---- the panel beside the pages ----

/** A click at a point of a page; `detail` 2 for the second of two that follow at once. */
const click = (page: HTMLElement, x: number, y: number, detail = 1, ctrlKey = false) =>
  page.dispatchEvent(
    new MouseEvent('click', { clientX: x, clientY: y, bubbles: true, detail, ctrlKey }),
  );
/** Clicks until so many steps in are taken: the box first, then the paragraph, the line and the word. */
async function into(
  all: Awaited<ReturnType<typeof setUp>>,
  x: number,
  y: number,
  clicks = 2,
  n = 1,
) {
  for (let i = 0; i < clicks; i++) {
    click(all.page(n), x, y);
    await all.settled();
  }
}
const over = (page: HTMLElement, x: number, y: number) =>
  page.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: y, bubbles: true }));
const press = (of: HTMLElement | null | undefined) => {
  for (const type of ['pointerdown', 'mousedown', 'click'])
    of!.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
  flushSync();
};
const panel = (target: HTMLElement) => target.querySelector<HTMLElement>('[data-panel-of]');
/** The panel as it is read: what is taken, with the way in to it, and what is told of it. */
const read = (target: HTMLElement) => {
  const at = panel(target);
  if (!at) return null;
  const words = (of: string) => [...at.querySelectorAll(of)].map((e) => e.textContent!.trim());
  return {
    is: at.dataset.panelOf,
    path: words('[data-step], [data-taken-name]'),
    facts: words('[data-fact]'),
  };
};
const step = (target: HTMLElement, name: string) =>
  target.querySelector<HTMLButtonElement>(`[data-panel-of] button[data-step="${name}"]`)!;
/** A setting in the panel, and what its field says. */
const row = (target: HTMLElement, id: string) =>
  panel(target)!.querySelector<HTMLElement>(`[data-setting="${id}"]`)!;
const field = (target: HTMLElement, id: string) =>
  row(target, id).querySelector<HTMLInputElement>('input')!;
const settings = (target: HTMLElement) =>
  [...panel(target)!.querySelectorAll<HTMLElement>('[data-group=""] [data-setting]')].map(
    (one) => one.dataset.setting,
  );
const actions = (target: HTMLElement) =>
  [...panel(target)!.querySelectorAll<HTMLButtonElement>('[data-action]')].map((one) => [
    one.dataset.action,
    !one.disabled,
  ]);

describe('what is taken of a page', () => {
  it('is nothing at first, and the panel is of the document; then the box, and the paragraph, each with the way in', async () => {
    const { target, page, settled } = await setUp();
    expect(read(target)).toMatchObject({ is: 'document', path: ['Wrath'] });
    const at = [60, 70] as const;
    click(page(2), ...at);
    await settled();
    expect(read(target)).toMatchObject({ is: 'box', path: ['Page 2', 'Text box'] });
    click(page(2), ...at);
    await settled();
    expect(read(target)).toEqual({
      is: 'thing',
      path: ['Page 2', 'Text box', 'Paragraph'],
      facts: [],
    });
    expect(settings(target)).toEqual(['font', 'size', 'lineSpacing', 'align']);
    expect(field(target, 'size').value).toBe('10.5 pt');
    expect(core.asked).toEqual([
      { element: 'a', steps: [{ block: 2 }], at: 0, to: LAST, kind: 'text', style: 'text' },
    ]);
    const marked = () => target.querySelector<HTMLElement>('[data-taken]')!.style;
    expect([marked().left, marked().top, marked().width]).toEqual(['46px', '46px', '308px']);
  });

  it('is what the way in is clicked at, out to the document, and Escape lets it go', async () => {
    const { target, page, scroller, settled } = await setUp();
    click(page(1), 60, 70);
    await settled();
    click(page(1), 60, 70);
    await settled();
    step(target, 'box').click();
    await settled();
    expect(read(target)).toMatchObject({ is: 'box', facts: ['Size 105.8 × 176.4 mm'] });
    step(target, 'page').click();
    await settled();
    expect(read(target)).toMatchObject({ is: 'page', facts: ['Page size 141.1 × 211.7 mm'] });
    // Where nothing can be said of it, nothing says where that would hold.
    expect(target.querySelector('[data-holds]')).toBeNull();
    expect(read(target)!.path).toEqual(['Wrath', 'Page 1']);
    step(target, 'document').click();
    await settled();
    expect(read(target)).toMatchObject({ is: 'document', path: ['Wrath'], facts: ['Pages 20'] });
    scroller.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    flushSync();
    expect(target.querySelector('[data-taken]')).toBeNull();
  });

  it('an element is called by its own name, with the pages it has', async () => {
    const { target, project, page, write, settled } = await setUp();
    core.on = project.addChild(PROJECT, { title: 'The tides', body: '' })!;
    write('other');
    await settled(3000);
    click(page(1), 5, 300);
    await settled();
    expect(read(target)!.path).toEqual(['Wrath', 'The tides', 'Page 1']);
    step(target, 'element').click();
    await settled();
    expect(read(target)).toMatchObject({ is: 'element', facts: ['Pages 1–20'] });
  });

  it('an element without a name is called by the division that it is', async () => {
    const { target, project, page, write, settled } = await setUp();
    core.on = project.addChild(PROJECT, { title: '', body: 'It rains.' })!;
    write('other');
    await settled(3000);
    click(page(1), 5, 300);
    await settled();
    expect(read(target)!.path).toEqual(['Wrath', 'Untitled', 'Page 1']);
    core.called = { [core.on]: 'Scene 2' };
    write('and another');
    await settled(3000);
    expect(read(target)!.path).toEqual(['Wrath', 'Scene 2', 'Page 1']);
  });

  it('where no page faces another the margins are those at the left and the right', async () => {
    core.designed = core.single = true;
    const { target, page, settled } = await setUp();
    click(page(1), 395, 300);
    await settled();
    const names = ['inner', 'outer'].map((id) => row(target, id).querySelector('.name')!);
    expect(names.map((one) => one.textContent!.trim())).toEqual(['Left margin', 'Right margin']);
  });

  it('what a click would take is marked under the pointer, and not what is taken', async () => {
    const { target, page, settled } = await setUp();
    over(page(1), 60, 70);
    await settled();
    const next = () => target.querySelector<HTMLElement>('[data-next]');
    expect(next()!.style.height).toBe('500px');
    click(page(1), 60, 70);
    await settled();
    expect(next()).toBeNull();
    over(page(1), 61, 70);
    await settled();
    // In a text the cursor goes, which the pointer says.
    expect([next(), page(1).classList.contains('text')]).toEqual([null, true]);
    over(page(1), 5, 300);
    await settled();
    expect(next()!.style.height).toBe('600px');
    page(1).dispatchEvent(new MouseEvent('pointerleave'));
    flushSync();
    expect([next(), page(1).classList.contains('text')]).toEqual([null, false]);
  });

  it('is shown in the text by an action, and nothing is left taken', async () => {
    const all = await setUp();
    await into(all, 60, 70, 2, 2);
    press(all.target.querySelector<HTMLElement>('[data-action="goToText"]'));
    await all.settled();
    expect(going.shown).toEqual([[{ element: 'a', steps: [{ block: 2 }], at: 0 }, 0]]);
    expect(read(all.target)!.is).toBe('document');
  });

  it('a click beside the pages lets go, and one in the panel does not', async () => {
    const { target, page, scroller, settled } = await setUp();
    click(page(1), 60, 70);
    await settled();
    panel(target)!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    flushSync();
    expect(read(target)!.is).toBe('box');
    scroller.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    flushSync();
    expect(read(target)!.is).toBe('document');
  });

  it('stays while the pages are made anew, and is let go of where its own text was changed', async () => {
    const all = await setUp();
    const { target, project, write, settled } = all;
    core.element = project.addChild(PROJECT, { title: 'Two', body: 'of Achilles' })!;
    await settled(3000);
    await into(all, 60, 70, 2, 2);
    expect(read(target)!.is).toBe('thing');
    core.stamps = core.stamps.map((s) => s + 100);
    write('otherwise');
    await settled(3000);
    expect(read(target)).toMatchObject({ is: 'thing', path: ['Page 2', 'Text box', 'Paragraph'] });

    project.transact(() => fillBody(project.fragment(core.element, 'body')!, 'no more'));
    core.stamps = core.stamps.map((s) => s + 100);
    await settled(3000);
    expect(read(target)!.is).toBe('document');
  });
});

describe('several boxes', () => {
  const box = (name: string, x: number, y: number): MapBox => ({
    ...{ name, carries: 'nothing', drawn: true, things: [] },
    ...{ x, y, width: 60, height: 40 },
  });
  const layers = (target: HTMLElement) =>
    [...panel(target)!.querySelectorAll<HTMLElement>('[data-layer][aria-current="true"]')].map(
      (one) => one.dataset.layer,
    );
  const marked = (target: HTMLElement) => target.querySelectorAll('[data-taken]').length;
  const shift = (page: HTMLElement, x: number, y: number) =>
    page.dispatchEvent(
      new MouseEvent('click', { clientX: x, clientY: y, bubbles: true, detail: 1, shiftKey: true }),
    );
  beforeEach(
    () => (core.more = [box('one', 60, 100), box('two', 200, 100), box('three', 60, 300)]),
  );

  it('are taken together with Shift, and let go of among them; one of them alone by a click', async () => {
    const { target, page, settled } = await setUp();
    click(page(1), 90, 120);
    // What lies on the page is listed once that has been in view for a moment.
    await settled(200);
    expect([read(target)!.is, layers(target)]).toEqual(['box', ['one']]);
    shift(page(1), 230, 120);
    await settled();
    expect(read(target)).toEqual({ is: 'several', path: ['2 selected'], facts: [] });
    expect([marked(target), layers(target)]).toEqual([2, ['two', 'one']]);
    // Of several no setting is shown, and what can be done with them is all there.
    expect(panel(target)!.querySelector('[data-setting], [data-holds]')).toBeNull();
    expect(actions(target).map(([id]) => id)).toEqual([...HAS.several]);
    // Where no box is, Shift changes nothing.
    shift(page(1), 10, 590);
    await settled();
    expect(marked(target)).toBe(2);
    shift(page(1), 90, 120);
    await settled();
    expect([read(target)!.is, layers(target)]).toEqual(['box', ['two']]);
    shift(page(1), 90, 320);
    await settled();
    click(page(1), 90, 320);
    await settled();
    expect([read(target)!.is, layers(target)]).toEqual(['box', ['three']]);
  });

  it('are taken by drawing round them, over the pages in view, and let go of by Escape', async () => {
    const { target, page, settled } = await setUp();
    const pull = (type: string, x: number, y: number, of: EventTarget = window) => {
      of.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, button: 0 }));
      flushSync();
    };
    // The maps of the pages are had once the pointer is over one.
    over(page(1), 10, 90);
    await settled(200);
    pull('pointerdown', 10, 90, page(1));
    pull('pointermove', 12, 90);
    expect(target.querySelector('[data-round]')).toBeNull();
    pull('pointermove', 300, 150);
    expect(target.querySelector<HTMLElement>('[data-round]')!.style.width).toBe('290px');
    expect(target.querySelectorAll('[data-next]')).toHaveLength(2);
    pull('pointermove', 100, 350);
    expect(marked(target)).toBe(0);
    pull('pointerup', 100, 350);
    // The click that ends it is none.
    pull('click', 100, 350, page(1));
    await settled();
    expect([target.querySelector('[data-round]'), layers(target)]).toEqual([
      null,
      ['three', 'one'],
    ]);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    await settled();
    expect([read(target)!.is, marked(target)]).toEqual(['document', 0]);

    pull('pointerdown', 10, 90, page(1));
    pull('pointermove', 300, 150);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    pull('pointerup', 300, 150);
    await settled();
    expect([target.querySelector('[data-round]'), marked(target)]).toEqual([null, 0]);
  });

  it('stay taken while the pages are made anew, as many of them as are there', async () => {
    const { target, page, write, settled } = await setUp();
    click(page(1), 90, 120);
    await settled();
    for (const [x, y] of [
      [230, 120],
      [90, 320],
    ]) {
      shift(page(1), x, y);
      await settled();
    }
    const anew = async (boxes: MapBox[]) => {
      core.more = boxes;
      core.stamps = core.stamps.map((s) => s + 100);
      write(`and ${boxes.length}`);
      await settled(3000);
    };
    await anew([box('two', 200, 180), box('three', 60, 300)]);
    expect([read(target)!.path, marked(target)]).toEqual([['2 selected'], 2]);
    await anew([box('three', 60, 300)]);
    expect([read(target)!.is, layers(target)]).toEqual(['box', ['three']]);
  });
});

describe('a table on a page', () => {
  it('is taken by its cells, and the way in leads out to it', async () => {
    core.things = tableAt(50);
    const all = await setUp();
    const { target, settled } = all;
    await into(all, 60, 80, 4);
    expect(read(target)!.path).toEqual(['Page 1', 'Text box', 'Table', 'Cell', 'Paragraph']);
    step(target, 'cell').click();
    await settled();
    expect(read(target)).toMatchObject({
      is: 'cell',
      path: ['Page 1', 'Text box', 'Table', 'Cell'],
    });
    // The table stands in dots about it.
    expect(target.querySelector<HTMLElement>('.within')?.style.width).toBe('308px');
    step(target, 'table').click();
    await settled();
    expect(read(target)).toMatchObject({ is: 'table', path: ['Page 1', 'Text box', 'Table'] });
    expect(core.asked.at(-1)).toEqual({
      element: 'a',
      steps: [{ block: 2 }],
      at: 0,
      kind: 'table',
      style: 'table',
    });
    // A cell that nothing is written in is taken by a click.
    await into(all, 200, 80, 1);
    expect(read(target)!.is).toBe('cell');
  });

  it('has the text of a cell opened from that, also where it is empty', async () => {
    core.things = tableAt(50);
    const all = await setUp();
    await into(all, 200, 85, 3);
    press(all.target.querySelector<HTMLElement>('[data-action="goToText"]'));
    await all.settled();
    const steps = [{ block: 2 }, { cell: [1, 1] }, { block: 0 }];
    expect(going.shown).toEqual([[{ element: 'a', steps, at: 0 }, 0]]);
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

  it('is gone to at once by Ctrl and a click, which is a click as any where nothing leads', async () => {
    const { target, view, page, settled } = await setUp();
    click(page(1), 60, 70, 1, true);
    await settled();
    expect([read(target)!.is, view.pageNow()]).toEqual(['box', 1]);
    core.leads = { spot, at };
    click(page(1), 60, 70, 1, true);
    await settled();
    expect([read(target)!.is, view.pageNow()]).toEqual(['document', 12]);
    expect(core.asked.at(-1)).toMatchObject({ at: 6, letter: true });
  });

  it('of what the program made has a button in the panel, and is opened in the text where it leads, or else at its element', async () => {
    core.things = [entry()];
    const all = await setUp();
    const { target, view, settled } = all;
    const open = async () => {
      await into(all, 60, 56);
      press(target.querySelector<HTMLElement>('[data-action="goToText"]'));
      await settled();
    };
    await into(all, 60, 56);
    expect(read(target)!.path).toEqual(['Page 1', 'Text box', 'Entry in the contents']);
    expect(target.querySelector<HTMLElement>('[data-holds]')!.dataset.holds).toBe('everywhere');
    expect(button(target)).toBeNull();
    press(target.querySelector<HTMLElement>('[data-action="goToText"]'));
    await settled();
    const made = { element: 'a', steps: [{ block: 0 }, { made: 2 }], at: 0 };
    core.leads = { spot, at };
    await open();
    // What was made is opened at the name of its element (`inWriting`).
    expect(going.shown).toEqual([
      [made, 0],
      [spot, 4],
    ]);
    // Taken whole it leads as its words do; gone to, that is lit, and nothing is left taken.
    await into(all, 60, 56);
    expect(button(target)!.textContent!.trim()).toBe('Go to page 12');
    button(target)!.click();
    await settled();
    expect(view.pageNow()).toBe(12);
    expect(target.querySelector('[data-page="12"] [data-lit]')).not.toBeNull();
    expect(read(target)!.is).toBe('document');
    // It was told where that stands, and is not sought again.
    expect(core.sought).toEqual([]);
  });

  it('an address is shown as it is, and opened by the system; one that could run something is not', async () => {
    core.things = [entry()];
    core.leads = { address: 'https://example.org/sea' };
    const all = await setUp();
    const { target, page, settled } = all;
    await into(all, 60, 56);
    expect(button(target)!.textContent!.trim()).toBe('https://example.org/sea');
    button(target)!.click();
    await settled();
    expect(core.opened).toEqual(['https://example.org/sea']);
    expect(read(target)!.is).toBe('thing');
    core.leads = { address: 'javascript:alert(1)' };
    click(page(1), 60, 56, 1, true);
    await settled();
    expect(core.opened).toHaveLength(1);
  });

  it('a note that stands at the end is opened as one at the foot', async () => {
    const steps = [{ block: 0 }, { note: 9 }];
    core.things = [{ ...entry(), kind: 'note', style: 'endnote', place: { element: 'a', steps } }];
    const all = await setUp();
    const { target, settled } = all;
    await into(all, 60, 56);
    expect(read(target)!.path.at(-1)).toBe('Note');
    press(target.querySelector<HTMLElement>('[data-action="goToText"]'));
    await settled();
    expect(going.shown).toEqual([[{ element: 'a', steps, at: 0 }, 0]]);
  });
});

describe('the panel beside the pages', () => {
  const escape = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    flushSync();
  };
  const more = (target: HTMLElement, id: string) =>
    row(target, id).querySelector<HTMLElement>('[data-more]');
  const write = (at: HTMLInputElement, what: string) => {
    at.focus();
    at.value = what;
    at.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
  };
  const key_ = (at: HTMLElement, name: string) => {
    at.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    flushSync();
  };
  /** The paragraph of the first page is taken. */
  async function taken(begun?: (project: Parameters<typeof giveKinds>[0]) => void) {
    const all = await setUp();
    begun?.(all.project);
    await into(all, 60, 70);
    return all;
  }

  it('stands beside the pages where there is room, shown or not as the window keeps it, and nothing moves when something is taken', async () => {
    room.width = 1100;
    panes.pagesPanel = true;
    const { target, page, view, scroller, settled } = await setUp();
    expect(view.panelShown()).toBe(true);
    expect(target.querySelector('.divider')).not.toBeNull();
    const [was, top] = [page(1).getAttribute('style'), scroller.scrollTop];
    // As large as on paper, a point is a third more than a pixel.
    for (let i = 0; i < 2; i++) {
      click(page(1), 80, 93);
      await settled();
    }
    expect([page(1).getAttribute('style'), scroller.scrollTop]).toEqual([was, top]);
    press(target.querySelector<HTMLElement>('[data-panel-close]'));
    expect([panel(target), panes.pagesPanel]).toEqual([null, false]);
    // Opened again it is of what is taken still.
    view.showPanel(true);
    await settled();
    expect(read(target)!.is).toBe('thing');
  });

  it('as it is opened again it is as it was: the groups that were open are', async () => {
    const { target, view, settled } = await setUp();
    const head = () => target.querySelector<HTMLElement>('[data-group-head]')!;
    const group = head().dataset.groupHead;
    press(head());
    press(target.querySelector<HTMLElement>('[data-layers-fold]'));
    press(target.querySelector<HTMLElement>('[data-panel-close]'));
    expect(panel(target)).toBeNull();
    view.showPanel(true);
    await settled();
    expect(target.querySelector(`[data-group="${group}"]`)).not.toBeNull();
    expect(target.querySelector('[data-layer]')).toBeNull();
  });

  it('a setting is asked for more and less at the place that is shown, and let go of', async () => {
    const { target, project, settled } = await taken();
    expect(row(target, 'size').dataset.said).toBeUndefined();
    press(more(target, 'size'));
    expect(field(target, 'size').value).toBe('11 pt');
    press(more(target, 'size'));
    await settled();
    await settled();
    expect(field(target, 'size').value).toBe('11.5 pt');
    expect(project.designSaid(PROJECT)).toEqual({ 'styles/text/size': { by: 1 } });
    expect(row(target, 'size').dataset.said).toBe('true');
    press(row(target, 'align').querySelector<HTMLElement>('[role="radio"]'));
    await settled();
    await settled();
    expect(project.designSaid(PROJECT)).toMatchObject({ 'styles/text/align': 'start' });
    press(row(target, 'size').querySelector<HTMLElement>('[data-let-go]'));
    await settled();
    expect(project.designSaid(PROJECT)).toEqual({ 'styles/text/align': 'start' });
  });

  it('of a paragraph of a kind has the key and the place in the menu of that, which are found by their names', async () => {
    const steps = [{ block: 0 }];
    core.things = [
      {
        kind: 'text',
        place: { element: core.element, steps },
        style: 'quote',
        ...{ x: 50, y: 50, width: 300, height: 30, lines: [lineOf(50, 50, 0, 2)] },
      },
    ];
    const { target, project, settled } = await taken((project) =>
      giveKinds(project, PROJECT, ['quote']),
    );
    expect(read(target)!.path.at(-1)).toBe('Quotation');
    write(panel(target)!.querySelector<HTMLInputElement>('[data-find]')!, 'shortcut');
    press(panel(target)!.querySelector<HTMLElement>('[data-found]'));
    await settled(50);
    const key = target.querySelector<HTMLSelectElement>('[data-kind-key] select')!;
    key.value = '4';
    key.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
    press(target.querySelector<HTMLElement>('[data-kind-said="menu"] input'));
    press(target.querySelector<HTMLElement>('[data-kind-said="printed"] input'));
    expect(project.designSaid(PROJECT)).toMatchObject({
      ...{ 'keys/4': 'quote', 'kinds/quote/menu': false, 'kinds/quote/printed': false },
    });
  });

  it('of the document has its choices, and every style that it has, each of which is gone to', async () => {
    const { target, settled, project } = await setUp();
    giveKinds(project);
    await settled();
    const head = (id: string) => target.querySelector<HTMLElement>(`[data-group-head="${id}"]`)!;
    press(head('choices'));
    expect(target.querySelector('[data-group="choices"]')!.textContent).toContain('New choice');
    press(head('styles'));
    // What an ordinary paragraph is, among the kinds of paragraphs that the document has.
    const ordinary = target.querySelector<HTMLSelectElement>('[data-row="ordinary"] select')!;
    const choices = [...ordinary.options].map((one) => one.textContent);
    expect([ordinary.value, choices]).toEqual(['text', expect.arrayContaining(['Text', 'Verse'])]);
    expect(choices).not.toContain('Foreign words');
    expect(choices).not.toContain('List');
    ordinary.value = 'line';
    ordinary.dispatchEvent(new Event('change', { bubbles: true }));
    expect(project.designSaid(PROJECT)).toMatchObject({ ordinary: 'line' });
    await settled();
    press(target.querySelector<HTMLElement>('[data-style-look="attribution"]'));
    await settled();
    expect(read(target)!.path.at(-1)).toBe('Attribution');
  });

  /** Chooses where what is said applies, by its name; gives what was chosen before. */
  const appliesTo = (target: HTMLElement, name: string) => {
    const holds = target.querySelector<HTMLElement>('[data-holds]')!;
    const before = holds.textContent!.trim();
    press(holds);
    const items = menuState.current!.items as { label: string; action(): void }[];
    items.find((item) => item.label === name)!.action();
    closeMenu();
    flushSync();
    return before;
  };

  it('what is typed is fixed, and what is no length is refused', async () => {
    core.designed = true;
    const { target, project, page, settled } = await setUp();
    click(page(1), 5, 300);
    await settled();
    expect(read(target)!.is).toBe('page');
    // It is of this page alone until more is chosen.
    expect(appliesTo(target, 'All pages')).toBe('This page');
    const at = () => field(target, 'inner');
    write(at(), 'wide');
    key_(at(), 'Enter');
    expect(project.designSaid(PROJECT)).toEqual({});
    write(at(), '2,54 cm');
    key_(at(), 'Enter');
    expect(project.designSaid(PROJECT)).toEqual({ 'pages/text/inner': 72 });
    await settled();
    await settled();
    expect(at().value).toBe('25.4 mm');
  });

  it('keeps what is being written in a field while the pages are made anew', async () => {
    const all = await setUp();
    const { target, write: writeText, project, settled } = all;
    core.element = project.addChild(PROJECT, { title: 'Two', body: 'of Achilles' })!;
    await settled(3000);
    await into(all, 60, 70);
    const at = field(target, 'size');
    write(at, '14');
    core.stamps = core.stamps.map((s) => s + 100);
    writeText('otherwise');
    await settled(3000);
    // The same field, with the same words in it.
    expect(field(target, 'size')).toBe(at);
    expect([at.value, document.activeElement]).toEqual(['14', at]);
    key_(at, 'Enter');
    expect(project.designSaid(PROJECT)).toEqual({ 'styles/text/size': 14 });
  });

  it('a menu says where what is said applies, and there another place is chosen', async () => {
    core.designed = true;
    const all = await setUp();
    const { target, project, settled } = all;
    core.element = project.addChild(PROJECT, { title: 'Two', body: 'of Achilles' })!;
    await settled(3000);
    await into(all, 60, 70);
    press(more(target, 'size'));
    const holds = () => target.querySelector<HTMLElement>('[data-holds]')!;
    expect(holds().textContent!.trim()).toBe('All text');
    press(holds());
    const items = menuState.current!.items as { label: string; checked: boolean; action(): void }[];
    expect(items.map(({ label, checked }) => [label, checked])).toEqual([
      ['Only here', false],
      ['In “Two”', false],
      ['All text', true],
    ]);
    items[1].action();
    closeMenu();
    flushSync();
    expect(holds().dataset.holds).toBe(core.element);
    // What was said of all stays, and what is said now is of that element.
    const size = { 'styles/text/size': { by: 0.5 } };
    expect([project.designSaid(PROJECT), project.withinSaid(core.element)]).toEqual([size, {}]);
    press(more(target, 'size'));
    expect(project.designSaid(PROJECT)).toEqual(size);
    expect(project.withinSaid(core.element)).toEqual(size);
  });

  it('what is taken is followed where it moves as it is adjusted there, and not where one scrolls', async () => {
    room.height = 120;
    const { target, scroller, scroll, settled } = await taken();
    await settled();
    core.moves = true;
    const larger = async () => {
      // Pages that came out otherwise have other stamps, by which their maps are known.
      core.stamps = core.stamps.map((stamp) => stamp + 100);
      press(more(target, 'size'));
      for (let i = 0; i < 4; i++) await settled();
    };
    // Half a point larger, it stands a hundred points further down, past what is in view.
    await larger();
    expect(scroller.scrollTop).toBeGreaterThan(50);
    scroll(900);
    const was = scroller.scrollTop;
    await larger();
    expect(scroller.scrollTop).toBe(was);
  });

  it('what is taken after something else was is followed too', async () => {
    room.height = 160;
    const all = await taken();
    const { target, scroller, scroll, settled } = all;
    scroll(500);
    await settled();
    scroll(0);
    press(step(target, 'page'));
    await settled();
    await into(all, 60, 70);
    await settled();
    core.moves = true;
    core.stamps = core.stamps.map((stamp) => stamp + 100);
    press(more(target, 'size'));
    for (let i = 0; i < 4; i++) await settled();
    expect(scroller.scrollTop).toBeGreaterThan(50);
  });

  it('Escape goes from a text to its box, then lets go of that, and closes the panel where it lies over the pages', async () => {
    const { target, settled } = await taken();
    escape();
    await settled();
    expect(read(target)).toMatchObject({ is: 'box', path: ['Page 1', 'Text box'] });
    escape();
    await settled();
    expect(read(target)).toMatchObject({ is: 'document', path: ['Wrath'] });
    expect(row(target, 'colours')).not.toBeNull();
    escape();
    await settled();
    expect(panel(target)).toBeNull();
  });

  describe('its search', () => {
    const found = (target: HTMLElement) =>
      [...panel(target)!.querySelectorAll<HTMLButtonElement>('[data-found]')].map((one) => [
        ...[...one.children].map((c) => c.textContent),
        !one.disabled,
      ]);
    const sought = (target: HTMLElement) =>
      panel(target)!.querySelector<HTMLInputElement>('[data-find]')!;

    it('finds a setting by what the trade calls it, and says of what it is; pressed, it is gone to', async () => {
      core.designed = true;
      const { target, settled } = await taken();
      write(sought(target), 'leading');
      expect(found(target)[0]).toEqual(['Line spacing', 'Paragraph', true]);
      write(sought(target), 'inner mar');
      expect(found(target)).toEqual([['Inner margin', 'Page 1', true]]);
      press(panel(target)!.querySelector<HTMLElement>('[data-found]'));
      await settled();
      await settled(50);
      expect([read(target)!.path.at(-1), sought(target).value]).toEqual(['Page 1', '']);
      expect(settings(target)).toContain('inner');
      expect(document.activeElement).toBe(field(target, 'inner'));
    });

    it('shows what is found from the first of it, however far down the panel stood', async () => {
      const { target } = await taken();
      const body = panel(target)!.querySelector<HTMLElement>('.body')!;
      body.scrollTop = 900;
      write(sought(target), 'leading');
      expect(found(target)).not.toEqual([]);
      expect(body.scrollTop).toBe(0);
    });

    it('finds an action by other words for it, and what is of nothing at hand is grey', async () => {
      const { target } = await taken();
      write(sought(target), 'trash');
      // Of the box that the paragraph stands in, which is gone to; Escape gives it up.
      expect(found(target)[0]).toEqual(['Delete', 'Text box', true]);
      write(sought(target), 'front');
      expect(found(target)[0].slice(0, 2)).toEqual(['Bring to front', 'Text box']);
      write(sought(target), 'column width');
      expect(found(target)).toContainEqual(['Column width', 'Cell', false]);
      write(sought(target), 'nothing at all');
      expect(panel(target)!.textContent).toContain('No matches');
      key_(sought(target), 'Escape');
      expect([sought(target).value, read(target)!.is]).toEqual(['', 'thing']);
    });

    it('leads from what a header is called to the box that it is made of, and what is called as written stands first', async () => {
      const { target } = await taken();
      for (const words of ['header', 'footer', 'running head', 'page number', 'folio']) {
        write(sought(target), words);
        expect([words, found(target).find(([, , can]) => can)?.[0]]).toEqual([
          words,
          'Add text box',
        ]);
      }
      write(sought(target), 'side by side');
      expect(found(target)).toContainEqual(['In step with', 'Text box', true]);
      // Also before what has more words, or longer ones, of which there are several over it in the panel.
      write(sought(target), 'width');
      const names = found(target).map(([name]) => name);
      expect(names[0]).toBe('Width');
      expect(names.length).toBeGreaterThan(3);
    });

    it('is gone through by the arrows, and Enter chooses; what is added is drawn', async () => {
      const { target, view } = await taken();
      write(sought(target), 'add');
      const names = found(target).map(([name]) => name);
      expect(names).toContain('Add line');
      for (let i = 0; i < names.indexOf('Add line'); i++) key_(sought(target), 'ArrowDown');
      expect(panel(target)!.querySelector('[aria-selected="true"]')!.textContent).toContain(
        'Add line',
      );
      key_(sought(target), 'Enter');
      expect([sought(target).value, view.adding()]).toEqual(['', 'line']);
    });
  });

  describe('Layers', () => {
    const layers = (target: HTMLElement) =>
      [...panel(target)!.querySelectorAll<HTMLElement>('[data-layer]')].map((one) => [
        ...[...one.querySelectorAll('span')].map((c) => c.textContent),
        one.getAttribute('aria-current') === 'true',
      ]);

    it('lists all that lies on the page in view, and takes what is pressed', async () => {
      const { target, project, page, settled } = await setUp();
      core.element = project.addChild(PROJECT, { title: 'Two', body: 'of Achilles' })!;
      core.things = [
        {
          kind: 'text',
          place: { element: core.element, steps: [{ block: 0 }] },
          style: 'text',
          x: 50,
          y: 50,
          width: 300,
          height: 14,
          lines: [lineOf(50, 50, 0, 2)],
        },
      ];
      core.stamps = core.stamps.map((s) => s + 100);
      await settled(3000);
      expect(layers(target)).toEqual([['Text box', 'of Achilles', false]]);
      press(panel(target)!.querySelector<HTMLElement>('[data-layer]'));
      await settled();
      expect(read(target)!.is).toBe('box');
      expect(layers(target)[0][2]).toBe(true);
      // It is marked too where what is taken stands in it.
      click(page(1), 60, 56);
      await settled();
      expect([read(target)!.is, layers(target)[0][2]]).toEqual(['thing', true]);
    });
  });

  it('a line of Layers is dragged behind another, which is said of its box on that page', async () => {
    core.designed = true;
    const at = { carries: 'nothing' as const, things: [], x: 60, width: 60, height: 40 };
    core.more = [
      { ...at, name: 'one', path: 'pages/text/boxes/one', y: 100, order: 1 },
      { ...at, name: 'two', path: 'pages/text/boxes/two', y: 200, order: 2 },
    ];
    const { target, project, settled } = await setUp();
    core.element = project.addChild(PROJECT, { title: 'Two', body: 'of Achilles\n\nand on' })!;
    core.stamps = core.stamps.map((s) => s + 100);
    await settled(3000);
    const lines = () => [...panel(target)!.querySelectorAll<HTMLElement>('[data-layer]')];
    expect(lines().map((one) => one.dataset.layer)).toEqual(['two', 'one', 'text']);
    lines().forEach((one, i) => {
      one.getBoundingClientRect = () => new DOMRect(0, 500 + i * 30, 200, 30);
    });
    const pull = (type: string, y: number, of: EventTarget = window) => {
      of.dispatchEvent(new MouseEvent(type, { clientX: 20, clientY: y, bubbles: true, button: 0 }));
      flushSync();
    };
    document.elementFromPoint = () => lines()[0];
    pull('pointerdown', 515, lines()[0]);
    pull('pointermove', 552);
    expect(lines().map((one) => [...one.classList].filter((c) => /over|under/.test(c)))).toEqual([
      [],
      ['under'],
      [],
    ]);
    pull('pointerup', 552);
    await settled();
    expect(lines()[1].classList.contains('under')).toBe(false);
    const said = project.adjustmentsOf(core.element).map((one) => [one.box, one.said]);
    expect(Object.fromEntries(said)).toEqual({ two: { order: 1 }, one: { order: 2 } });
    expect(read(target)!.is).toBe('box');
  });

  describe('what can be done', () => {
    it('is all that a thing has, and what cannot be done now is grey', async () => {
      const { target } = await taken();
      expect(actions(target)).toEqual([
        ['paste', false],
        ['field', false],
        ['insertNumber', false],
        ['placeNumbers', false],
        ['annotation', false],
        ['tie', false],
        ['untie', false],
        ['pageEnds', false],
        ['goToText', true],
      ]);
    });

    it('is the same in the menu of a right click, which takes what is under the pointer, and lists all that lies there', async () => {
      const { target, page, settled } = await setUp();
      page(1).dispatchEvent(
        new MouseEvent('contextmenu', {
          clientX: 60,
          clientY: 70,
          bubbles: true,
          cancelable: true,
        }),
      );
      await settled();
      await settled();
      expect(read(target)!.is).toBe('box');
      const items = menuState.current!.items as { label?: string; disabled?: boolean }[];
      const names = [...panel(target)!.querySelectorAll('[data-action]')].map((one) =>
        one.textContent!.trim(),
      );
      expect(items.map((item) => item.label)).toEqual([
        ...names,
        undefined,
        'Select',
        'Text box',
        'Page 1',
      ]);
      (items.at(-1) as { action(): void }).action();
      closeMenu();
      await settled();
      expect(read(target)!.is).toBe('page');
    });

    it('is done by the keys where they are those of the pages', async () => {
      core.designed = true;
      const { target, project, page, settled } = await setUp();
      click(page(1), 60, 70);
      await settled();
      // The box is not one that can be taken away: the key is left to others.
      expect([actions(target).find(([id]) => id === 'delete'), key('Delete')]).toEqual([
        ['delete', false],
        false,
      ]);
      expect(project.designSaid(PROJECT)).toEqual({});
    });
  });

  describe('dragging', () => {
    const pull = (target: HTMLElement, side: string, type: string, x: number) => {
      const edge = target.querySelector<HTMLElement>(`[data-edge="${side}"]`)!;
      edge.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: 300, bubbles: true }));
      flushSync();
    };
    HTMLElement.prototype.setPointerCapture = () => {};

    it('a margin is dragged by its edge, with a line and the panel that follow, and is fixed there', async () => {
      core.designed = true;
      const { target, project, page, settled } = await setUp();
      click(page(1), 5, 300);
      await settled();
      appliesTo(target, 'All pages');
      pull(target, 'right', 'pointerdown', 50);
      pull(target, 'right', 'pointermove', 52);
      expect(target.querySelector('[data-dragged]')).toBeNull();
      pull(target, 'right', 'pointermove', 107);
      expect(field(target, 'inner').value).toBe('37.5 mm');
      const line = target.querySelector<HTMLElement>('[data-dragged]')!;
      expect(parseFloat(line.style.left)).toBeCloseTo((37.5 * 72) / 25.4 - 1, 1);
      expect(project.designSaid(PROJECT)).toEqual({});
      pull(target, 'right', 'pointerup', 107);
      pull(target, 'right', 'click', 107);
      await settled();
      await settled();
      expect(project.designSaid(PROJECT)).toEqual({ 'pages/text/inner': 106.2992 });
      // Nothing else is taken by it.
      expect(read(target)!.is).toBe('page');
      expect(field(target, 'inner').value).toBe('37.5 mm');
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
      expect([read(target)!.is, field(target, 'inner').value]).toEqual(['page', '17.6 mm']);
      // At the box that begins there.
      for (const type of ['pointerdown', 'pointerup', 'click'])
        target
          .querySelector('[data-edge]')!
          .dispatchEvent(new MouseEvent(type, { clientX: 51, clientY: 60, bubbles: true }));
      await settled();
      expect(read(target)!.is).toBe('box');
    });
  });
});

describe('what was adjusted by hand on a page', () => {
  it('has a line more of a paragraph whose words have changed since among what is not in use, by which it is let go', async () => {
    const { target, project, page, settled } = await setUp();
    const [first] = project.tree(PROJECT).children.get(PROJECT)!;
    core.element = first;
    const at = { steps: [{ block: 0 }], at: 0 };
    core.things = [
      {
        ...{ kind: 'text', place: { element: first, steps: at.steps }, style: 'text' },
        ...{ x: 50, y: 50, width: 300, height: 30, lines: [lineOf(50, 50, 0, 13)] },
      },
    ];
    const asked = { words: 'Sing, muse', width: 0, font: 'Libertinus Serif', size: 10.5 };
    const id = project.adjust(first, { on: 'paragraph', from: at, said: { moreLines: 1 }, asked })!;
    core.asleep = [id];
    await settled(3000);
    click(page(1), 5, 5);
    await settled();
    const one = target.querySelector<HTMLElement>(`[data-adjusted="${id}"]`)!;
    expect(one.className).toContain('sleeping');
    const words = one.textContent!.replace(/\s+/g, ' ');
    expect(words).toContain('Paragraph: “Sing, muse”');
    expect(words).toContain('Lines more or fewer');
    expect(words).toContain('The words have changed since.');
    one.querySelector<HTMLElement>('[data-told-let-go]')!.click();
    await settled();
    expect(project.adjustmentsOf(first)).toEqual([]);
  });
});

describe('the row of pages', () => {
  const own: PageLaid = { design: 'page-a', own: true, once: true, canFollow: true };
  const text: PageLaid = { design: 'text', repeats: 'one', runs: true };
  afterEach(() => void ((core.laid = []), (core.layings = [])));
  const tab = (target: HTMLElement, n: number) =>
    target.querySelector<HTMLElement>(`[data-page-tab="${n}"]`)!;
  const at = (type: string, clientX: number, clientY: number) =>
    new PointerEvent(type, { clientX, clientY, bubbles: true });
  const take = (target: HTMLElement, n: number) => {
    const it = tab(target, n);
    it.dispatchEvent(at('pointerdown', 0, 0));
    window.dispatchEvent(at('pointerup', 0, 0));
    it.click();
  };

  it('is seen under the pages, by which one is taken, and dragged to another place', async () => {
    core.laid = [own, text, { ...text, added: true }, { ...text, added: true }];
    const { target, settled } = await setUp();
    const seen = (n: number) =>
      ['.added', '[data-grip]', '[data-repeats]'].map((css) => !!tab(target, n).querySelector(css));
    expect([seen(1), seen(2), seen(3)]).toEqual([
      [false, true, false],
      [false, true, true],
      [true, false, false],
    ]);
    take(target, 1);
    await settled();
    expect(read(target)).toMatchObject({ is: 'page', path: ['Wrath', 'Page 1'] });
    expect(tab(target, 1).getAttribute('aria-pressed')).toBe('true');

    // Past the page that repeats and those that came of it: the line is under the last page.
    tab(target, 1).dispatchEvent(at('pointerdown', 100, 100));
    window.dispatchEvent(at('pointermove', 100, 9000));
    flushSync();
    expect(target.querySelector<HTMLElement>('[data-page-line]')!.dataset.pageLine).toBe('5');
    window.dispatchEvent(at('pointerup', 100, 9000));
    await settled();
    expect(core.layings).toEqual([[1, { do: 'move', count: 1, to: 5 }]]);
    // One that the program added is not dragged.
    tab(target, 3).dispatchEvent(at('pointerdown', 100, 100));
    window.dispatchEvent(at('pointermove', 100, 9000));
    flushSync();
    expect(target.querySelector('[data-page-line]')).toBeNull();
  });

  it('is chosen in the panel: whether pages are added for a box, and whether a page follows the text', async () => {
    core.laid = [own, text, { ...text, added: true }];
    const all = await setUp();
    const { target, settled } = all;
    await into(all, 60, 70, 1);
    const chooser = (css: string) =>
      panel(target)!.querySelector<HTMLSelectElement>(`${css} select`)!;
    const choose = async (css: string, value: string) => {
      const select = chooser(css);
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      await settled();
    };
    // Its page has none added yet, though another may.
    expect(chooser('[data-add-pages]').value).toBe('not');
    const options = [...chooser('[data-add-pages]').options];
    expect(options.map((one) => [one.value, one.disabled])).toEqual([
      ['not', false],
      ['one', false],
      ['two', true],
    ]);
    await choose('[data-add-pages]', 'one');
    take(target, 1);
    await settled();
    // It is said at the box, and not at the page.
    expect(panel(target)!.querySelector('[data-add-pages]')).toBeNull();
    await choose('[data-page-follows]', 'text');
    expect(core.layings).toMatchObject([
      [1, { do: 'repeat', name: 'text', repeats: 'one' }],
      [1, { do: 'follow' }],
    ]);
    take(target, 2);
    await settled();
    expect(chooser('[data-page-follows]').disabled).toBe(true);
  });

  it('has the same rows in the panel for a page that cannot be laid by hand, all of them grey', async () => {
    // The first can be, and the second cannot.
    Object.assign(core, { laid: [text], designed: true });
    const { target, project, settled, write } = await setUp();
    core.on = project.tree(PROJECT).children.get(PROJECT)![0];
    write('Sing, goddess, the wrath');
    await settled(3000);
    const rows = async (n: number) => {
      take(target, n);
      await settled();
      const at = panel(target)!;
      const page = at.querySelector<HTMLSelectElement>('[data-page-follows] select');
      const own = at.querySelector<HTMLInputElement>('[data-own-pages] input');
      const design = at.querySelector<HTMLButtonElement>('[data-page-design] button');
      const names = at.querySelectorAll(
        '[data-page-follows], [data-own-pages], [data-page-design]',
      );
      return {
        names: [...names].map((one) => one.querySelector('.name')?.textContent),
        is: [page?.value, own?.checked, design?.querySelector('.now')?.textContent],
        can: [own?.disabled, design?.disabled].map((disabled) => disabled === false),
        page: page?.disabled,
        actions: actions(target).map(([id]) => id),
      };
    };
    const first = await rows(1);
    expect(first).toMatchObject({
      names: ['Page', 'Pages of its own', 'Design'],
      is: ['page', false, 'Text'],
      can: [true, true],
    });
    expect(first.actions).toEqual(HAS.page);
    // It says what it is as the other does, with no word of why it can be no other.
    expect(await rows(2)).toEqual({ ...first, can: [false, false], page: true });
    const design = panel(target)!.querySelector<HTMLElement>('[data-page-design] button')!;
    design.click();
    await settled();
    expect(document.querySelector('[data-designs]')).toBeNull();
  });

  it('has the menu of a page at each where all are shown, grey in that which cannot be laid by hand', async () => {
    core.laid = [own];
    const { target, view, settled } = await setUp();
    view.showAll(true);
    await settled();
    const items = (n: number) => {
      target.querySelector<HTMLElement>(`[data-all-menu="${n}"]`)!.click();
      flushSync();
      const all = menuState.current!.items as { label?: string; disabled?: boolean }[];
      closeMenu();
      return all.filter(({ label }) => label).map(({ label, disabled }) => [label, !disabled]);
    };
    const [first, second] = [items(1), items(2)];
    expect(second.map(([label]) => label)).toEqual(first.map(([label]) => label));
    const lays = ['Add page before', 'Duplicate', 'Design…'];
    const of = (all: typeof first) => all.filter(([label]) => lays.includes(label as string));
    expect(of(first).map(([, can]) => can)).toEqual([true, true, true]);
    expect(of(second).map(([, can]) => can)).toEqual([false, false, false]);
  });
});
