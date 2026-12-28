import { afterEach, describe, expect, it, vi } from 'vitest';

// The outline is mounted and pressed, so with the browser's Svelte: the tests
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
// jsdom has no place to scroll to.
Element.prototype.scrollIntoView = () => {};

const { flushSync, mount, unmount } = await import('svelte');
const { Folding } = await import('$lib/opened/folding.svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { menuState } = await import('$lib/ui/menu.svelte');
const { default: Outline } = await import('./Outline.svelte');
const { outlineItems } = await import('./outline');

let shown: Record<string, unknown> | null = null;
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
  document.body.innerHTML = '';
});

/** An outline of A with a1 and a2 under it, B and C; what is gone to is told to `ongo`. */
function outline() {
  const project = new Project(null);
  project.begin('Book');
  const add = (title: string, under = PROJECT) => project.addChild(under, { title })!;
  const a = add('A');
  const [a1, a2] = [add('a1', a), add('a2', a)];
  const [b, c] = [add('B'), add('C')];
  const [ongo, ontext] = [vi.fn(), vi.fn()];
  const folding = new Folding();
  shown = mount(Outline, {
    target: document.body,
    props: {
      project,
      at: PROJECT,
      documentAt: PROJECT,
      get items() {
        return outlineItems(project, PROJECT, folding);
      },
      current: null,
      ongo,
      ontext,
      onclose: () => {},
    },
  });
  flushSync();
  const row = (id: string) => document.querySelector<HTMLElement>(`[data-outline="${id}"]`)!;
  const press = (id: string, keys: MouseEventInit = {}, kind = 'click') => {
    row(id).dispatchEvent(new MouseEvent(kind, { bubbles: true, cancelable: true, ...keys }));
    flushSync();
  };
  const key = (id: string, name: string, keys: KeyboardEventInit = {}) => {
    row(id).dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...keys }),
    );
    flushSync();
  };
  const selected = () =>
    [...document.querySelectorAll<HTMLElement>('[data-outline].selected')].map(
      (el) => project.node(el.dataset.outline!)!.title,
    );
  return { project, ids: { a, a1, a2, b, c }, ongo, ontext, press, key, selected };
}

describe('one element in the outline', () => {
  const items = () => (menuState.current?.items ?? []).filter((item) => 'label' in item);
  const labels = () => items().map((item) => item.label);

  it('has its menu by a right click and by the key, and one that is added is gone to in the text', () => {
    const { project, ids, ontext, press, key, selected } = outline();
    press(ids.a1, { ctrlKey: true });
    press(ids.b, {}, 'contextmenu');
    expect(selected()).toEqual([]);
    const all = labels();
    expect(all).toEqual(expect.arrayContaining(['Write its text', 'Set as', 'Status', 'Copy to']));
    key(ids.b, 'F10', { shiftKey: true });
    expect(labels()).toEqual(all);
    const add = items().find((item) => item.label === 'Add child element');
    (add as { action: () => void }).action();
    expect(ontext).toHaveBeenCalledWith(project.tree().children.get(ids.b)![0]);
  });
});

