import { afterEach, describe, expect, it, vi } from 'vitest';
import type * as Y from 'yjs';

// The diagram is mounted and written beside, so with the browser's Svelte: see `Outline.svelte.test.ts`.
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
// jsdom lays nothing out: every box is as large as the next, and the diagram is a square with the element in view in its middle.
const HALF = 1000;
const sized = (value: number) => ({ configurable: true, get: () => value });
Object.defineProperties(HTMLElement.prototype, {
  ...{ offsetWidth: sized(100), offsetHeight: sized(30) },
  ...{ clientWidth: sized(2 * HALF), clientHeight: sized(2 * HALF) },
});
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(globalThis, { ResizeObserver: Observer });
// How often the diagram is laid out is counted.
vi.mock('./layout', async (original) => {
  const real = await original<typeof import('./layout')>();
  return { ...real, layout: vi.fn(real.layout) };
});

const { flushSync, mount, tick, unmount } = await import('svelte');
const { outsideDrop, outsideLeave, outsideOver } = await import('$lib/ui/drag.svelte');
const { closeMenu, menuState } = await import('$lib/ui/menu.svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { layout } = await import('./layout');
const { default: MapDiagram } = await import('./MapDiagram.svelte');

type Mounted = ReturnType<typeof MapDiagram>;
let shown: Mounted | null = null;
afterEach(async () => {
  outsideLeave();
  if (shown) await unmount(shown);
  shown = null;
  document.body.innerHTML = '';
});

/** The diagram of a document with these elements right under its top. */
async function diagram(...names: string[]) {
  const project = new Project(null);
  project.begin('Book');
  const ids = names.map((title) => project.addChild(PROJECT, { title })!);
  const kept: string[] = [];
  const view = (shown = mount(MapDiagram, {
    target: document.body,
    props: {
      ...{ project, at: PROJECT, documentAt: PROJECT, focused: true },
      ...{ onkeep: (id: string) => kept.push(id), onenter: () => {} },
    },
  }) as Mounted);
  flushSync();
  await tick();
  flushSync();
  const ground = document.querySelector<HTMLElement>('.diagram')!;
  ground.getBoundingClientRect = () => new DOMRect(0, 0, 2 * HALF, 2 * HALF);
  document.elementFromPoint = () => ground;
  const box = (id: string) => document.querySelector<HTMLElement>(`[data-node="${id}"]`)!;
  /** The middle of a box, in the window. */
  const middle = (id: string) => {
    const [x, y] = box(id).style.transform.match(/-?\d+/g)!.map(Number);
    return [HALF + x + 50, HALF + y + 15] as const;
  };
  return { project, ids, kept, view, box, middle };
}

describe('what is let go of on a box', () => {
  it('goes into the text of the element, which lights up while it is held there', async () => {
    const { project, ids, kept, view, box, middle } = await diagram('Chapter', 'Another');
    const [chapter, other] = ids;
    const work = { kind: 'references', data: ['nagy'], label: '' };
    outsideOver(work, ...middle(chapter));
    flushSync();
    const lit = [chapter, other].map((id) => box(id).classList.contains('target'));
    expect(lit).toEqual([true, false]);
    outsideDrop(work, ...middle(chapter));
    expect([project.node(chapter)!.empty, kept, view.chosen()]).toEqual([
      false,
      ['nagy'],
      [chapter],
    ]);
  });
});

describe('the keys', () => {
  it('are the diagram’s as it is shown, where its side has the focus and nothing else has it', async () => {
    const project = new Project(null);
    project.begin('Book');
    const show = async (focused: boolean) => {
      const props = { project, at: PROJECT, documentAt: PROJECT, focused };
      shown = mount(MapDiagram, {
        target: document.body,
        props: { ...props, onkeep: () => {}, onenter: () => {} },
      }) as Mounted;
      flushSync();
      await new Promise((shown) => requestAnimationFrame(shown));
      const has = document.activeElement?.classList.contains('diagram') ?? false;
      await unmount(shown);
      shown = null;
      return has;
    };
    expect([await show(true), await show(false)]).toEqual([true, false]);
    // One who writes in a field elsewhere is not taken from it.
    const field = document.body.appendChild(document.createElement('input'));
    field.focus();
    expect(await show(true)).toBe(false);
    expect(document.activeElement).toBe(field);
  });

  it('are the diagram’s still after a button on a box is pressed', async () => {
    const { ids, box } = await diagram('One');
    const ground = document.querySelector<HTMLElement>('.diagram')!;
    await new Promise((shown) => requestAnimationFrame(shown));
    expect(document.activeElement).toBe(ground);
    const enter = box(ids[0]).querySelector<HTMLElement>('.corner.enter')!;
    enter.focus();
    expect(document.activeElement).toBe(enter);
    enter.click();
    expect(document.activeElement).toBe(ground);
  });
});

describe('the menu of an element', () => {
  it('comes by the pointer right after it came by a key', async () => {
    const { ids, box } = await diagram('One');
    const ground = document.querySelector<HTMLElement>('.diagram')!;
    const by = (of: EventTarget, type: string, Kind: typeof MouseEvent, button: number) =>
      of.dispatchEvent(new Kind(type, { bubbles: true, cancelable: true, button }));
    by(box(ids[0]), 'pointerdown', PointerEvent, 0);
    flushSync();
    ground.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'F10', shiftKey: true, bubbles: true }),
    );
    expect(menuState.current).toBeTruthy();
    closeMenu();
    by(box(ids[0]), 'pointerdown', PointerEvent, 2);
    by(box(ids[0]), 'contextmenu', MouseEvent, 2);
    expect(menuState.current).toBeTruthy();
    closeMenu();
  });
});

