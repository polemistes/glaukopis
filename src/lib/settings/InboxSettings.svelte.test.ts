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
const { flushSync, mount, unmount } = await import('svelte');
const { default: InboxSettings } = await import('./InboxSettings.svelte');

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
  settings.value.inboxPrefix = '';
  settings.value.snippetImages = { format: 'png', quality: 90 };
});

/** The section, mounted. */
function shown() {
  const target = document.body.appendChild(document.createElement('div'));
  const section = mount(InboxSettings, { target });
  flushSync();
  done = () => {
    unmount(section);
    target.remove();
  };
  return target;
}

describe('the Inbox in the settings', () => {
  it('sets what the names of what comes without one begin with, kept as a setting when the field is left', () => {
    settings.value.inboxPrefix = 'Clip';
    const target = shown();
    const field = target.querySelector<HTMLInputElement>('[data-inbox-prefix]')!;
    expect(field.value).toBe('Clip');
    // Under it, a name as one would be made now.
    expect(target.textContent).toMatch(/Clip \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/);

    field.value = '  Field   notes ';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    // Not before the field is left.
    expect(settings.value.inboxPrefix).toBe('Clip');
    expect(target.textContent).toMatch(/Field notes \d{4}-/);
    field.dispatchEvent(new Event('blur'));
    flushSync();
    expect(settings.value.inboxPrefix).toBe('Field notes');
    expect(field.value).toBe('Field notes');

    // Enter keeps it too; and nothing at all is a name of the time alone.
    field.value = '';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    flushSync();
    expect(settings.value.inboxPrefix).toBe('');
  });

  it('follows the setting where it is changed elsewhere, as by another of the writer’s computers', () => {
    const target = shown();
    const field = target.querySelector<HTMLInputElement>('[data-inbox-prefix]')!;
    settings.value.inboxPrefix = 'From the laptop';
    flushSync();
    expect(field.value).toBe('From the laptop');
  });

  it('has no folder to choose: which folder receives is said in the list', () => {
    const target = shown();
    expect(target.querySelector('select')).toBeNull();
  });

  it('sets what the images cut out are kept as: PNG, or JPEG with its quality', () => {
    const target = shown();
    expect(target.querySelector('[data-images-quality]')).toBeNull();
    const jpeg = Array.from(target.querySelectorAll<HTMLElement>('[role="radio"]')).find(
      (b) => b.textContent?.trim() === 'JPEG',
    )!;
    jpeg.click();
    flushSync();
    expect(settings.value.snippetImages.format).toBe('jpeg');
    const quality = target.querySelector<HTMLInputElement>('[data-images-quality]')!;
    quality.value = '250';
    quality.dispatchEvent(new Event('input', { bubbles: true }));
    quality.dispatchEvent(new Event('blur'));
    flushSync();
    // Held within what a quality can be.
    expect(settings.value.snippetImages).toEqual({ format: 'jpeg', quality: 100 });
  });
});
