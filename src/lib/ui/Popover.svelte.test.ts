import { afterEach, describe, expect, it, vi } from 'vitest';

// Mounted and followed, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
  },
);

const { createRawSnippet, flushSync, mount, unmount } = await import('svelte');
const { default: Popover } = await import('./Popover.svelte');

let shown: Record<string, unknown> | null = null;
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
});

/** An open popover with a field that is being written in, and what is told, in the order it is. */
function writing() {
  const told: string[] = [];
  shown = mount(Popover, {
    target: document.body,
    props: {
      open: true,
      anchor: document.body,
      onclose: () => told.push('closed'),
      children: createRawSnippet(() => ({ render: () => '<input />' })),
    },
  });
  flushSync();
  const field = document.querySelector<HTMLInputElement>('.popover input')!;
  field.onblur = () => told.push('field left');
  field.focus();
  return { told, field };
}

describe('a popover with a field that is being written in', () => {
  it('has the field left before it closes by a press beside it', () => {
    const { told } = writing();
    document.querySelector('.backdrop')!.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(told).toEqual(['field left', 'closed']);
  });

  it('has the field left before it closes by Escape', () => {
    const { told, field } = writing();
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(told).toEqual(['field left', 'closed']);
  });
});