describe('several elements selected in the outline', () => {
  it('are taken one by one with Ctrl, all between with Shift, and let go of by a click or Escape', () => {
    const { ids, ongo, press, key, selected } = outline();
    press(ids.a1, { ctrlKey: true });
    press(ids.c, { ctrlKey: true });
    expect(selected()).toEqual(['a1', 'C']);
    press(ids.a1, { ctrlKey: true });
    expect(selected()).toEqual(['C']);
    expect(ongo).not.toHaveBeenCalled();
    // From the one that was gone to last.
    press(ids.b);
    expect([selected(), ongo.mock.lastCall]).toEqual([[], [ids.b]]);
    press(ids.a1, { shiftKey: true });
    expect(selected()).toEqual(['a1', 'a2', 'B']);
    press(ids.c, { shiftKey: true });
    expect(selected()).toEqual(['B', 'C']);
    key(ids.c, 'Escape');
    expect(selected()).toEqual([]);
  });

  it('are taken with Shift and the arrows, and let go of with the arrows alone', () => {
    const { ids, key, selected } = outline();
    key(ids.a1, 'ArrowDown', { shiftKey: true });
    key(ids.a2, 'ArrowDown', { shiftKey: true });
    expect(selected()).toEqual(['a1', 'a2', 'B']);
    key(ids.b, 'ArrowUp', { shiftKey: true });
    expect(selected()).toEqual(['a1', 'a2']);
    key(ids.a2, 'ArrowDown');
    expect(selected()).toEqual([]);
  });

  it('have the menu of the diagram, for all of them, and go together', () => {
    const { project, ids, press, key, selected } = outline();
    press(ids.a2, { ctrlKey: true });
    press(ids.b, { ctrlKey: true });
    press(ids.b, {}, 'contextmenu');
    const labels =
      menuState.current?.items?.flatMap((item) => ('label' in item ? [item.label] : [])) ?? [];
    expect(labels).toEqual(expect.arrayContaining(['Status', 'Cut', 'Copy', 'Move to', 'Delete']));
    const status = menuState.current?.items?.find(
      (item) => 'label' in item && item.label === 'Status',
    );
    const done = (status as { items: { label: string; action: () => void }[] }).items;
    done.find((item) => item.label === 'Done')!.action();
    expect([ids.a2, ids.b, ids.c].map((id) => project.node(id)!.status)).toEqual([
      'done',
      'done',
      null,
    ]);
    key(ids.b, 'Delete');
    expect([project.node(ids.a2), project.node(ids.b)]).toEqual([undefined, undefined]);
    expect(selected()).toEqual([]);
    project.undo();
    expect(project.node(ids.b)?.title).toBe('B');
  });
});

describe('an element moved with Alt and the arrows in the outline, and Ctrl+Z', () => {
  it.each([
    ['up', 'b', 'ArrowUp', 'B A(a1 a2) C'],
    ['down', 'a', 'ArrowDown', 'B A(a1 a2) C'],
    ['under the one before it', 'c', 'ArrowRight', 'A(a1 a2) B(C)'],
    ['out of the one it is under', 'a1', 'ArrowLeft', 'A(a2) a1 B C'],
  ] as const)(
    'takes back the move %s and nothing else, and does it again',
    async (_, of, key, moved) => {
      const { tick } = await import('svelte');
      const { shortcuts } = await import('$lib/shell/keys.svelte');
      const { project, ids } = outline();
      const names = (under = PROJECT): string =>
        (project.tree().children.get(under) ?? [])
          .map((id) => `${project.node(id)!.title}${names(id) && `(${names(id)})`}`)
          .join(' ');
      const text = () => JSON.stringify(project.blocksOf(ids.a)).includes('Sing, goddess');
      const { writeBody } = await import('$lib/project/model/blocks');
      project.checkpoint();
      const said = { kind: 'text' as const, text: 'Sing, goddess', marks: {} };
      const para = { kind: 'paragraph' as const, name: 'text', indent: 0, content: [said] };
      project.transact(() => writeBody(project.fragment(ids.a, 'body')!, [para]));
      project.checkpoint();
      // What the outline does not take comes to the window, which gives it to the document (`ProjectView`).
      const unbind = shortcuts.bind({ undo: () => project.undo(), redo: () => project.redo() });
      const inWindow = (event: KeyboardEvent) => void shortcuts.handle(event);
      window.addEventListener('keydown', inWindow);
      const press = async (key: string, how: KeyboardEventInit) => {
        const init = { key, bubbles: true, cancelable: true, ...how };
        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', init));
        flushSync();
        await tick();
        flushSync();
        await tick();
      };
      const focused = () => (document.activeElement as HTMLElement).dataset.outline;
      document.querySelector<HTMLElement>(`[data-outline="${ids[of]}"]`)!.focus();
      try {
        await press(key, { altKey: true });
        expect([names(), focused()]).toEqual([moved, ids[of]]);
        await press('z', { ctrlKey: true });
        expect([names(), text()]).toEqual(['A(a1 a2) B C', true]);
        await press('z', { ctrlKey: true, shiftKey: true });
        expect([names(), text()]).toEqual([moved, true]);
      } finally {
        window.removeEventListener('keydown', inWindow);
        unbind();
      }
    },
  );
});
