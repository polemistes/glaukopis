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

const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { settings: theSettings } = await import('$lib/state/settings.svelte');
const opened = vi.hoisted(() => ({ notebook: null as unknown }));
vi.mock('./tree/open.svelte', () => ({
  theSnippets: {
    get current() {
      return opened.notebook;
    },
    failure: null,
    open: async () => opened.notebook,
  },
}));

const { flushSync, mount, unmount } = await import('svelte');
const { default: SnippetsSettings } = await import('./SnippetsSettings.svelte');

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
  theSettings.value.snippetImages = { format: 'png', quality: 90 };
});

/** The section, mounted over a notebook where there is one. */
function shown(notebook: unknown) {
  opened.notebook = notebook;
  const target = document.body.appendChild(document.createElement('div'));
  const section = mount(SnippetsSettings, { target });
  flushSync();
  done = () => {
    unmount(section);
    target.remove();
  };
  return target;
}

describe('Snippets in the settings', () => {
  it('sets the box that receives and what names begin with, in the document of Snippets', () => {
    const nb = treeKeptNowhere();
    const other = nb.addBox('Collected');
    opened.notebook = nb;
    const target = document.body.appendChild(document.createElement('div'));
    const settings = mount(SnippetsSettings, { target });
    flushSync();
    done = () => {
      unmount(settings);
      target.remove();
    };

    const select = target.querySelector('select')!;
    expect([...select.options].map((o) => o.textContent)).toEqual(['Unsorted', 'Collected']);
    select.value = other;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(nb.receiving).toBe(other);

    const field = target.querySelector<HTMLInputElement>('[data-snippets-prefix]')!;
    field.value = '  Field  notes ';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('blur'));
    flushSync();
    expect(nb.prefix).toBe('Field notes');
    expect(field.value).toBe('Field notes');
    expect(nb.snippet(nb.addTextSnippet({ made: '2026-11-24T10:00:00' }))!.name).toBe(
      'Field notes 2026-11-24 10:00:00',
    );
  });

  it('says what the images cut out are kept as, PNG until JPEG is chosen, and then the quality', () => {
    const target = shown(treeKeptNowhere());
    const choice = (word: string) =>
      [...target.querySelectorAll<HTMLButtonElement>('[data-snippet-images] [role=radio]')].find(
        (b) => b.textContent?.trim() === word,
      )!;
    expect(choice('PNG').getAttribute('aria-checked')).toBe('true');
    expect(choice('JPEG').getAttribute('aria-checked')).toBe('false');
    expect(target.querySelector('[data-snippet-quality]'), 'no quality for PNG').toBeNull();
    expect(theSettings.value.snippetImages).toEqual({ format: 'png', quality: 90 });

    choice('JPEG').click();
    flushSync();
    expect(theSettings.value.snippetImages).toEqual({ format: 'jpeg', quality: 90 });
    const field = target.querySelector<HTMLInputElement>('[data-snippet-quality]')!;
    expect(field.value).toBe('90');

    field.value = '80';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('blur'));
    flushSync();
    expect(theSettings.value.snippetImages).toEqual({ format: 'jpeg', quality: 80 });

    // Held to 1 to 100; what is no number is left as it was.
    field.value = '250';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    flushSync();
    expect(theSettings.value.snippetImages.quality).toBe(100);
    expect(field.value).toBe('100');
    field.value = '';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('blur'));
    flushSync();
    expect(theSettings.value.snippetImages.quality).toBe(100);
    expect(field.value).toBe('100');

    // PNG again: the quality stays, for the next time JPEG is chosen, and the field goes.
    choice('PNG').click();
    flushSync();
    expect(theSettings.value.snippetImages).toEqual({ format: 'png', quality: 100 });
    expect(target.querySelector('[data-snippet-quality]')).toBeNull();
  });

  it('shows the images cut out where the notebook cannot be opened', () => {
    const target = shown(null);
    expect(target.querySelector('[data-snippet-images]')).not.toBeNull();
    expect(target.querySelector('select')).toBeNull();
  });
});
