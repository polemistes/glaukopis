import { afterEach, describe, expect, it, vi } from 'vitest';

// Mounted and followed, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};

const { createRawSnippet, flushSync, mount, unmount } = await import('svelte');
const { default: Dialog } = await import('./Dialog.svelte');

let shown: Record<string, unknown> | null = null;
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
});

describe('Escape in a field to search in', () => {
  it('closes the dialog where nothing is written there, and is left to the field where something is', () => {
    const onclose = vi.fn();
    shown = mount(Dialog, {
      target: document.body,
      props: {
        open: true,
        title: 'Choose',
        onclose,
        children: createRawSnippet(() => ({ render: () => '<input type="search" />' })),
      },
    });
    flushSync();
    const field = document.querySelector<HTMLInputElement>('dialog input')!;
    const escape = () => {
      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      field.dispatchEvent(event);
      return event.defaultPrevented;
    };
    field.value = 'Homer';
    expect(escape()).toBe(false);
    expect(onclose).not.toHaveBeenCalled();
    field.value = '';
    expect(escape()).toBe(true);
    expect(onclose).toHaveBeenCalledOnce();
  });
});
