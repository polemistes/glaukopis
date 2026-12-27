import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { ProjectInfo } from '$lib/api/projects';

// The surface is mounted and pressed, so with the browser's Svelte: the
// tests otherwise run with the server's, in which nothing is followed.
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
  projects: {
    list: [] as ProjectInfo[],
    folders: [],
    loaded: true,
    load: vi.fn(),
    closed: vi.fn(async () => {}),
    lastOpened: null as string | null,
  },
  router: { go: vi.fn(), route: { view: 'home' } },
  openProject: vi.fn(),
  documentOf: vi.fn(async () => 'made'),
}));

vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));
vi.mock('$lib/state/router.svelte', () => ({ router: api.router }));
vi.mock('$lib/projects/changes/document-of', () => ({ documentOf: api.documentOf }));

/** Told where something is made larger or smaller, which jsdom does not see. */
const resized = new Set<ResizeObserverCallback>();
globalThis.ResizeObserver = class {
  constructor(private told: ResizeObserverCallback) {}
  observe() {
    resized.add(this.told);
  }
  unobserve() {}
  disconnect() {
    resized.delete(this.told);
  }
};

const { flushSync, mount, tick, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { closedHere, openHere } = await import('$lib/projects/elsewhere');
const { picker } = await import('$lib/project/picker.svelte');
const { dropTarget, outsideDrop } = await import('$lib/ui/drag.svelte');
const { menuState } = await import('$lib/ui/menu.svelte');
const layout = await import('./model/layout');
const { HEAD } = await import('./model/inside');
const { draggedSurfaceThings } = await import('./dragged');
const { default: SurfacePage } = await import('./SurfacePage.svelte');

type ProjectType = InstanceType<typeof Project>;
const { CARD_WIDTH, CARD_HEIGHT } = layout;

// The viewport is a thousand pixels by eight hundred: jsdom lays nothing out.
let wide = 1000;
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => wide,
  });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
    configurable: true,
    get: () => 800,
  });
});

let done: (() => void) | null = null;
afterEach(() => {
  done?.();
  done = null;
  wide = 1000;
  menuState.current = null;
  picker.current = null;
  closedHere('book');
  api.documentOf.mockClear();
});

/** A surface as a document, shown; `fill` puts things on it and gives their ids by name. */
function setUp(fill: (p: ProjectType) => void) {
  const p = new Project(null);
  p.begin('A surface');
  fill(p);
  p.undoManager.clear();
  const target = document.body.appendChild(document.createElement('div'));
  const page = mount(SurfacePage, { target, props: { project: p } });
  flushSync();
  done = () => {
    unmount(page);
    target.remove();
  };
  const viewport = target.querySelector<HTMLElement>('[data-surface-cards]')!;
  viewport.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 1000, bottom: 800, width: 1000, height: 800 }) as DOMRect;
  const card = (id: string) => target.querySelector<HTMLElement>(`[data-card="${id}"]`);
  /** Where the world stands in the window, and how large. */
  const view = () => {
    const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\) scale\((-?[\d.]+)\)/.exec(
      target.querySelector<HTMLElement>('.world')!.style.transform,
    )!;
    return { x: Number(m[1]), y: Number(m[2]), k: Number(m[3]) };
  };
  /** The point of the window over a point of the surface. */
  const at = (x: number, y: number): [number, number] => {
    const v = view();
    return [v.x + x * v.k, v.y + y * v.k];
  };
  const placeOf = (el: HTMLElement) => {
    const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(el.style.transform)!;
    return { x: Number(m[1]), y: Number(m[2]) };
  };
  /** A point of the window over a card: so far from its top left corner, in pixels of the surface. */
  const over = (id: string, dx = 30, dy = 10): [number, number] => {
    const el = card(id)!;
    const own = placeOf(el);
    if (!el.hasAttribute('data-inside')) return at(own.x + dx, own.y + dy);
    const ground = placeOf(el.closest<HTMLElement>('[data-ground]')!);
    return at(ground.x + own.x + dx, ground.y + HEAD + own.y + dy);
  };
  const under = (id: string) => p.tree().children.get(id) ?? [];
  return {
    p,
    target,
    viewport,
    card,
    at,
    over,
    under,
    names: (id: string) => under(id).map((x) => p.node(x)!.title),
    chosen: () =>
      [...target.querySelectorAll<HTMLElement>('[data-card][aria-selected="true"]')].map(
        (el) => el.dataset.card!,
      ),
    arrow: (id: string) => card(id)!.querySelector<HTMLElement>('[data-card-arrow]')!,
    inside: (id: string) =>
      [...card(id)!.querySelectorAll<HTMLElement>('[data-inside]')].map((el) => el.dataset.card!),
  };
}

