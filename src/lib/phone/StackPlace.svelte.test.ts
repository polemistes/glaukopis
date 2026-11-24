import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// The place is mounted and changed under it, so with the browser's Svelte.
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

const { flushSync, mount, tick, unmount } = await import('svelte');
const { Notebook } = await import('$lib/notebook/model/notebook.svelte');
const { places } = await import('./places.svelte');
const { default: StackPlace } = await import('./StackPlace.svelte');

let done = () => {};

beforeAll(() => {
  // Not in jsdom: the list measures its rows by it.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

beforeEach(() => {
  places.begin();
});

afterEach(() => {
  done();
  done = () => {};
});

function fresh() {
  const nb = new Notebook();
  nb.load(null, []);
  return nb;
}

/** The stack is gone to from the snippets, as a row's press goes, and mounted. */
function setUp(nb: InstanceType<typeof Notebook>, stack: string) {
  places.go({ at: 'stack', stack });
  const target = document.createElement('div');
  document.body.append(target);
  const place = mount(StackPlace, { target, props: { notebook: nb, id: stack } });
  flushSync();
  done = () => {
    unmount(place);
    target.remove();
  };
  const q = <E extends HTMLElement = HTMLElement>(selector: string) =>
    target.querySelector<E>(selector);
  /** The rows as they stand: a snippet by its name, a stack by [its name]. */
  const rows = () =>
    Array.from(
      target.querySelectorAll<HTMLElement>('[data-phone-row], [data-phone-stack-row]'),
    ).map((r) => {
      const title = r.querySelector('[data-phone-row-title]')!.textContent!.trim();
      return r.hasAttribute('data-phone-stack-row') ? `[${title}]` : title;
    });
  return { target, q, rows };
}

describe('a stack opened, on the phone', () => {
  it('shows its name at the top and what it holds in order: its snippets, then its stacks', () => {
    const nb = fresh();
    const [a, b, c, d] = ['Owls', 'Athena', 'Wings', 'Eyes'].map((name, i) =>
      nb.addSnippet({ name, made: `2026-11-24T10:00:0${i}.000Z` }),
    );
    const inner = nb.stack([c, d])!;
    nb.renameStack(inner, 'Parts');
    const outer = nb.stack([a, b])!;
    nb.renameStack(outer, 'Birds');
    nb.putInStack([inner], outer);
    nb.putInStack([a], outer);
    const { q, rows } = setUp(nb, outer);
    expect(q('[data-phone-bar] h1')!.textContent).toBe('Birds');
    expect(rows()).toEqual(['Athena', 'Owls', '[Parts]']);
    expect(q(`[data-phone-stack-row="${inner}"] [data-phone-row-count]`)!.textContent!.trim()).toBe(
      '2 snippets',
    );
  });

  it('calls a stack with no name a stack', () => {
    const nb = fresh();
    const stack = nb.stack([nb.addSnippet({ name: 'Owls' })])!;
    const { q } = setUp(nb, stack);
    expect(q('[data-phone-bar] h1')!.textContent).toBe('Stack');
  });

  it('opens a snippet where its row is pressed, and Back leads to the stack', () => {
    const nb = fresh();
    const owls = nb.addSnippet({ name: 'Owls' });
    const stack = nb.stack([owls])!;
    const { q } = setUp(nb, stack);
    q(`[data-phone-row="${owls}"]`)!.click();
    expect(places.current).toEqual({ at: 'note', snippet: owls });
    places.back();
    expect(places.current).toEqual({ at: 'stack', stack });
    places.back();
    expect(places.current).toEqual({ at: 'notes' });
  });

  it('opens a stack in it where its row is pressed, and Back leads out of each in turn', () => {
    const nb = fresh();
    const [a, b] = ['Owls', 'Wings'].map((name) => nb.addSnippet({ name }));
    const inner = nb.stack([b])!;
    const outer = nb.stack([a, inner])!;
    const { q } = setUp(nb, outer);
    q(`[data-phone-stack-row="${inner}"]`)!.click();
    expect(places.current).toEqual({ at: 'stack', stack: inner });
    places.back();
    expect(places.current).toEqual({ at: 'stack', stack: outer });
    places.back();
    expect(places.current).toEqual({ at: 'notes' });
  });

  it('says nothing is in a stack that holds nothing', () => {
    const nb = fresh();
    const owls = nb.addSnippet({ name: 'Owls' });
    const stack = nb.stack([owls])!;
    nb.takeOut([owls], null);
    const { q } = setUp(nb, stack);
    expect(q('[data-phone-empty]')!.dataset.phoneEmpty).toBe('stack-empty');
    expect(q('[data-phone-empty]')!.textContent).toContain('Nothing in this stack');
  });

  it('shows what is put in it while it is open, and what is taken out', () => {
    const nb = fresh();
    const [a, b] = ['Owls', 'Wings'].map((name, i) =>
      nb.addSnippet({ name, made: `2026-11-24T10:00:0${i}.000Z` }),
    );
    const stack = nb.stack([a])!;
    const { rows } = setUp(nb, stack);
    expect(rows()).toEqual(['Owls']);
    nb.putInStack([b], stack);
    flushSync();
    expect(rows()).toEqual(['Owls', 'Wings']);
    nb.takeOut([a], null);
    flushSync();
    expect(rows()).toEqual(['Wings']);
  });

  it('goes back where the stack is gone, once, and leaves the snippets', async () => {
    const nb = fresh();
    const stack = nb.stack([nb.addSnippet({ name: 'Owls' })])!;
    setUp(nb, stack);
    const before = places.depth;
    nb.takeApart(stack);
    flushSync();
    await tick();
    expect(places.current).toEqual({ at: 'notes' });
    expect(places.depth).toBe(before - 1);
  });

  it('draws only the rows in view of a stack of a thousand', () => {
    const nb = fresh();
    const ids = Array.from({ length: 1000 }, (_, i) =>
      nb.addSnippet({ name: `s${i}`, made: `2026-11-24T10:00:00.${String(i).padStart(3, '0')}Z` }),
    );
    const stack = nb.stack(ids)!;
    const { q, rows } = setUp(nb, stack);
    expect(nb.stacks.get(stack)!.count).toBe(1000);
    expect(rows().length).toBeGreaterThan(0);
    expect(rows().length).toBeLessThan(40);
    expect(q('[data-phone-rows]')).not.toBeNull();
  });
});
