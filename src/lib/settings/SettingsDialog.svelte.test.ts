import { afterEach, describe, expect, it, vi } from 'vitest';

// Mounted and changed under it, so with the browser's Svelte.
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

// What is set is written after a moment: here it goes nowhere.
vi.mock('$lib/api/system', async (original) => ({
  ...(await original<typeof import('$lib/api/system')>()),
  settingsSet: vi.fn(async () => {}),
}));

const { settings } = await import('$lib/state/settings.svelte');
const { settingsUi } = await import('$lib/shell/settings-ui.svelte');
const { flushSync, mount, unmount } = await import('svelte');
const { default: SettingsDialog } = await import('./SettingsDialog.svelte');

HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.removeAttribute('open');
};

let shown: Record<string, unknown> | null = null;
afterEach(() => {
  settingsUi.hide();
  if (shown) unmount(shown);
  shown = null;
  settings.value.lastName = null;
});

/** The settings, open, with a last name being written. */
function writing(name: string) {
  settingsUi.show();
  shown = mount(SettingsDialog, { target: document.body });
  flushSync();
  const field = document.querySelector<HTMLInputElement>('[autocomplete="family-name"]')!;
  field.focus();
  field.value = name;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  flushSync();
  return document.querySelector('dialog')!;
}

describe('what is being written in a field of the settings', () => {
  it('is kept where they are closed by Escape', () => {
    writing('Berge').dispatchEvent(new Event('cancel', { cancelable: true }));
    flushSync();
    expect(document.querySelector('dialog')).toBeNull();
    expect(settings.value.lastName).toBe('Berge');
  });

  it('is kept where they are closed by the key that opens them', () => {
    writing('Lie');
    settingsUi.toggle();
    flushSync();
    expect(settings.value.lastName).toBe('Lie');
  });
});
