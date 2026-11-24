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

const { Notebook } = await import('./model/notebook.svelte');
const opened = vi.hoisted(() => ({ notebook: null as unknown }));
vi.mock('./open.svelte', () => ({
  theNotebook: {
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
});

describe('Snippets in the settings', () => {
  it('sets the box that receives and what names begin with, in the document of Snippets', () => {
    const nb = new Notebook();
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
});