function pointer(el: EventTarget, type: string, x: number, y: number, more: MouseEventInit = {}) {
  el.dispatchEvent(
    new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      button: 0,
      ...more,
    }),
  );
  flushSync();
}

/** A press at one point of the window and a drag to another, let go there. */
function dragFrom(el: EventTarget, from: [number, number], to: [number, number]) {
  pointer(el, 'pointerdown', ...from);
  pointer(el, 'pointermove', (from[0] + to[0]) / 2, (from[1] + to[1]) / 2);
  pointer(el, 'pointermove', ...to);
  pointer(el, 'pointerup', ...to);
}

function click(el: HTMLElement) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  flushSync();
}

function key(el: HTMLElement, k: string, more: KeyboardEventInit = {}) {
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...more }),
  );
  flushSync();
}

/** The entry of the open menu that says so. */
function entry(label: string) {
  const item = menuState.current?.items.find((i) => 'label' in i && i.label === label);
  return item && 'action' in item ? item : null;
}

/** Three things on the ground: a card, one that holds two, and one far off. */
function three(ids: Record<string, string>) {
  return (p: ProjectType) => {
    ids.a = p.addChild(PROJECT, { title: 'Owls', body: 'Of owls and their ways.' })!;
    ids.b = p.addChild(PROJECT, { title: 'A chapter', body: 'The chapter begins.' })!;
    ids.b1 = p.addChild(ids.b, { title: 'First', body: 'The first section.' })!;
    ids.b2 = p.addChild(ids.b, { title: 'Second' })!;
    ids.b21 = p.addChild(ids.b2, { title: 'Deep' })!;
    ids.c = p.addChild(PROJECT, { title: 'Bare' })!;
    p.placeOnSurface(PROJECT, {
      [ids.a]: { x: 0, y: 0 },
      [ids.b]: { x: 300, y: 0 },
      [ids.c]: { x: 0, y: 300 },
    });
  };
}

