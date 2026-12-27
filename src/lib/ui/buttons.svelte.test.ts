import { afterEach, describe, expect, it, vi } from 'vitest';

// Mounted and followed, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

const { createRawSnippet, flushSync, mount, tick, unmount } = await import('svelte');
const { default: Segmented } = await import('./Segmented.svelte');
const { default: IconButton } = await import('./IconButton.svelte');

let shown: Record<string, unknown>[] = [];
afterEach(() => {
  for (const one of shown) void unmount(one);
  shown = [];
  document.body.replaceChildren();
});

const press = (key: string) =>
  document.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );

describe('one of several to choose, by the keys', () => {
  it('takes the focus along to the one that is chosen', async () => {
    const onchange = vi.fn();
    shown.push(
      mount(Segmented, {
        target: document.body,
        props: {
          value: 'a',
          label: 'Letters',
          options: ['a', 'b', 'c'].map((value) => ({ value, label: value })),
          onchange,
        },
      }),
    );
    flushSync();
    const at = () => document.activeElement!.textContent!.trim();
    document.querySelector<HTMLElement>('[role="radio"]')!.focus();
    press('ArrowRight');
    await tick();
    expect(at()).toBe('b');
    press('End');
    await tick();
    expect(at()).toBe('c');
    press('ArrowDown');
    await tick();
    expect(at()).toBe('a');
    expect(onchange.mock.calls.flat()).toEqual(['b', 'c', 'a']);
  });
});

describe('a button that is only a sign', () => {
  const children = createRawSnippet(() => ({ render: () => '<i></i>' }));
  const pressed = (active?: boolean) => {
    shown.push(
      mount(IconButton, { target: document.body, props: { label: 'x', active, children } }),
    );
    flushSync();
    return [...document.querySelectorAll('button')].pop()!.getAttribute('aria-pressed');
  };
  it('says whether it is pressed only where it turns something on and off', () => {
    expect([pressed(), pressed(false), pressed(true)]).toEqual([null, 'false', 'true']);
  });
});
