import { afterEach, expect, it, vi } from 'vitest';

// Mounted and followed, so with the browser's Svelte: the tests otherwise run
// with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../../node_modules/svelte/src/reactivity/index-client.js'),
);
// The document is being opened all the while: what the window puts up itself is there already.
vi.mock('./opener', () => ({
  pagesOpener: { turn: async () => () => {}, open: () => new Promise(() => {}) },
}));

const { flushSync, mount, unmount } = await import('svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { confirm } = await import('$lib/ui/confirm.svelte');
const { default: PagesWindow } = await import('./PagesWindow.svelte');

// A dialog in jsdom opens as an element does.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};

let shown: Record<string, unknown> | null = null;
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
  document.body.replaceChildren();
});

it('a question that is asked in the window of the pages is shown there, and answered', async () => {
  const made = { of: 'main', shown: { project: 'p', at: PROJECT } };
  shown = mount(PagesWindow, { target: document.body, props: { made } });
  flushSync();
  for (const [button, answer] of [
    ['Choose', true],
    ['Cancel', false],
  ] as const) {
    const answered = confirm({ title: 'Another type?', confirm: 'Choose' });
    flushSync();
    const question = document.querySelector('dialog');
    expect(question?.getAttribute('aria-label')).toBe('Another type?');
    const buttons = [...question!.querySelectorAll('button')];
    buttons.find((b) => b.textContent!.trim() === button)!.click();
    expect(await answered).toBe(answer);
    flushSync();
    expect(document.querySelector('dialog')).toBeNull();
  }
});
