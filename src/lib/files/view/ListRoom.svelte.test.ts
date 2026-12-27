import { afterEach, describe, expect, it, vi } from 'vitest';

// Mounted and followed, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const { createRawSnippet, flushSync, mount, tick, unmount } = await import('svelte');
const { default: ListRoom } = await import('./ListRoom.svelte');

let shown: Record<string, unknown> | null = null;
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
  document.body.innerHTML = '';
});

const drawn = (html: string) => createRawSnippet(() => ({ render: () => html }));

/** A room with a list, and beside it what is pressed to read a file, or the file. */
function room() {
  const onback = vi.fn();
  const props = $state({
    label: 'Files',
    chosen: true,
    reading: false,
    bar: drawn('<input type="search" />'),
    rows: drawn('<div role="listbox" tabindex="0">A file</div>'),
    about: drawn('<button>View</button>'),
    onback,
  });
  shown = mount(ListRoom, { target: document.body, props });
  // There is room for the list beside the file.
  Object.defineProperty(document.querySelector('.under'), 'offsetHeight', { value: 400 });
  flushSync();
  return { props, onback };
}

const escape = (at: Element) =>
  at.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
  );

describe('a file read beside the list', () => {
  it('is left by Escape in the list, and Escape does nothing where none is read', () => {
    const { props, onback } = room();
    const list = document.querySelector('[role="listbox"]')!;
    escape(list);
    expect(onback).not.toHaveBeenCalled();
    props.reading = true;
    flushSync();
    escape(list);
    expect(onback).toHaveBeenCalledOnce();
  });

  it('leaves the focus on the list where what was pressed went away', async () => {
    const { props } = room();
    document.querySelector('button')!.focus();
    document.querySelector('button')!.remove();
    props.reading = true;
    flushSync();
    await tick();
    expect(document.activeElement).toBe(document.querySelector('[role="listbox"]'));
  });
});
