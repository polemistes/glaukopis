import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from '$lib/notebook/tree/snippets.svelte';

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

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const { flushSync, mount, unmount } = await import('svelte');
const { treeKeptNowhere } = await import('$lib/notebook/tree/snippets.svelte');
const { FIRST_BOX } = await import('$lib/notebook/model/boxes');
const { menuState } = await import('$lib/ui/menu.svelte');
const { default: SurfaceView } = await import('./SurfaceView.svelte');

type NotebookType = InstanceType<typeof SnippetTree>;

// The viewport is a thousand pixels by eight hundred: jsdom lays nothing out.
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => 1000,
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
  menuState.current = null;
});

/**
 * The surface of the first box of Snippets, given what Snippets' page gives
 * it (`NotebookView.svelte`), looked at with the origin of the surface in
 * the middle of the viewport at the actual size: a point of the surface is
 * at (500 + x, 400 + y) in the window.
 */
function setUp(fill: (nb: NotebookType) => void) {
  const nb = treeKeptNowhere();
  fill(nb);
  nb.checkpoint();
  // Kept as the page keeps it, so that the surface follows what it is set to.
  let selection = $state<string[]>([]);
  const opened: string[] = [];
  const openedAlone: string[] = [];
  const deleted: string[][] = [];
  const context: string[][] = [];
  const target = document.body.appendChild(document.createElement('div'));
  const surface = mount(SurfaceView, {
    target,
    props: {
      project: nb.project,
      at: FIRST_BOX,
      get selection() {
        return selection;
      },
      set selection(value: string[]) {
        selection = value;
      },
      camera: { cx: 0, cy: 0, k: 1 },
      onopen: (id: string) => opened.push(id),
      onenter: (id: string) => openedAlone.push(id),
      ondelete: (ids: string[]) => deleted.push(ids),
      onmenu: (_e: MouseEvent, ids: string[]) => context.push(ids),
      onnew: (at: { x: number; y: number }) => {
        const id = nb.addTextSnippet({ box: FIRST_BOX, at });
        selection = [id];
        opened.push(id);
      },
      newLabel: 'New snippet here',
      nameless: 'Stack',
    },
  });
  flushSync();
  done = () => {
    unmount(surface);
    target.remove();
  };
  const viewport = target.querySelector<HTMLElement>('[data-surface]')!;
  return {
    nb,
    target,
    viewport,
    opened,
    openedAlone,
    deleted,
    context,
    selection: () => selection,
    card: (id: string) => target.querySelector<HTMLElement>(`[data-card="${id}"]`),
    column: (id: string) => target.querySelector<HTMLElement>(`[data-stack-column="${id}"]`),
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

function key(el: HTMLElement, k: string, more: KeyboardEventInit = {}) {
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...more }),
  );
  flushSync();
}

