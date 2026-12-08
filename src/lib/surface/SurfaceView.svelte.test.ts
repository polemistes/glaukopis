import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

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
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { menuState } = await import('$lib/ui/menu.svelte');
const layout = await import('./layout');
const { default: SurfaceView } = await import('./SurfaceView.svelte');

type ProjectType = InstanceType<typeof Project>;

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
 * The surface of the top of a project, looked at with the origin of the
 * surface in the middle of the viewport at the actual size: a point of the
 * surface is at (500 + x, 400 + y) in the window.
 */
function setUp(fill: (p: ProjectType) => void, more: Record<string, unknown> = {}, cx = 0) {
  const p = new Project(null);
  p.begin('A book');
  fill(p);
  p.undoManager.clear();
  // Kept as a page keeps it, so that the surface follows what it is set to.
  let selection = $state<string[]>([]);
  const opened: string[] = [];
  const entered: string[] = [];
  const deleted: string[][] = [];
  const target = document.body.appendChild(document.createElement('div'));
  const surface = mount(SurfaceView, {
    target,
    props: {
      project: p,
      at: PROJECT,
      ...more,
      get selection() {
        return selection;
      },
      set selection(value: string[]) {
        selection = value;
      },
      camera: { cx, cy: 0, k: 1 },
      onopen: (id: string) => opened.push(id),
      onenter: (id: string) => entered.push(id),
      ondelete: (ids: string[]) => deleted.push(ids),
      pileName: 'Not placed',
    },
  });
  flushSync();
  done = () => {
    unmount(surface);
    target.remove();
  };
  const viewport = target.querySelector<HTMLElement>('[data-surface]')!;
  return {
    p,
    target,
    viewport,
    opened,
    entered,
    deleted,
    selection: () => selection,
    card: (id: string) => target.querySelector<HTMLElement>(`[data-card="${id}"]`),
    stack: (id: string) => target.querySelector<HTMLElement>(`[data-stack="${id}"]`),
    pile: () => target.querySelector<HTMLElement>('[data-pile]'),
    under: (id: string) => p.tree().children.get(id) ?? [],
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

function key(el: HTMLElement, k: string, more: KeyboardEventInit = {}) {
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...more }),
  );
  flushSync();
}

const { CARD_WIDTH, CARD_HEIGHT, STACK_HEAD, LINE } = layout;

