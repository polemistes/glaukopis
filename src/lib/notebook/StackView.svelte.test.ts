import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from './tree/snippets.svelte';

// The stack is mounted and changed under it, so with the browser's Svelte:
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
// A small picture of the store is asked of the Rust side: here it is none.
vi.mock('$lib/figures/pictures.svelte', () => ({
  pictures: { of: () => ({ url: null, state: 'absent' }) },
}));

/** jsdom measures nothing: the list is as high as it says, and told so once. */
vi.stubGlobal(
  'ResizeObserver',
  class {
    #seen: () => void;
    constructor(seen: () => void) {
      this.#seen = seen;
    }
    observe() {
      this.#seen();
    }
    disconnect() {}
  },
);

const { flushSync, mount, unmount } = await import('svelte');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { SnippetSelection } = await import('./page.svelte');
const { default: StackView } = await import('./StackView.svelte');

type NotebookType = InstanceType<typeof SnippetTree>;

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
});

function setUp(nb: NotebookType, id: string) {
  const target = document.body.appendChild(document.createElement('div'));
  const state = $state({ stack: id });
  const went: string[] = [];
  const view = mount(StackView, {
    target,
    props: {
      notebook: nb,
      get stack() {
        return nb.stacks.get(state.stack)!;
      },
      selection: new SnippetSelection(),
      onopenstack: (to: string) => {
        went.push(to);
        state.stack = to;
      },
      onbox: () => went.push('box'),
    },
  });
  flushSync();
  done = () => {
    unmount(view);
    target.remove();
  };
  return { target, went, state };
}

describe('a stack opened alone', () => {
  it('shows the path to it, its name and count, and what it holds in its order, its stacks as rows', () => {
    const nb = treeKeptNowhere();
    const box = nb.addBox('Homer');
    const a = nb.addSnippet({ name: 'A', box });
    const b = nb.addSnippet({ name: 'B', box });
    const c = nb.addSnippet({ name: 'C', box });
    const inner = nb.stack([c])!;
    nb.renameStack(inner, 'Book 2');
    const outer = nb.stack([a, b, inner])!;
    nb.renameStack(outer, 'Iliad');
    const s = setUp(nb, outer);
    expect(s.target.querySelector('[data-path-box]')!.textContent).toBe('Homer');
    expect(s.target.querySelector<HTMLInputElement>('[data-stack-name]')!.value).toBe('Iliad');
    expect(s.target.querySelector('[data-stack-view-count]')!.textContent).toBe('3 snippets');
    const rows = Array.from(
      s.target.querySelectorAll<HTMLElement>('[data-note], [data-stack-row]'),
    );
    expect(rows.map((r) => r.dataset.note ?? r.dataset.stackRow)).toEqual([a, b, inner]);
    // A stack in it is opened alone by two presses, and has no fold of its own here.
    const row = s.target.querySelector<HTMLElement>(`[data-stack-row="${inner}"]`)!;
    expect(row.querySelector('[data-stack-toggle]')).toBeNull();
    row.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    flushSync();
    expect(s.went).toEqual([inner]);
    // There the path holds the stack it lies in, pressed to go back to it.
    const up = s.target.querySelector<HTMLElement>(`[data-path-stack="${outer}"]`)!;
    expect(up.textContent).toBe('Iliad');
    up.click();
    expect(s.went).toEqual([inner, outer]);
  });

  it('is renamed in place, and left by Back or Escape for the stack it lies in, else its box', () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet({ name: 'A' });
    const inner = nb.stack([a])!;
    const outer = nb.stack([inner])!;
    const s = setUp(nb, inner);
    const field = s.target.querySelector<HTMLInputElement>('[data-stack-name]')!;
    expect(field.placeholder).toBe('Stack');
    field.dispatchEvent(new FocusEvent('focus'));
    field.value = 'Pages';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    flushSync();
    expect(nb.stacks.get(inner)!.name).toBe('Pages');
    s.target
      .querySelector('[data-stack-view]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    flushSync();
    expect(s.went).toEqual([outer]);
    s.target.querySelector<HTMLElement>('[data-stack-back]')!.click();
    flushSync();
    expect(s.went).toEqual([outer, 'box']);
  });

  it('draws only the rows in view of a stack of a thousand', () => {
    const nb = treeKeptNowhere();
    const ids = nb.transact(() =>
      Array.from({ length: 1000 }, (_, i) => nb.addSnippet({ name: `Page ${i + 1}` })),
    );
    const stack = nb.stack(ids)!;
    const s = setUp(nb, stack);
    const drawn = s.target.querySelectorAll('[data-note]').length;
    expect(drawn).toBeGreaterThan(4);
    expect(drawn).toBeLessThan(40);
    expect(s.target.querySelector('[data-stack-view-count]')!.textContent).toBe('1,000 snippets');
  });
});
