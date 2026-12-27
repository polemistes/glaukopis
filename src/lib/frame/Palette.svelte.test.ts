import { afterEach, expect, it, vi } from 'vitest';

// The palette is mounted, and what is over it followed: with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

const { flushSync, mount, tick, unmount } = await import('svelte');
const { shortcuts } = await import('$lib/shell/keys.svelte');
const { t } = await import('$lib/i18n');
const { default: Palette } = await import('./Palette.svelte');

HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.removeAttribute('open');
};

let shown: Record<string, unknown> | null = null;
const undone: (() => void)[] = [];

afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
  undone.splice(0).forEach((undo) => undo());
  document.body.innerHTML = '';
});

function offered(): string[] {
  shown = mount(Palette, { target: document.body, props: { onclose: () => {} } });
  flushSync();
  return [...document.querySelectorAll('.list .label')].map((l) => l.textContent!.trim());
}

it('calls a thing what it is called where one is', () => {
  let of = 'Document properties';
  undone.push(shortcuts.bind({ 'document-settings': { run: () => {}, called: () => of } }));
  expect(offered()).toEqual(['Document properties']);
  void unmount(shown!);
  of = 'Properties';
  expect(offered()).toEqual(['Properties']);
});

it('offers what can be done in the document, and over another dialog only what holds everywhere', () => {
  undone.push(shortcuts.bind({ 'close-side': () => {}, settings: () => {} }));
  expect(offered()).toEqual([t('keys-settings'), t('keys-close-side')]);
  void unmount(shown!);
  shown = null;

  const under = document.createElement('dialog');
  under.setAttribute('open', '');
  document.body.append(under);
  expect(offered()).toEqual([t('keys-settings')]);
});

it('has in view what the arrows go to', async () => {
  undone.push(shortcuts.bind({ 'close-side': () => {}, settings: () => {} }));
  offered();
  const brought: string[] = [];
  Element.prototype.scrollIntoView = function () {
    brought.push(this.querySelector('.label')!.textContent!.trim());
  };
  const down = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true });
  document.querySelector('.query')!.dispatchEvent(down);
  flushSync();
  await tick();
  expect(brought).toEqual([t('keys-close-side')]);
  // And it is said to who hears the window read aloud, while the cursor stays in the field.
  const said = document.querySelector('.query')!.getAttribute('aria-activedescendant')!;
  expect(document.getElementById(said)?.textContent).toContain(t('keys-close-side'));
});