describe('the layout', () => {
  it('is made anew where an element is moved, folded, made or deleted, and not for what is written in one', async () => {
    const { project, ids, box } = await diagram('One', 'Two');
    const [one, two] = ids;
    const under = project.addChild(two, { title: 'Under Two', body: 'Sing' })!;
    flushSync();
    await tick();
    flushSync();
    const laid = vi.mocked(layout);
    const often = (does: () => void) => {
      laid.mockClear();
      does();
      flushSync();
      return laid.mock.calls.length;
    };
    const text = (project.fragment(under, 'body')!.get(0) as Y.XmlElement).get(0) as Y.XmlText;
    expect(often(() => text.insert(4, ', goddess'))).toBe(0);
    expect(project.node(under)!.words).toBe(2);
    expect(often(() => project.setTitle(one, 'Another name'))).toBe(0);
    expect(box(one).textContent).toContain('Another name');

    expect(often(() => project.setPosition(one, { x: 300, y: 80 }))).toBe(1);
    expect(box(one).style.transform).toBe('translate(250px, 65px)');
    project.checkpoint();
    expect(often(() => project.setCollapsed(two, true))).toBe(1);
    expect(box(under)).toBeNull();
    expect(often(() => project.undo())).toBe(1);
    expect(often(() => project.remove([two]))).toBe(1);
    expect(box(two)).toBeNull();
  });
});

describe('an element moved with Alt and the arrows in the diagram, and Ctrl+Z', () => {
  it.each([
    ['up', 1, 'ArrowUp', 'Two One Three'],
    ['down', 0, 'ArrowDown', 'Two One Three'],
    ['under the one before it', 1, 'ArrowRight', 'One(Two) Three'],
  ] as const)(
    'takes back the move %s and nothing else, and does it again',
    async (_, of, key, moved) => {
      const { project, ids, view } = await diagram('One', 'Two', 'Three');
      const { writeBody } = await import('$lib/project/model/blocks');
      const names = (under = PROJECT): string =>
        (project.tree().children.get(under) ?? [])
          .map((id) => `${project.node(id)!.title}${names(id) && `(${names(id)})`}`)
          .join(' ');
      const text = () => JSON.stringify(project.blocksOf(ids[0])).includes('Sing, goddess');
      project.checkpoint();
      const said = { kind: 'text' as const, text: 'Sing, goddess', marks: {} };
      const para = { kind: 'paragraph' as const, name: 'text', indent: 0, content: [said] };
      project.transact(() => writeBody(project.fragment(ids[0], 'body')!, [para]));
      project.checkpoint();
      const ground = document.querySelector<HTMLElement>('.diagram')!;
      ground.focus();
      const press = async (key: string, how: KeyboardEventInit = {}) => {
        const init = { key, bubbles: true, cancelable: true, ...how };
        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', init));
        flushSync();
        await tick();
        flushSync();
      };
      // Gone to by the keys, as they stand under each other at the right.
      await press('ArrowRight');
      for (let n = 0; n < 6 && view.chosen()[0] !== ids[of]; n++)
        await press(n < 3 ? 'ArrowUp' : 'ArrowDown');
      expect(view.chosen()).toEqual([ids[of]]);
      await press(key, { altKey: true });
      expect([names(), view.chosen()]).toEqual([moved, [ids[of]]]);
      await press('z', { ctrlKey: true });
      expect([names(), text()]).toEqual(['One Two Three', true]);
      await press('z', { ctrlKey: true, shiftKey: true });
      expect([names(), text()]).toEqual([moved, true]);
    },
  );
});
