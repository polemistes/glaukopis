import { afterEach, expect, it, vi } from 'vitest';

// The window is mounted and read, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
let words: Record<string, string[]> = {};
vi.mock('$lib/api/spelling', async (original) => ({
  ...(await original<typeof import('$lib/api/spelling')>()),
  spellingWords: vi.fn(async () => words),
}));

const { flushSync, mount, unmount } = await import('svelte');
const { languages } = await import('$lib/i18n');
const { default: OwnWordsDialog } = await import('./OwnWordsDialog.svelte');

HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.removeAttribute('open');
};

let shown: Record<string, unknown> | null = null;
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
  languages.newTexts = 'en-US';
});

/** The language whose words it opens on. */
async function opensOn(): Promise<string> {
  shown = mount(OwnWordsDialog, { target: document.body, props: { onclose: () => {} } });
  const list = await vi.waitFor(() => {
    flushSync();
    const found = document.querySelector<HTMLElement>('[data-words]')?.dataset.words;
    if (!found) throw new Error('not read yet');
    return found;
  });
  return list;
}

it('opens on the language of new texts, and on the first that has words where any has', async () => {
  languages.newTexts = 'grc';
  words = {};
  expect(await opensOn()).toBe('grc');
  void unmount(shown!);
  words = { nb: ['klang'] };
  expect(await opensOn()).toBe('nb');
});
