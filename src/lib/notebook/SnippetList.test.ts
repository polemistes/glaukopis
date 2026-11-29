import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from './tree/snippets.svelte';

// The list is mounted and its selection changed under it, so with the
// browser's Svelte: the tests otherwise run with the server's, in which
// nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
// A small picture of the store is asked of the Rust side: here it is none.
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);
vi.mock('$lib/figures/pictures.svelte', () => ({
  pictures: { of: () => ({ url: null, state: 'absent' }) },
}));

const { flushSync, mount, unmount } = await import('svelte');
const { SvelteSet } = await import('svelte/reactivity');
const { listRows } = await import('./list-rows');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { SnippetSelection } = await import('./page.svelte');
const { default: SnippetList } = await import('./SnippetList.svelte');

/** jsdom measures nothing: the list is as high as it says, and told so once. */
class Resizes {
  #seen: () => void;
  constructor(seen: () => void) {
    this.#seen = seen;
  }
  observe() {
    this.#seen();
  }
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', Resizes);

let done = () => {};

afterEach(() => {
  done();
  done = () => {};
});

function setUp(notebook: InstanceType<typeof SnippetTree>, height = 600, flat = false) {
  const target = document.createElement('div');
  document.body.append(target);
  const selection = new SnippetSelection();
  const deleted: string[][] = [];
  const opened: string[] = [];
  const openedAlone: string[] = [];
  const open = new SvelteSet<string>();
  const list = mount(SnippetList, {
    target,
    props: {
      get rows() {
        return listRows(notebook, notebook.list, { flat, box: null, open });
      },
      selection,
      ondelete: (ids: string[]) => deleted.push(ids),
      onopen: (id: string) => opened.push(id),
      onopenstack: (id: string) => openedAlone.push(id),
      ontoggle: (id: string, now: boolean) => (now ? open.add(id) : open.delete(id)),
    },
  });
  const box = target.querySelector<HTMLElement>('[data-notes]')!;
  Object.defineProperty(box, 'clientHeight', { value: height, configurable: true });
  flushSync();
  done = () => {
    unmount(list);
    target.remove();
  };
  const rows = () => Array.from(target.querySelectorAll<HTMLElement>('[data-note]'));
  const key = (key: string, init: KeyboardEventInit = {}) => {
    box.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
    flushSync();
  };
  const press = (row: HTMLElement, init: PointerEventInit = {}) => {
    row.dispatchEvent(new PointerEvent('pointerdown', { button: 0, bubbles: true, ...init }));
    flushSync();
  };
  const stackRows = () => Array.from(target.querySelectorAll<HTMLElement>('[data-stack-row]'));
  return { target, selection, rows, stackRows, key, press, deleted, opened, openedAlone };
}

describe('the list of snippets', () => {
  it('shows each snippet by its name, else how it begins, else as an empty snippet, newest first', () => {
    const nb = treeKeptNowhere();
    const words = nb.addSnippet({ made: '2026-11-13T10:00:00Z' });
    nb.addText(words, 'Grey-eyed Athena.');
    nb.addSnippet({ made: '2026-11-14T10:00:00Z' });
    nb.addSnippet({ name: 'Owls', made: '2026-11-15T10:00:00Z' });
    const { rows } = setUp(nb);
    const titles = rows().map((r) => r.querySelector('.title')!.textContent);
    expect(titles).toEqual(['Owls', 'Empty snippet', 'Grey-eyed Athena.']);
    expect(rows()[1].querySelector('.title')!.classList.contains('empty')).toBe(true);
    expect(rows()[0].querySelector('.day')!.textContent).toMatch(/2026/);
  });

  it('chooses by a press and the keys, selects more with Ctrl and Shift, and deletes what is selected', () => {
    const nb = treeKeptNowhere();
    const ids = [1, 2, 3, 4].map((n) =>
      nb.addSnippet({ name: `Note ${n}`, made: `2026-11-1${n}T10:00:00Z` }),
    );
    const newest = [...ids].reverse();
    const { rows, press, key, selection, deleted, opened, target } = setUp(nb);
    press(rows()[1]);
    expect(selection.ids).toEqual([newest[1]]);
    expect(rows()[1].getAttribute('aria-selected')).toBe('true');
    key('ArrowDown');
    expect(selection.ids).toEqual([newest[2]]);
    key('Home');
    expect(selection.ids).toEqual([newest[0]]);
    key('Enter');
    expect(opened).toEqual([newest[0]]);
    press(rows()[2], { shiftKey: true });
    expect(selection.ids).toEqual(newest.slice(0, 3));
    press(rows()[1], { ctrlKey: true });
    expect([...selection.ids].sort()).toEqual([newest[0], newest[2]].sort());
    key('Delete');
    expect(deleted).toEqual([[newest[0], newest[2]]]);
    expect(target.querySelectorAll('[aria-selected="true"]')).toHaveLength(2);
  });

  it('draws only the rows in view of a long list', () => {
    const nb = treeKeptNowhere();
    nb.transact(() => {
      for (let i = 0; i < 2000; i++)
        nb.addSnippet({
          name: `Note ${i}`,
          made: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(),
        });
    });
    const { rows } = setUp(nb, 300);
    expect(rows().length).toBeGreaterThan(4);
    expect(rows().length).toBeLessThan(30);
  });

  it('shows a stack as a row with its name and count, opened and closed where it stands, what it holds set in', () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet({ name: 'A', made: '2026-11-11T10:00:00Z' });
    const b = nb.addSnippet({ name: 'B', made: '2026-11-12T10:00:00Z' });
    const loose = nb.addSnippet({ name: 'Loose', made: '2026-11-13T10:00:00Z' });
    const stack = nb.stack([a, b])!;
    nb.renameStack(stack, 'Owls');
    const s = setUp(nb);
    // The stack is the newest, made last: on top, closed; the snippets in it are not rows.
    expect(s.stackRows().map((r) => r.querySelector('.title')!.textContent)).toEqual(['Owls']);
    expect(s.stackRows()[0].querySelector('[data-stack-count]')!.textContent).toBe('2 snippets');
    expect(s.rows().map((r) => r.dataset.note)).toEqual([loose]);
    s.stackRows()[0].querySelector<HTMLElement>('[data-stack-toggle]')!.click();
    flushSync();
    expect(s.rows().map((r) => r.dataset.note)).toEqual([a, b, loose]);
    expect(s.rows()[0].dataset.depth).toBe('1');
    // Selected as a snippet is, closed by the arrow left, opened alone by Enter.
    s.press(s.stackRows()[0]);
    expect(s.selection.ids).toEqual([stack]);
    s.key('ArrowLeft');
    expect(s.rows().map((r) => r.dataset.note)).toEqual([loose]);
    s.key('ArrowRight');
    expect(s.rows()).toHaveLength(3);
    s.press(s.rows()[1], { shiftKey: true });
    expect(s.selection.ids).toEqual([stack, a, b]);
    s.press(s.stackRows()[0]);
    s.stackRows()[0].click();
    flushSync();
    s.key('Enter');
    expect(s.openedAlone).toEqual([stack]);
    expect(s.opened).toEqual([]);
  });

  it('is flat where it is searched or filtered, each snippet saying the stack it lies in', () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet({ name: 'A', made: '2026-11-11T10:00:00Z' });
    nb.addSnippet({ name: 'Loose', made: '2026-11-13T10:00:00Z' });
    const stack = nb.stack([a])!;
    nb.renameStack(stack, 'Owls');
    const s = setUp(nb, 600, true);
    expect(s.stackRows()).toHaveLength(0);
    expect(s.rows()).toHaveLength(2);
    const inStack = s.rows().map((r) => r.querySelector('[data-in-stack]')?.textContent ?? '');
    expect(inStack).toEqual(['', 'In Owls']);
  });
});
