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

describe('A press beside the dialog', () => {
  const beside = (onbeside?: (() => void) | null) => {
    const onclose = vi.fn();
    shown = mount(Dialog, {
      target: document.body,
      props: {
        open: true,
        title: 'Read',
        onclose,
        ...(onbeside === undefined ? {} : { onbeside }),
        children: createRawSnippet(() => ({ render: () => '<p>12 of 400 pages</p>' })),
      },
    });
    flushSync();
    const dialog = document.querySelector('dialog')!;
    dialog.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return { onclose, dialog };
  };

  it('closes it as its cross does, unless it is said to do something else', () => {
    expect(beside().onclose).toHaveBeenCalledOnce();
    void unmount(shown!);
    const other = vi.fn();
    expect(beside(other).onclose).not.toHaveBeenCalled();
    expect(other).toHaveBeenCalledOnce();
  });

  it('does nothing where a scan is being read, which Escape still stops', () => {
    const { onclose, dialog } = beside(null);
    expect(onclose).not.toHaveBeenCalled();
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(onclose).toHaveBeenCalledOnce();
  });
});