describe('a surface of cards', () => {
  it('draws each thing under the top as a card where it lies, collapsed, with how many it holds', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    for (const id of [ids.a, ids.b, ids.c]) expect(s.card(id)).not.toBeNull();
    expect(s.card(ids.a)!.style.transform).toBe('translate(0px, 0px)');
    expect(s.card(ids.a)!.style.width).toBe(`${CARD_WIDTH}px`);
    expect(s.card(ids.a)!.style.height).toBe(`${CARD_HEIGHT}px`);
    expect(s.card(ids.a)!.textContent).toContain('Of owls');
    // What stands under a thing is inside it, and not drawn while it is collapsed.
    expect(s.card(ids.b1)).toBeNull();
    expect(s.card(ids.b)!.querySelector('[data-card-count]')!.textContent).toBe('3');
    // An arrow only where there is more to show.
    expect(s.card(ids.a)!.querySelector('[data-card-arrow]')).not.toBeNull();
    expect(s.card(ids.c)!.querySelector('[data-card-arrow]')).toBeNull();
    expect(s.target.querySelector('[data-surface-empty]')).toBeNull();
  });

  it('says of one without a name that it has none, as the diagram does', () => {
    let bare = '';
    const s = setUp((p) => (bare = p.addChild(PROJECT, { body: 'Words alone.' })!));
    const name = s.card(bare)!.querySelector<HTMLElement>('[data-card-name]')!;
    expect([name.textContent, name.classList.contains('unnamed')]).toEqual(['Untitled', true]);
    s.p.setTitle(bare, 'Named');
    flushSync();
    expect([name.textContent, name.classList.contains('unnamed')]).toEqual(['Named', false]);
  });

  it('shows all of it where nothing is left in view as its side is made narrower', async () => {
    let one = '';
    const s = setUp((p) => {
      one = p.addChild(PROJECT, { title: 'One' })!;
      p.placeOnSurface(PROJECT, { [one]: { x: 0, y: 0 } });
    });
    /** Whether the card is within the view, as wide as that is now. */
    const isSeen = () => {
      const [left] = s.at(0, 0);
      const [right] = s.at(CARD_WIDTH, 0);
      return right > 0 && left < wide;
    };
    const to = async (width: number) => {
      wide = width;
      for (const told of [...resized]) told([], null as never);
      await new Promise((then) => requestAnimationFrame(then));
      flushSync();
    };
    // The writer has moved about: the card stands at the left edge of the view.
    const [x] = s.at(0, 0);
    dragFrom(s.viewport, [900, 700], [900 - x, 700]);
    expect([s.at(0, 0)[0], isSeen()]).toEqual([0, true]);
    await to(900);
    expect([s.at(0, 0)[0], isSeen()]).toEqual([-50, true]);
    await to(400);
    expect(isSeen()).toBe(true);
    expect(s.at(CARD_WIDTH / 2, 0)[0]).toBeCloseTo(200, 0);
  });

  it('says what to do where nothing lies on it', () => {
    const s = setUp(() => {});
    expect(s.target.querySelector('[data-surface-empty]')!.textContent).toContain('Drag');
  });

  it('expands a card by the arrow in its head: wider and higher, with the cards of what it holds inside, each collapsed', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    click(s.arrow(ids.b));
    expect(s.p.node(ids.b)!.expanded.on).toBe(true);
    const b = s.card(ids.b)!;
    expect(b.hasAttribute('data-expanded')).toBe(true);
    expect(parseFloat(b.style.width)).toBeGreaterThan(CARD_WIDTH);
    expect(s.inside(ids.b)).toEqual([ids.b1, ids.b2]);
    expect(b.querySelector('[data-card-body]')!.textContent).toContain('The chapter begins.');
    // One inside is expanded by itself, and shows those under it inside it.
    click(s.arrow(ids.b2));
    expect(s.inside(ids.b)).toEqual([ids.b1, ids.b2, ids.b21]);
    expect(s.p.node(ids.b1)!.expanded.on).toBe(false);
    // Collapsed again, it is the card it was.
    click(s.arrow(ids.b));
    expect(s.card(ids.b)!.style.width).toBe(`${CARD_WIDTH}px`);
    expect(s.card(ids.b1)).toBeNull();
    // Each was a step of undo.
    s.p.undo();
    expect(s.p.node(ids.b)!.expanded.on).toBe(true);
  });

  it('says which card is chosen to who hears it read aloud, and to the key for a menu', async () => {
    const s = setUp((p) => {
      p.addChild(PROJECT, { title: 'One' });
    });
    await tick();
    expect(s.viewport.getAttribute('aria-activedescendant')).toBeNull();
    key(s.viewport, 'a', { ctrlKey: true });
    await tick();
    await tick();
    const said = s.viewport.getAttribute('aria-activedescendant')!;
    expect(document.getElementById(said)!.dataset.card).toBe(s.chosen()[0]);
  });

  it('draws only what is in view inside a card that holds a thousand', () => {
    let big = '';
    const s = setUp((p) => {
      big = p.addChild(PROJECT, { title: 'A scan' })!;
      for (let i = 0; i < 1000; i++) p.addChild(big, { title: `Page ${i + 1}` });
      p.placeOnSurface(PROJECT, { [big]: { x: 0, y: 0 } });
      p.transact(() => p.yNodes.get(big)!.set('expanded', { on: true }));
    });
    const inside = s.inside(big);
    expect(inside.length).toBeGreaterThan(5);
    expect(inside.length).toBeLessThan(60);
    expect(s.card(big)!.querySelector('[data-card-count]')!.textContent).toBe('1000');
    // What scrolls is as high as all of them.
    const all = s.card(big)!.querySelector<HTMLElement>('[data-card-body] > div')!;
    expect(parseFloat(all.style.height)).toBeGreaterThan(1000 * HEAD);
  });

  it('stays where it is scrolled to as it is laid out anew, also before the page has told of the scrolling', () => {
    let big = '';
    const s = setUp((p) => {
      big = p.addChild(PROJECT, { title: 'A scan' })!;
      for (let i = 0; i < 1000; i++) p.addChild(big, { title: `Page ${i + 1}` });
      p.placeOnSurface(PROJECT, { [big]: { x: 0, y: 0 } });
      p.transact(() => p.yNodes.get(big)!.set('expanded', { on: true }));
    });
    const body = s.card(big)!.querySelector<HTMLElement>('[data-card-body]')!;
    const [first] = s.under(big);
    body.scrollTop = 4000;
    s.p.remove([first]);
    flushSync();
    // What it shows stays where it is, though there is one card less over it.
    expect(body.scrollTop).toBeGreaterThan(3900);
    expect(body.scrollTop).toBeLessThan(4000);
    // Where the page lets go of it, as when it is moved among the others, it is as far down again.
    const was = body.scrollTop;
    body.scrollTop = 0;
    s.p.remove([s.under(big)[900]]);
    flushSync();
    expect(body.scrollTop).toBe(was);
  });

  it('takes a card inside another out of it when it is dragged onto the ground', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    click(s.arrow(ids.b));
    dragFrom(s.card(ids.b1)!, s.over(ids.b1), s.at(700, 500));
    expect(s.names(ids.b)).toEqual(['Second']);
    // The card that was expanded lies over the others, and what was taken out of it over that.
    expect(s.names(PROJECT)).toEqual(['Owls', 'Bare', 'A chapter', 'First']);
    expect(s.p.node(PROJECT)!.surface[ids.b1]).toBeDefined();
    expect(s.card(ids.b1)!.hasAttribute('data-ground')).toBe(true);
    s.p.undo();
    expect(s.names(ids.b)).toEqual(['First', 'Second']);
  });

  it('puts a card between two others inside a card, where a line shows', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    click(s.arrow(ids.b));
    const to = s.over(ids.b2, 30, 3);
    pointer(s.card(ids.a)!, 'pointerdown', ...s.over(ids.a));
    pointer(s.card(ids.a)!, 'pointermove', to[0] - 40, to[1]);
    pointer(s.card(ids.a)!, 'pointermove', ...to);
    expect(s.target.querySelector('[data-drop-line]')).not.toBeNull();
    // What is dragged stays, faint, where it was, and its name follows the pointer.
    expect(s.target.querySelector(`[data-ghost="${ids.a}"]`)!.textContent).toContain('Owls');
    pointer(s.card(ids.a)!, 'pointerup', ...to);
    expect(s.names(ids.b)).toEqual(['First', 'Owls', 'Second']);
    expect(s.p.node(PROJECT)!.surface[ids.a]).toBeUndefined();
    expect(s.target.querySelector('[data-drop-line]')).toBeNull();
  });

  it('puts what is dropped on a collapsed card that holds elements into it, last', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    dragFrom(s.card(ids.a)!, s.over(ids.a), s.over(ids.b, 60, 80));
    expect(s.names(ids.b)).toEqual(['First', 'Second', 'Owls']);
  });

  it('makes a new element of a card and what is dropped on it, whose name is written at once', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    dragFrom(s.card(ids.a)!, s.over(ids.a), s.over(ids.c, 60, 80));
    const [, made] = s.under(PROJECT);
    expect(s.names(made)).toEqual(['Bare', 'Owls']);
    expect(s.p.node(PROJECT)!.surface[made]).toEqual({ x: 0, y: 300 });
    const field = s.card(made)!.querySelector<HTMLInputElement>('[data-card-name-field]')!;
    expect(field).not.toBeNull();
    field.value = 'On birds';
    key(field, 'Enter');
    expect(s.p.node(made)!.title).toBe('On birds');
    expect(s.card(made)!.querySelector('[data-card-name-field]')).toBeNull();
  });

  it('gathers what is chosen under a new element by Ctrl+G, in the order the surface is read', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    pointer(s.card(ids.c)!, 'pointerdown', ...s.over(ids.c));
    pointer(s.card(ids.c)!, 'pointerup', ...s.over(ids.c));
    pointer(s.card(ids.a)!, 'pointerdown', ...s.over(ids.a), { ctrlKey: true });
    pointer(s.card(ids.a)!, 'pointerup', ...s.over(ids.a), { ctrlKey: true });
    expect(s.chosen().sort()).toEqual([ids.a, ids.c].sort());
    key(s.viewport, 'g', { ctrlKey: true });
    const made = s.under(PROJECT).find((id) => id !== ids.b)!;
    expect(s.names(made)).toEqual(['Owls', 'Bare']);
    expect(s.p.node(PROJECT)!.surface[made]).toEqual({ x: 0, y: 0 });
    expect(s.card(made)!.querySelector('[data-card-name-field]')).not.toBeNull();
    // Given up, the name stays as it was: none.
    key(s.card(made)!.querySelector<HTMLElement>('[data-card-name-field]')!, 'Escape');
    expect(s.p.node(made)!.title).toBe('');
  });

  it('changes a name by two presses on it or F2', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    const name = s.card(ids.a)!.querySelector<HTMLElement>('[data-card-name]')!;
    name.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }));
    flushSync();
    const field = s.card(ids.a)!.querySelector<HTMLInputElement>('[data-card-name-field]')!;
    expect(field.value).toBe('Owls');
    field.value = 'Night owls';
    key(field, 'Enter');
    expect(s.p.node(ids.a)!.title).toBe('Night owls');
    pointer(s.card(ids.c)!, 'pointerdown', ...s.over(ids.c));
    pointer(s.card(ids.c)!, 'pointerup', ...s.over(ids.c));
    key(s.viewport, 'F2');
    expect(s.card(ids.c)!.querySelector('[data-card-name-field]')).not.toBeNull();
  });

  it('has a menu that takes a thing off the surface, and no key that does', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    pointer(s.card(ids.b)!, 'pointerdown', ...s.over(ids.b));
    pointer(s.card(ids.b)!, 'pointerup', ...s.over(ids.b));
    key(s.viewport, 'Delete');
    key(s.viewport, 'Backspace');
    expect(s.names(PROJECT)).toEqual(['Owls', 'A chapter', 'Bare']);
    s.card(ids.b)!.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    const labels = menuState.current!.items.flatMap((i) => ('label' in i ? [i.label] : []));
    expect(labels).toEqual([
      'Expand',
      'Rename',
      'Gather',
      'Save as a document',
      'Copy',
      'Copy to',
      'Remove from surface',
    ]);
    entry('Remove from surface')!.action();
    flushSync();
    expect(s.names(PROJECT)).toEqual(['Owls', 'Bare']);
    expect(s.p.node(ids.b1)).toBeUndefined();
    key(s.viewport, 'z', { ctrlKey: true });
    expect(s.names(PROJECT)).toEqual(['Owls', 'A chapter', 'Bare']);
  });

  it('saves a thing as a document from its menu, and the copy stays', async () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    s.card(ids.b)!.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    entry('Save as a document')!.action();
    // A surface is no document: the new one is told that it came from none; and it is said once, by the surface.
    await vi.waitFor(() =>
      expect(api.documentOf).toHaveBeenCalledWith(
        s.p,
        ids.b,
        expect.objectContaining({ came: null, folder: null, unsaid: true }),
      ),
    );
    expect(s.names(PROJECT)).toEqual(['Owls', 'A chapter', 'Bare']);
  });

  it('copies a thing into a document at the place chosen in its tree, and the copy stays', async () => {
    const book = new Project(null);
    book.begin('A book');
    const chapter = book.addChild(PROJECT, { title: 'Chapter' })!;
    openHere('book', book);
    api.projects.list = [{ id: 'book', name: 'A book' }] as ProjectInfo[];
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    s.card(ids.b)!.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    const to = menuState.current!.items.find((i) => 'label' in i && i.label === 'Copy to')!;
    const [document] = (to as { items: { label: string; action: () => void }[] }).items;
    expect(document.label).toBe('A book');
    document.action();
    await vi.waitFor(() => expect(picker.current).not.toBeNull());
    expect(picker.current!.project).toBe(book);
    picker.answer(chapter);
    await vi.waitFor(() => expect(book.tree().children.get(chapter)?.length).toBe(1));
    const [copy] = book.tree().children.get(chapter)!;
    expect(book.node(copy)!.title).toBe('A chapter');
    expect((book.tree().children.get(copy) ?? []).map((x) => book.node(x)!.title)).toEqual([
      'First',
      'Second',
    ]);
    expect(s.names(PROJECT)).toEqual(['Owls', 'A chapter', 'Bare']);
    api.projects.list = [];
  });

  it('gives a card a size by its edges, collapsed and expanded each its own', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    pointer(s.card(ids.b)!, 'pointerdown', ...s.over(ids.b));
    pointer(s.card(ids.b)!, 'pointerup', ...s.over(ids.b));
    const k = Number(
      /scale\(([\d.]+)\)/.exec(s.target.querySelector<HTMLElement>('.world')!.style.transform)![1],
    );
    const edge = () => s.card(ids.b)!.querySelector<HTMLElement>('[data-card-edge]')!;
    dragFrom(edge(), [500, 100], [500 + 60 * k, 100]);
    expect(s.p.node(ids.b)!.card).toEqual({ width: CARD_WIDTH + 60, height: null });
    click(s.arrow(ids.b));
    const wide = parseFloat(s.card(ids.b)!.style.width);
    dragFrom(edge(), [500, 100], [500 + 40 * k, 100]);
    expect(s.p.node(ids.b)!.expanded).toEqual({ on: true, width: wide + 40, height: null });
    expect(s.p.node(ids.b)!.card).toEqual({ width: CARD_WIDTH + 60, height: null });
    // Two presses on the edge: the usual again.
    edge().dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }));
    flushSync();
    expect(s.p.node(ids.b)!.expanded).toEqual({ on: true, width: null, height: null });
  });

  it('takes a document dragged from the list as a copy, one card where it was let go, and leaves the document as it was', async () => {
    const book = new Project(null);
    book.begin('A book');
    const one = book.addChild(PROJECT, { title: 'One' })!;
    book.addChild(one, { title: 'A section' });
    book.undoManager.clear();
    openHere('book', book);
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    document.elementFromPoint = () => s.viewport;
    const [x, y] = s.at(900, 600);
    expect(outsideDrop({ kind: 'project', data: 'book', label: 'A book' }, x, y)).toBe(true);
    await vi.waitFor(() => expect(s.under(PROJECT).length).toBe(4));
    const copy = s.under(PROJECT)[3];
    expect(s.p.node(copy)!.title).toBe('A book');
    expect(s.names(copy)).toEqual(['One']);
    const place = s.p.node(PROJECT)!.surface[copy];
    expect(Math.abs(place.x - 900)).toBeLessThan(40);
    expect(Math.abs(place.y - 600)).toBeLessThan(40);
    expect(s.p.node(copy)!.expanded.on).toBe(false);
    expect(book.canUndo).toBe(false);
    expect(book.tree().children.get(PROJECT)).toEqual([one]);
    // The copy and where it lies are one step of undo.
    s.p.undo();
    expect(s.under(PROJECT).length).toBe(3);
  });

  it('puts what is dragged from the list onto a card into it, and gathers it with a card that holds nothing', async () => {
    const book = new Project(null);
    book.begin('A book');
    book.addChild(PROJECT, { title: 'One' });
    openHere('book', book);
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    document.elementFromPoint = () => s.viewport;
    outsideDrop({ kind: 'project', data: 'book', label: 'A book' }, ...s.over(ids.b, 60, 80));
    await vi.waitFor(() => expect(s.names(ids.b)).toEqual(['First', 'Second', 'A book']));
    outsideDrop({ kind: 'project', data: 'book', label: 'A book' }, ...s.over(ids.c, 60, 80));
    await vi.waitFor(() => expect(s.under(PROJECT).includes(ids.c)).toBe(false));
    const made = s.under(PROJECT).find((id) => ![ids.a, ids.b].includes(id))!;
    expect(s.names(made)).toEqual(['Bare', 'A book']);
  });

  it('is dragged off as things of a surface, which whoever takes them copies', () => {
    const ids: Record<string, string> = {};
    const s = setUp(three(ids));
    const row = document.body.appendChild(document.createElement('div'));
    const taken: unknown[] = [];
    const target = dropTarget(row, {
      accepts: (payload) => !!draggedSurfaceThings(payload),
      ondrop: (event) => taken.push(draggedSurfaceThings(event.payload)),
    });
    document.elementFromPoint = () => row;
    dragFrom(s.card(ids.b)!, s.over(ids.b), [-50, 300]);
    expect(taken).toEqual([{ project: s.p, ids: [ids.b] }]);
    // Nothing is moved off a surface.
    expect(s.names(PROJECT)).toEqual(['Owls', 'A chapter', 'Bare']);
    target.destroy();
    row.remove();
  });
});