describe('the one surface, as the surface of a box of Snippets', () => {
  it('shows the cards put, those not yet put in the row under them in the order of the tree, and draws only what the view shows', () => {
    const s = setUp((nb) => {
      nb.addSnippet({ name: 'Owls', at: { x: 0, y: 0 }, made: '2026-01-01T00:00:00.000Z' });
      nb.addSnippet({ at: { x: 300, y: 0 }, made: '2026-01-02T00:00:00.000Z' });
      nb.addSnippet({
        name: 'Far off',
        at: { x: 9000, y: 0 },
        made: '2026-01-03T00:00:00.000Z',
      });
      nb.addSnippet({ name: 'Older', made: '2026-01-04T00:00:00.000Z' });
      nb.addSnippet({ name: 'Newer', made: '2026-01-05T00:00:00.000Z' });
      nb.addSnippet({
        name: 'Elsewhere',
        box: nb.addBox('Other'),
        made: '2026-01-06T00:00:00.000Z',
      });
    });
    const names = Array.from(s.target.querySelectorAll('[data-card]')).map((c) =>
      c.getAttribute('aria-label'),
    );
    expect(names).toEqual(['Untitled', 'Owls', 'Newer', 'Older']);
    expect(s.target.querySelector('[data-card] .empty')?.textContent).toBe('Empty');
    expect(s.target.querySelector('[data-strip]')).toBeNull();
    // The row stands under what was put, from its left, in the order of the tree.
    const at = (id: string) => s.card(id)!.style.transform;
    const newer = s.nb.list.find((n) => n.name === 'Newer')!.id;
    const older = s.nb.list.find((n) => n.name === 'Older')!.id;
    expect(at(newer)).toBe('translate(0px, 184px)');
    expect(at(older)).toBe('translate(312px, 184px)');
    // A card is as wide as it was made, else as wide as usual.
    expect(s.card(s.nb.list.find((n) => n.name === 'Owls')!.id)!.style.width).toBe('280px');
  });

  it('selects a card pressed, more with Ctrl, all with Ctrl+A, none with Escape', () => {
    let a = '';
    let b = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
      b = nb.addSnippet({ name: 'B', at: { x: 400, y: 0 } });
    });
    pointer(s.card(a)!, 'pointerdown', 510, 410);
    pointer(s.card(a)!, 'pointerup', 510, 410);
    expect(s.selection()).toEqual([a]);
    pointer(s.card(b)!, 'pointerdown', 910, 410, { ctrlKey: true });
    pointer(s.card(b)!, 'pointerup', 910, 410, { ctrlKey: true });
    expect(s.selection()).toEqual([a, b]);
    expect(s.card(b)!.classList.contains('selected')).toBe(true);
    key(s.viewport, 'Escape');
    expect(s.selection()).toEqual([]);
    key(s.viewport, 'a', { ctrlKey: true });
    expect(s.selection().sort()).toEqual([a, b].sort());
  });

  it('moves the cards selected together, in one step of undo', () => {
    let a = '';
    let b = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
      b = nb.addSnippet({ name: 'B', at: { x: 400, y: 0 } });
    });
    key(s.viewport, 'a', { ctrlKey: true });
    const card = s.card(a)!;
    pointer(card, 'pointerdown', 510, 410);
    pointer(card, 'pointermove', 530, 450);
    pointer(card, 'pointermove', 560, 470);
    // Shown where it goes, not kept until it is let go.
    expect(card.style.transform).toBe('translate(50px, 60px)');
    expect(s.nb.snippet(a)!.at).toEqual({ x: 0, y: 0 });
    pointer(card, 'pointerup', 560, 470);
    expect(s.nb.snippet(a)!.at).toEqual({ x: 50, y: 60 });
    expect(s.nb.snippet(b)!.at).toEqual({ x: 450, y: 60 });
    s.nb.undo();
    expect(s.nb.snippet(a)!.at).toEqual({ x: 0, y: 0 });
    expect(s.nb.snippet(b)!.at).toEqual({ x: 400, y: 0 });
  });

  it('makes a card wider by its right edge, kept when let go', () => {
    let a = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
    });
    const edge = s.card(a)!.querySelector('[data-card-edge]')!;
    pointer(edge, 'pointerdown', 780, 420);
    pointer(edge, 'pointermove', 900, 420);
    expect(s.card(a)!.style.width).toBe('400px');
    pointer(edge, 'pointerup', 900, 420);
    expect(s.nb.snippet(a)!.width).toBe(400);
  });

  it('shows more or less of a snippet by the lower edge of its card, and both by its corner', () => {
    let a = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
    });
    // Given no height, the card is as high as what it holds.
    expect(s.card(a)!.style.maxHeight).toBe('');
    expect(s.card(a)!.classList.contains('sized')).toBe(false);
    const bottom = s.card(a)!.querySelector('[data-card-edge-bottom]')!;
    pointer(bottom, 'pointerdown', 600, 500);
    pointer(bottom, 'pointermove', 600, 580);
    expect(s.card(a)!.style.maxHeight).toBe('200px');
    pointer(bottom, 'pointerup', 600, 580);
    expect(s.nb.snippet(a)!.height).toBe(200);
    expect(s.nb.snippet(a)!.width).toBeNull();
    expect(s.card(a)!.classList.contains('sized')).toBe(true);

    // The corner changes both, as one step of undo.
    const corner = s.card(a)!.querySelector('[data-card-corner]')!;
    pointer(corner, 'pointerdown', 780, 580);
    pointer(corner, 'pointermove', 900, 680);
    pointer(corner, 'pointerup', 900, 680);
    expect(s.nb.snippet(a)!.width).toBe(400);
    expect(s.nb.snippet(a)!.height).toBe(300);
    s.nb.undo();
    expect(s.nb.snippet(a)!.width).toBeNull();
    expect(s.nb.snippet(a)!.height).toBe(200);
    s.nb.redo();

    // The right edge leaves the height as it is; pressed and let go without a move, nothing is kept.
    const edge = s.card(a)!.querySelector('[data-card-edge]')!;
    pointer(edge, 'pointerdown', 900, 420);
    pointer(edge, 'pointerup', 900, 420);
    expect(s.nb.snippet(a)!.width).toBe(400);
    expect(s.nb.snippet(a)!.height).toBe(300);

    // Two presses on the lower edge give the card its own height again; on the corner, the usual of both.
    bottom.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(s.nb.snippet(a)!.height).toBeNull();
    expect(s.nb.snippet(a)!.width).toBe(400);
    s.nb.setHeight(a, 250);
    corner.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(s.nb.snippet(a)!.height).toBeNull();
    expect(s.nb.snippet(a)!.width).toBeNull();
  });

  it('links one card to another from its handle', () => {
    let a = '';
    let b = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
      b = nb.addSnippet({ name: 'B', at: { x: 400, y: 0 } });
    });
    const handle = s.card(a)!.querySelector('[data-link-handle]')!;
    pointer(handle, 'pointerdown', 640, 520);
    pointer(window, 'pointermove', 1000, 450);
    expect(s.target.querySelector('path.curve.pending')).not.toBeNull();
    pointer(window, 'pointerup', 1000, 450);
    expect(s.nb.links).toHaveLength(1);
    expect(s.nb.links[0]).toMatchObject({ from: a, to: b });
    expect(s.target.querySelectorAll('svg.lines g.association')).toHaveLength(1);
    // Selected, it is removed by Delete, one step of undo.
    key(s.viewport, 'Delete');
    expect(s.nb.links).toHaveLength(0);
    expect(s.deleted).toEqual([]);
    s.nb.undo();
    expect(s.nb.links).toHaveLength(1);
  });

  it('opens a snippet by two presses or Enter, and asks the page to delete with Delete', () => {
    let a = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
    });
    s.card(a)!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(s.opened).toEqual([a]);
    pointer(s.card(a)!, 'pointerdown', 510, 410);
    pointer(s.card(a)!, 'pointerup', 510, 410);
    key(s.viewport, 'Enter');
    expect(s.opened).toEqual([a, a]);
    key(s.viewport, 'Delete');
    expect(s.deleted).toEqual([[a]]);
  });

  it('moves the selection with the arrows to the nearest card that way', () => {
    let a = '';
    let b = '';
    let c = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
      b = nb.addSnippet({ name: 'B', at: { x: 400, y: 0 } });
      c = nb.addSnippet({ name: 'C', at: { x: 0, y: 300 } });
    });
    key(s.viewport, 'ArrowRight');
    expect(s.selection()).toHaveLength(1);
    s.card(a)!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
    s.card(a)!.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, button: 0 }));
    flushSync();
    key(s.viewport, 'ArrowRight');
    expect(s.selection()).toEqual([b]);
    key(s.viewport, 'ArrowLeft');
    key(s.viewport, 'ArrowDown');
    expect(s.selection()).toEqual([c]);
  });

  it('zooms with Ctrl and the wheel, and pans when the ground is dragged', () => {
    const s = setUp(() => {});
    const world = s.target.querySelector<HTMLElement>('.world')!;
    expect(world.style.transform).toBe('translate(500px, 400px) scale(1)');
    s.viewport.dispatchEvent(
      new WheelEvent('wheel', {
        deltaY: -60,
        ctrlKey: true,
        clientX: 500,
        clientY: 400,
        cancelable: true,
      }),
    );
    flushSync();
    expect(world.style.transform).toMatch(/scale\(1\.06/);
    pointer(s.viewport, 'pointerdown', 100, 100);
    pointer(window, 'pointermove', 150, 130);
    pointer(window, 'pointerup', 150, 130);
    expect(world.style.transform).toMatch(/^translate\(550px, 430px\)/);
  });

  it('makes a new snippet where the menu of the ground was opened, and opens it', () => {
    const s = setUp(() => {});
    s.viewport.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: 600,
        clientY: 450,
      }),
    );
    flushSync();
    const items = menuState.current!.items as { label?: string; action?: () => void }[];
    expect(items.map((i) => i.label).filter(Boolean)).toEqual(['New snippet here', 'Show it all']);
    items[0].action!();
    flushSync();
    const snippet = s.nb.list[0];
    expect(snippet.at).toEqual({ x: 100, y: 50 });
    expect(snippet.box).toBe(FIRST_BOX);
    expect(s.opened).toEqual([snippet.id]);
    expect(s.selection()).toEqual([snippet.id]);
  });

  it('gives the page the snippets selected for its menu, selecting a card first that was not', () => {
    let a = '';
    let b = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
      b = nb.addSnippet({ name: 'B', at: { x: 400, y: 0 } });
    });
    s.card(b)!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    flushSync();
    expect(s.context).toEqual([[b]]);
    key(s.viewport, 'a', { ctrlKey: true });
    s.card(a)!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    expect(s.context[1].sort()).toEqual([a, b].sort());
  });

  it('selects with Shift every card from the one pressed last, as they are read, the row after them', () => {
    let a = '';
    let b = '';
    let c = '';
    let d = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
      c = nb.addSnippet({ name: 'C', at: { x: 0, y: 300 } });
      b = nb.addSnippet({ name: 'B', at: { x: 400, y: 0 } });
      d = nb.addSnippet({ name: 'D' });
    });
    pointer(s.card(a)!, 'pointerdown', 510, 410);
    pointer(s.card(a)!, 'pointerup', 510, 410);
    pointer(s.card(c)!, 'pointerdown', 510, 710, { shiftKey: true });
    pointer(s.card(c)!, 'pointerup', 510, 710, { shiftKey: true });
    expect(s.selection()).toEqual([a, b, c]);
    // In the row too, from the same place: it stands under what was put.
    const item = s.card(d)!;
    pointer(item, 'pointerdown', 510, 400 + 484 + 10, { shiftKey: true });
    pointer(item, 'pointerup', 510, 400 + 484 + 10, { shiftKey: true });
    expect(s.selection()).toEqual([a, b, c, d]);
    // Ctrl takes one away, and a press without a key selects one alone.
    pointer(item, 'pointerdown', 510, 400 + 484 + 10, { ctrlKey: true });
    expect(s.selection()).toEqual([a, b, c]);
    pointer(s.card(b)!, 'pointerdown', 910, 410);
    pointer(s.card(b)!, 'pointerup', 910, 410);
    expect(s.selection()).toEqual([b]);
  });

  it('draws a stack as a column under its head, its cards one under another and its stacks set in', () => {
    let a = '';
    let b = '';
    let c = '';
    let outer = '';
    let inner = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
      b = nb.addSnippet({ name: 'B', at: { x: 0, y: 200 } });
      c = nb.addSnippet({ name: 'C', at: { x: 0, y: 400 } });
      inner = nb.stack([c])!;
      outer = nb.stack([a, b, inner])!;
      nb.renameStack(outer, 'Owls');
    });
    const column = s.column(outer)!;
    expect(column.querySelector('.name')!.textContent).toBe('Owls');
    // How many it holds at every depth: the stack in it is counted with what it holds.
    expect(column.querySelector('[data-stack-count]')!.textContent).toBe('4');
    expect(s.column(inner)!.querySelector('.name')!.textContent).toBe('Stack');
    // Laid where the first lay: its head, then its cards one under another, then the stack in it set in.
    expect(column.style.transform).toBe('translate(0px, 0px)');
    const at = (el: HTMLElement) =>
      /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(el.style.transform)!.slice(1).map(Number);
    const [ax, ay] = at(s.card(a)!);
    const [, by] = at(s.card(b)!);
    const [ix, iy] = at(s.column(inner)!);
    expect(ax).toBeGreaterThan(0);
    expect(ay).toBeGreaterThanOrEqual(40);
    expect(by).toBeGreaterThan(ay);
    expect(iy).toBeGreaterThan(by);
    expect(ix).toBeGreaterThan(ax);
    expect(s.card(c)).not.toBeNull();
    // Folded, it is its head alone.
    s.column(outer)!.querySelector<HTMLElement>('[data-stack-fold]')!.click();
    flushSync();
    expect(s.nb.stacks.get(outer)!.folded).toBe(true);
    expect(s.card(a)).toBeNull();
    expect(s.column(inner)).toBeNull();
    expect(s.column(outer)!.hasAttribute('data-folded')).toBe(true);
  });

  it('draws a long stack folded, never a card for each, and opens it alone by two presses on its head', () => {
    let stack = '';
    const s = setUp((nb) => {
      const ids = Array.from({ length: 30 }, (_, i) => nb.addSnippet({ name: `S${i}` }));
      stack = nb.stack(ids)!;
      nb.place([{ id: stack, at: { x: 0, y: 0 } }]);
    });
    expect(s.column(stack)!.hasAttribute('data-folded')).toBe(true);
    expect(s.column(stack)!.querySelector('[data-stack-count]')!.textContent).toBe('30');
    expect(s.target.querySelectorAll('[data-card]')).toHaveLength(0);
    // A long stack has no fold to open it by.
    expect(s.column(stack)!.querySelector('[data-stack-fold]')).toBeNull();
    s.column(stack)!
      .querySelector('[data-stack-head]')!
      .dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(s.openedAlone).toEqual([stack]);
  });

  it('puts a card dropped on a column between the two cards pointed at, and takes one dragged out onto the ground out', () => {
    let a = '';
    let b = '';
    let loose = '';
    let stack = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
      b = nb.addSnippet({ name: 'B', at: { x: 0, y: 200 } });
      loose = nb.addSnippet({ name: 'Loose', at: { x: 400, y: 0 } });
      stack = nb.stack([a, b])!;
    });
    // Cards are as high as usual here (jsdom measures nothing): A from 40 to 160, B from 170.
    const card = s.card(loose)!;
    pointer(card, 'pointerdown', 910, 410);
    pointer(card, 'pointermove', 560, 570);
    expect(s.target.querySelector('[data-drop-line]')).not.toBeNull();
    pointer(card, 'pointerup', 560, 570);
    expect(s.nb.stacks.get(stack)!.snippets).toEqual([a, loose, b]);
    expect(s.nb.snippet(loose)!.at).toBeNull();
    expect(s.target.querySelector('[data-drop-line]')).toBeNull();
    // Dragged out of the column onto the ground, it lies there, out of the stack.
    const inside = s.card(b)!;
    const [x, y] = /translate\(([-\d.]+)px, ([-\d.]+)px\)/
      .exec(inside.style.transform)!
      .slice(1)
      .map(Number);
    pointer(inside, 'pointerdown', 520 + x, 420 + y);
    pointer(inside, 'pointermove', 920 + x, 420 + y);
    pointer(inside, 'pointerup', 920 + x, 420 + y);
    expect(s.nb.snippet(b)!.in).toBeNull();
    expect(s.nb.snippet(b)!.at).toEqual({ x: x + 400, y });
    expect(s.nb.stacks.get(stack)!.snippets).toEqual([a, loose]);
    s.nb.undo();
    expect(s.nb.snippet(b)!.in).toBe(stack);
  });

  it('makes nothing of a card dropped on a loose card: it lies where it is let go', () => {
    let a = '';
    let b = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
      b = nb.addSnippet({ name: 'B', at: { x: 400, y: 0 } });
    });
    pointer(s.card(b)!, 'pointerdown', 910, 410);
    pointer(s.card(b)!, 'pointermove', 530, 430);
    pointer(s.card(b)!, 'pointerup', 530, 430);
    expect(s.nb.stacks.size).toBe(0);
    expect(s.nb.snippet(b)!.at).toEqual({ x: 20, y: 20 });
    expect(s.nb.snippet(a)!.in).toBeNull();
  });

  it('moves a stack whole by its head, and shows stacks not placed in the row with their counts', () => {
    let a = '';
    let stack = '';
    let waiting = '';
    const s = setUp((nb) => {
      a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
      stack = nb.stack([a])!;
      waiting = nb.stack([nb.addSnippet({ name: 'B' }), nb.addSnippet({ name: 'C' })])!;
      nb.renameStack(waiting, 'Later');
    });
    const head = s.column(stack)!.querySelector('[data-stack-head]')!;
    pointer(head, 'pointerdown', 510, 410);
    pointer(head, 'pointermove', 610, 460);
    pointer(head, 'pointerup', 610, 460);
    expect(s.nb.stacks.get(stack)!.at).toEqual({ x: 100, y: 50 });
    expect(s.nb.snippet(a)!.in).toBe(stack);
    const column = s.column(waiting)!;
    expect(column.querySelector('.name')!.textContent).toBe('Later');
    expect(column.querySelector('[data-stack-count]')!.textContent).toBe('2');
  });
});