describe('the surface of an element', () => {
  it('draws what is placed where it lies, of a definite size, the rest in the pile, and only what the view shows', () => {
    const ids: Record<string, string> = {};
    const s = setUp((p) => {
      ids.a = p.addChild(PROJECT, { title: 'Owls' })!;
      ids.far = p.addChild(PROJECT, { title: 'Far off' })!;
      ids.waits = p.addChild(PROJECT, { title: 'Waits' })!;
      p.placeOnSurface(PROJECT, {
        [ids.a]: { x: 100, y: 0 },
        [ids.far]: { x: 9000, y: 0 },
      });
    });
    expect(s.card(ids.a)!.style.transform).toBe('translate(100px, 0px)');
    expect(s.card(ids.a)!.style.width).toBe(`${CARD_WIDTH}px`);
    expect(s.card(ids.a)!.style.height).toBe(`${CARD_HEIGHT}px`);
    expect(s.card(ids.far)).toBeNull();
    // What waits is a line of the pile, at the top left corner, and no card.
    expect(s.card(ids.waits)).toBeNull();
    expect(s.pile()!.style.transform).toBe('translate(0px, 0px)');
    expect(s.pile()!.querySelector(`[data-stack-line="${ids.waits}"]`)?.textContent).toContain(
      'Waits',
    );
    expect(s.pile()!.querySelector('[data-stack-count]')!.textContent).toBe('1');
  });

  it('chooses a card pressed, more with Ctrl, all with Ctrl+A, none with Escape', () => {
    let a = '';
    let b = '';
    const s = setUp((p) => {
      a = p.addChild(PROJECT, { title: 'A' })!;
      b = p.addChild(PROJECT, { title: 'B' })!;
      p.placeOnSurface(PROJECT, { [a]: { x: 0, y: 0 }, [b]: { x: 400, y: 0 } });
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

  it('tells what is pressed alone once it is let go without a drag, a line of a stack too; never a drag, nor with Ctrl', () => {
    let a = '';
    let b = '';
    let st = '';
    const shown: string[] = [];
    const s = setUp(
      (p) => {
        a = p.addChild(PROJECT, { title: 'A' })!;
        st = p.addChild(PROJECT, { title: 'Stack' })!;
        b = p.addChild(st, { title: 'B' })!;
        p.placeOnSurface(PROJECT, { [a]: { x: 0, y: 0 }, [st]: { x: 400, y: 0 } });
      },
      { onshow: (id: string) => shown.push(id) },
    );
    pointer(s.card(a)!, 'pointerdown', 510, 410);
    expect(shown).toEqual([]);
    pointer(s.card(a)!, 'pointerup', 510, 410);
    expect(shown).toEqual([a]);
    const line = s.stack(st)!.querySelector<HTMLElement>(`[data-stack-line="${b}"]`)!;
    pointer(line, 'pointerdown', 910, 400 + STACK_HEAD + 5);
    pointer(line, 'pointerup', 910, 400 + STACK_HEAD + 5);
    expect(shown).toEqual([a, b]);
    pointer(s.stack(st)!.querySelector('.head')!, 'pointerdown', 910, 410);
    pointer(s.stack(st)!.querySelector('.head')!, 'pointerup', 910, 410);
    expect(shown).toEqual([a, b, st]);
    dragFrom(s.card(a)!, [510, 410], [520, 600]);
    pointer(s.card(a)!, 'pointerdown', 520, 600, { ctrlKey: true });
    pointer(s.card(a)!, 'pointerup', 520, 600, { ctrlKey: true });
    expect(shown).toEqual([a, b, st]);
  });

  it('while a card is dragged, a copy follows the pointer, an outline shows where it lies, and nothing else moves', () => {
    let a = '';
    let b = '';
    const s = setUp((p) => {
      a = p.addChild(PROJECT, { title: 'A' })!;
      b = p.addChild(PROJECT, { title: 'B' })!;
      p.placeOnSurface(PROJECT, { [a]: { x: 0, y: 0 }, [b]: { x: 400, y: 0 } });
    });
    const card = s.card(a)!;
    pointer(card, 'pointerdown', 510, 410);
    pointer(card, 'pointermove', 530, 650);
    pointer(card, 'pointermove', 560, 670);
    expect(card.style.transform).toBe('translate(0px, 0px)');
    expect(card.classList.contains('left')).toBe(true);
    expect(s.card(b)!.style.transform).toBe('translate(400px, 0px)');
    const ghost = s.target.querySelector<HTMLElement>(`[data-ghost="${a}"]`)!;
    expect(ghost.style.transform).toBe('translate(50px, 260px)');
    expect(s.target.querySelector<HTMLElement>('[data-drop-outline]')!.style.transform).toBe(
      'translate(50px, 260px)',
    );
    expect(s.p.node(PROJECT)!.surface[a]).toEqual({ x: 0, y: 0 });
    pointer(card, 'pointerup', 560, 670);
    expect(s.p.node(PROJECT)!.surface[a]).toEqual({ x: 50, y: 260 });
    expect(s.target.querySelector('[data-ghost]')).toBeNull();
    s.p.undoManager.undo();
    expect(s.p.node(PROJECT)!.surface[a]).toEqual({ x: 0, y: 0 });
  });

  it('puts a card dropped on a stack in at the line shown; a line dragged out onto the ground lies there and stays in its stack, marked', () => {
    let st = '';
    let a = '';
    let first = '';
    const s = setUp((p) => {
      st = p.addChild(PROJECT, { title: 'Chapter' })!;
      first = p.addChild(st, { title: 'S1' })!;
      p.addChild(st, { title: 'S2' });
      a = p.addChild(PROJECT, { title: 'Loose' })!;
      p.placeOnSurface(PROJECT, { [st]: { x: 0, y: 0 }, [a]: { x: 400, y: 0 } });
    });
    // Over the stack, between its first and second lines.
    const y = 400 + STACK_HEAD + LINE + 2;
    pointer(s.card(a)!, 'pointerdown', 910, 410);
    pointer(s.card(a)!, 'pointermove', 700, 420);
    pointer(s.card(a)!, 'pointermove', 520, y);
    expect(s.target.querySelector('[data-rows-line]')).not.toBeNull();
    pointer(s.card(a)!, 'pointerup', 520, y);
    expect(s.under(st)[1]).toBe(a);
    expect(s.p.node(PROJECT)!.surface[a]).toBeUndefined();
    // The first line dragged out onto the ground.
    const line = () => s.stack(st)!.querySelector<HTMLElement>(`[data-stack-line="${first}"]`)!;
    dragFrom(line(), [520, 400 + STACK_HEAD + 10], [800, 700]);
    expect(s.p.tree().parent.get(first)).toBe(st);
    // Where it was let go, with the pointer over its head.
    expect(s.p.node(PROJECT)!.surface[first]).toEqual({ x: 300 - 24, y: 300 - 14 });
    expect(s.card(first)).not.toBeNull();
    // Still a line of its stack, counted in its head, and marked; the card says the stack's name.
    expect(s.stack(st)!.querySelector('[data-stack-count]')!.textContent).toBe('3');
    expect(line().hasAttribute('data-lies-out')).toBe(true);
    expect(s.card(first)!.querySelector('[data-kept]')!.textContent).toBe('Chapter');
    // Dropped back onto its stack: no card, and the line no longer marked.
    dragFrom(s.card(first)!, [800, 700], [520, 400 + STACK_HEAD + 2]);
    expect(s.card(first)).toBeNull();
    expect(s.p.tree().parent.get(first)).toBe(st);
    expect(line().hasAttribute('data-lies-out')).toBe(false);
  });

  it('takes a card out of its stack by the menu, loose after the stack, where it lies', () => {
    let st = '';
    let a = '';
    const s = setUp((p) => {
      st = p.addChild(PROJECT, { title: 'Chapter' })!;
      a = p.addChild(st, { title: 'A' })!;
      p.addChild(st, { title: 'B' });
      p.placeOnSurface(PROJECT, { [st]: { x: 0, y: 0 }, [a]: { x: 400, y: 0 } });
    });
    s.card(a)!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    flushSync();
    const item = menuState.current!.items.find(
      (i) => 'label' in i && i.label === 'Take out of the stack',
    ) as { action: () => void };
    item.action();
    flushSync();
    expect(s.under(PROJECT)).toEqual([st, a]);
    expect(s.card(a)!.style.transform).toBe('translate(400px, 0px)');
    expect(s.card(a)!.querySelector('[data-kept]')).toBeNull();
  });

  it('makes a stack of a card dropped on a card, lit while it is over it; and of two chosen by Stack', () => {
    let a = '';
    let b = '';
    let c = '';
    const s = setUp((p) => {
      a = p.addChild(PROJECT, { title: 'A' })!;
      b = p.addChild(PROJECT, { title: 'B' })!;
      c = p.addChild(PROJECT, { title: 'C' })!;
      p.placeOnSurface(PROJECT, {
        [a]: { x: 0, y: 0 },
        [b]: { x: 400, y: 0 },
        [c]: { x: 0, y: 400 },
      });
    });
    pointer(s.card(b)!, 'pointerdown', 910, 410);
    pointer(s.card(b)!, 'pointermove', 700, 420);
    pointer(s.card(b)!, 'pointermove', 520, 420);
    expect(s.card(a)!.classList.contains('lit')).toBe(true);
    pointer(s.card(b)!, 'pointerup', 520, 420);
    const made = s.p.tree().parent.get(a)!;
    expect(made).not.toBe(PROJECT);
    expect(s.under(made)).toEqual([a, b]);
    expect(s.p.node(PROJECT)!.surface[made]).toEqual({ x: 0, y: 0 });
    // Two chosen: the button Stack.
    expect(s.target.querySelector('[data-make-stack]')).toBeNull();
    key(s.viewport, 'a', { ctrlKey: true });
    (s.target.querySelector('[data-make-stack]') as HTMLButtonElement).click();
    flushSync();
    expect(s.under(PROJECT)).toHaveLength(1);
  });

  it('places all that waits by Spread out, in one step of undo', () => {
    const s = setUp((p) => {
      for (let i = 0; i < 3; i++) p.addChild(PROJECT, { title: `Part ${i}` });
    });
    (s.pile()!.querySelector('[data-spread-out]') as HTMLButtonElement).click();
    flushSync();
    expect(s.pile()).toBeNull();
    expect(s.target.querySelectorAll('[data-card]')).toHaveLength(3);
    s.p.undoManager.undo();
    flushSync();
    expect(s.pile()).not.toBeNull();
  });

  it('sizes a card at its edges only where it is chosen, and shows the handle of an association on the one chosen alone', () => {
    let a = '';
    let b = '';
    const s = setUp((p) => {
      a = p.addChild(PROJECT, { title: 'A' })!;
      b = p.addChild(PROJECT, { title: 'B' })!;
      p.placeOnSurface(PROJECT, { [a]: { x: 0, y: 0 }, [b]: { x: 400, y: 0 } });
    });
    expect(s.target.querySelector('[data-card-edge]')).toBeNull();
    expect(s.target.querySelector('[data-link-handle]')).toBeNull();
    pointer(s.card(a)!, 'pointerdown', 510, 410);
    pointer(s.card(a)!, 'pointerup', 510, 410);
    const edge = s.card(a)!.querySelector('[data-card-edge]')!;
    dragFrom(edge, [740, 420], [860, 420]);
    expect(s.p.node(a)!.card).toEqual({ width: CARD_WIDTH + 120, height: CARD_HEIGHT });
    expect(s.card(b)!.querySelector('[data-link-handle]')).toBeNull();
    const handle = s.card(a)!.querySelector('[data-link-handle]')!;
    pointer(handle, 'pointerdown', 680, 550);
    pointer(window, 'pointermove', 950, 450);
    expect(s.target.querySelector('path.curve.pending')).not.toBeNull();
    pointer(window, 'pointerup', 950, 450);
    expect(s.p.links).toHaveLength(1);
    expect(s.p.links[0]).toMatchObject({ from: a, to: b });
    key(s.viewport, 'Delete');
    expect(s.p.links).toHaveLength(0);
    expect(s.deleted).toEqual([]);
  });

  it('lays a card that is a picture as high as its picture, keeps it so when an edge is dragged, and gives back the usual whole by two presses on any edge', () => {
    let a = '';
    const s = setUp((p) => {
      a = p.addPicture(
        { hash: 'a'.repeat(64), extension: 'png', name: 'cut.png' },
        { under: PROJECT },
        // Three times as wide as it is high, as was kept when it was taken in.
        { name: 'A cut', about: { way: 'screen', pixels: { width: 1200, height: 400 } } },
      );
      p.placeOnSurface(PROJECT, { [a]: { x: 0, y: 0 } });
    });
    // The usual width; its name, the room round the picture, and the picture a third as high as it is wide.
    const high = (width: number) => 26 + 8 + Math.round((width - 8) / 3);
    const size = () => [s.card(a)!.style.width, s.card(a)!.style.height];
    expect(size()).toEqual([`${CARD_WIDTH}px`, `${high(CARD_WIDTH)}px`]);
    expect(s.card(a)!.querySelector('[data-card-picture] .thumb.fill')).not.toBeNull();
    pointer(s.card(a)!, 'pointerdown', 510, 410);
    pointer(s.card(a)!, 'pointerup', 510, 410);
    // Wider by its right edge: higher with it.
    dragFrom(s.card(a)!.querySelector('[data-card-edge]')!, [740, 420], [860, 420]);
    expect(size()).toEqual([`${CARD_WIDTH + 120}px`, `${high(CARD_WIDTH + 120)}px`]);
    expect(s.p.node(a)!.card.width).toBe(CARD_WIDTH + 120);
    // Two presses on its lower edge: the usual again, its width too.
    s.card(a)!
      .querySelector('[data-card-edge-bottom]')!
      .dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    flushSync();
    expect(s.p.node(a)!.card).toEqual({ width: null, height: null });
    expect(size()).toEqual([`${CARD_WIDTH}px`, `${high(CARD_WIDTH)}px`]);
  });

  it('opens a card by two presses or Enter, enters a stack, and asks to delete with Delete', () => {
    let a = '';
    let st = '';
    const s = setUp((p) => {
      a = p.addChild(PROJECT, { title: 'A' })!;
      st = p.addChild(PROJECT, { title: 'St' })!;
      p.addChild(st, { title: 'In' });
      p.placeOnSurface(PROJECT, { [a]: { x: 0, y: 0 }, [st]: { x: 400, y: 0 } });
    });
    s.card(a)!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(s.opened).toEqual([a]);
    s.stack(st)!
      .querySelector('[data-stack-head]')!
      .dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(s.entered).toEqual([st]);
    pointer(s.card(a)!, 'pointerdown', 510, 410);
    pointer(s.card(a)!, 'pointerup', 510, 410);
    key(s.viewport, 'Enter');
    expect(s.opened).toEqual([a, a]);
    key(s.viewport, 'Delete');
    expect(s.deleted).toEqual([[a]]);
  });

  it('draws a stack of two hundred as a few lines, and the wheel scrolls it only where it is chosen', () => {
    let st = '';
    const s = setUp((p) => {
      st = p.addChild(PROJECT, { title: 'Long' })!;
      for (let i = 0; i < 200; i++) p.addChild(st, { title: `Page ${i}` });
      p.placeOnSurface(PROJECT, { [st]: { x: 0, y: 0 } });
    });
    expect(s.stack(st)!.querySelector('[data-stack-count]')!.textContent).toBe('200');
    expect(s.stack(st)!.querySelectorAll('[data-stack-line]').length).toBeLessThan(60);
    const rows = s.stack(st)!.querySelector<HTMLElement>('[data-stack-rows]')!;
    const wheel = () => {
      const e = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: 100 });
      rows.dispatchEvent(e);
      return e.defaultPrevented;
    };
    // Not chosen, the surface takes it; chosen, the stack.
    expect(wheel()).toBe(true);
    pointer(s.stack(st)!, 'pointerdown', 520, 410);
    pointer(s.stack(st)!, 'pointerup', 520, 410);
    expect(s.stack(st)!.classList.contains('wheel')).toBe(true);
    expect(wheel()).toBe(false);
  });
});

describe('the folders of Snippets', () => {
  function folders(chosen = false) {
    const ids: Record<string, string> = {};
    const s = setUp(
      (p) => {
        ids.f = p.addChild(PROJECT, { title: 'F' })!;
        ids.g = p.addChild(PROJECT, { title: 'G' })!;
        ids.a = p.addChild(ids.f, { title: 'A' })!;
        ids.b = p.addChild(ids.g, { title: 'B' })!;
        ids.w = p.addChild(ids.g, { title: 'Waits' })!;
        ids.v = p.addChild(ids.f, { title: 'Waits too' })!;
        p.placeOnSurface(PROJECT, { [ids.a]: { x: 40, y: 60 }, [ids.b]: { x: 600, y: 60 } });
      },
      {
        folders: true,
        keptAs: (id: string) => (id === ids.a ? 'F' : 'G'),
        faint: (id: string) => chosen && id !== ids.a,
      },
    );
    return { s, ids };
  }

  it('draws no folder: what is kept in them lies where it was placed, saying where it is kept', () => {
    const { s, ids } = folders();
    expect(s.target.querySelector('[data-frame]')).toBeNull();
    expect(s.card(ids.a)!.style.transform).toBe('translate(40px, 60px)');
    expect(s.card(ids.b)!.style.transform).toBe('translate(600px, 60px)');
    expect(s.card(ids.a)!.querySelector('[data-kept]')!.textContent).toBe('F');
    expect(s.pile()!.querySelectorAll('[data-stack-line]')).toHaveLength(2);
  });

  it('with a folder chosen, the rest faint; nothing moves', () => {
    const { s, ids } = folders();
    const before = s.card(ids.b)!.style.transform;
    done?.();
    const chosen = folders(true);
    expect(chosen.s.card(chosen.ids.b)!.style.transform).toBe(before);
    expect(chosen.s.card(chosen.ids.b)!.classList.contains('faint')).toBe(true);
    expect(chosen.s.card(chosen.ids.a)!.classList.contains('faint')).toBe(false);
  });

  it('where what has no place does not wait, has no pile, and says its own line where nothing lies', () => {
    const ids: Record<string, string> = {};
    const s = setUp(
      (p) => {
        ids.f = p.addChild(PROJECT, { title: 'F' })!;
        ids.a = p.addChild(ids.f, { title: 'A' })!;
      },
      { folders: true, waits: false, emptyLine: 'Drag here.' },
    );
    expect(s.pile()).toBeNull();
    expect(s.target.querySelector('[data-surface-empty]')!.textContent).toBe('Drag here.');
    s.p.placeOnSurface(PROJECT, { [ids.a]: { x: 0, y: 0 } });
    flushSync();
    expect(s.target.querySelector('[data-surface-empty]')).toBeNull();
    expect(s.card(ids.a)).not.toBeNull();
  });

  it('is never shown onto empty ground where something lies on it: it shows all', () => {
    let a = '';
    const s = setUp(
      (p) => {
        a = p.addChild(PROJECT, { title: 'Far' })!;
        p.placeOnSurface(PROJECT, { [a]: { x: 20000, y: 0 } });
      },
      {},
      -5000,
    );
    expect(s.card(a)).not.toBeNull();
  });

  it('moves a card of one folder over the ground anywhere, and it stays in its folder', () => {
    const { s, ids } = folders();
    dragFrom(s.card(ids.a)!, [550, 470], [1400, 900]);
    expect(s.p.tree().parent.get(ids.a)).toBe(ids.f);
    expect(s.p.node(PROJECT)!.surface[ids.a]).toEqual({ x: 40 + 850, y: 60 + 430 });
  });
});
