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
const { outsideLeave, outsideOver } = await import('$lib/ui/drag.svelte');
const { newReference } = await import('$lib/references/references.svelte');
const { default: References } = await import('$lib/library/ReferenceHost.svelte');
const { default: PagesWindow } = await import('./PagesWindow.svelte');

// Nothing is over anything in jsdom.
document.elementFromPoint ??= () => null;
// A dialog in jsdom opens as an element does.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};

let shown: Record<string, unknown> | null = null;
/** The window as `main.ts` puts it up. */
function open() {
  const made = { of: 'main', shown: { project: 'p', at: PROJECT } };
  shown = mount(PagesWindow, { target: document.body, props: { made, References } });
  flushSync();
}
/** The dialog that is shown, by its name, and one of its buttons. */
const dialog = () => document.querySelector('dialog');
const button = (name: string) =>
  [...dialog()!.querySelectorAll('button')].find((b) => b.textContent!.trim() === name)!;
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
  document.body.replaceChildren();
});

it('a question that is asked in the window of the pages is shown there, and answered', async () => {
  open();
  for (const [pressed, answer] of [
    ['Choose', true],
    ['Cancel', false],
  ] as const) {
    const answered = confirm({ title: 'Another type?', confirm: 'Choose' });
    flushSync();
    expect(dialog()?.getAttribute('aria-label')).toBe('Another type?');
    button(pressed).click();
    expect(await answered).toBe(answer);
    flushSync();
    expect(dialog()).toBeNull();
  }
});

it('a new reference that a citation asks for there has its form there, and is answered as that is left', async () => {
  open();
  const made = newReference();
  flushSync();
  expect(dialog()?.getAttribute('aria-label')).toBe('New reference');
  button('Cancel').click();
  expect(await made).toBeNull();
  flushSync();
  expect(dialog()).toBeNull();
});

it('what is dragged there is named at the pointer', () => {
  open();
  outsideOver({ kind: 'files', data: ['/sea.png'], label: '1 file' }, 10, 10);
  flushSync();
  expect(document.body.textContent).toContain('1 file');
  outsideLeave();
  flushSync();
  expect(document.body.textContent).not.toContain('1 file');
});
