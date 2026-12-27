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

const key = (at: Element, init: KeyboardEventInit) => {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  at.dispatchEvent(event);
  return event;
};
/** Shift+Tab as it arrives under X. */
const back = { key: 'Unidentified', code: 'Tab', shiftKey: true };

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

describe('the keyboard in a popover', () => {
  /** A button, and the popover that it opened, with two buttons in it. */
  function opened() {
    const opener = document.body.appendChild(document.createElement('button'));
    opener.focus();
    const told: string[] = [];
    shown = mount(Popover, {
      target: document.body,
      props: {
        open: true,
        anchor: opener,
        onclose: () => {
          told.push('closed');
          void unmount(shown!);
          shown = null;
        },
        children: createRawSnippet(() => ({
          render: () =>
            '<p><button id="one"></button><button disabled></button><a id="two" href="#x">x</a></p>',
        })),
      },
    });
    flushSync();
    return { opener, told, of: (id: string) => document.getElementById(id)! };
  }

  it('goes into it as it is opened by a button', async () => {
    const { of } = opened();
    await vi.waitFor(() => expect(document.activeElement).toBe(of('one')));
  });

  it('goes round in it by Tab, and never to what lies behind', () => {
    const { of } = opened();
    of('two').focus();
    expect(key(of('two'), { key: 'Tab', code: 'Tab' }).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(of('one'));
    key(of('one'), back);
    expect(document.activeElement).toBe(of('two'));
    // In between, Tab does what it does by itself.
    expect(key(of('two'), back).defaultPrevented).toBe(false);
  });

  it('goes into it by Tab from a text that kept the cursor', () => {
    const { opener, of } = opened();
    expect(document.activeElement).toBe(opener);
    key(opener, { key: 'Tab', code: 'Tab' });
    expect(document.activeElement).toBe(of('one'));
  });

  it('comes back to where it was as it is left by Escape', async () => {
    const { opener, told, of } = opened();
    of('one').focus();
    key(of('one'), { key: 'Escape' });
    expect(told).toEqual(['closed']);
    await vi.waitFor(() => expect(document.activeElement).toBe(opener));
  });
});
