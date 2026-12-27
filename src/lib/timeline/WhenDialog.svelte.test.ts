import { afterEach, describe, expect, it, vi } from 'vitest';

// The dialog is mounted and written in, so with the browser's Svelte: see `Outline.svelte.test.ts`.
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
// jsdom has dialogs, but opens none over the page.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};

const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { default: WhenDialog } = await import('./WhenDialog.svelte');

let done = () => {};
afterEach(() => {
  done();
  document.body.innerHTML = '';
});

describe('the time stamp of an element', () => {
  it('is saved by Enter where Save can be pressed, and a span without its end is not', () => {
    const p = new Project(null);
    p.begin('Wars');
    const war = p.addChild(PROJECT, { title: 'The war' })!;
    const onclose = vi.fn();
    const dialog = mount(WhenDialog, {
      target: document.body,
      props: { project: p, id: war, onclose },
    });
    done = () => void unmount(dialog);
    flushSync();
    const save = () =>
      document.querySelector<HTMLButtonElement>('footer button.primary:not(:disabled)');
    /** Writes in a field, and presses Enter there. */
    const write = (nth: number, value: string) => {
      const field = document.querySelectorAll<HTMLInputElement>('.end input:not([type])')[nth];
      field.value = value;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      flushSync();
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      flushSync();
    };
    [...document.querySelectorAll('button')]
      .find((b) => b.textContent!.trim() === 'Over a span')!
      .click();
    flushSync();
    expect([...document.querySelectorAll('.end')].map((e) => e.textContent!.trim())).toEqual([
      expect.stringMatching(/^From\b/),
      expect.stringMatching(/^To\b/),
    ]);
    write(0, '431 BC');
    expect([save(), p.node(war)!.when, onclose.mock.calls.length]).toEqual([null, null, 0]);
    write(2, '404 BC');
    expect(p.node(war)!.when).toEqual({ start: { at: '431 BC' }, end: { at: '404 BC' } });
    expect(onclose).toHaveBeenCalledOnce();
  });
});
