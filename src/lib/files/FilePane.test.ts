import { describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';

// The pane is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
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

const store = vi.hoisted(() => ({
  shown: new Map<string, unknown>(),
  findReference: vi.fn(),
}));
vi.mock('./store.svelte', async (actual) => ({
  ...(await actual<typeof import('./store.svelte')>()),
  files: {
    get: (hash: string) => store.shown.get(hash),
    files: [],
    folders: [],
    folderOf: () => null,
  },
  findReference: store.findReference,
}));
vi.mock('$lib/api/ocr', async (actual) => ({
  ...(await actual<typeof import('$lib/api/ocr')>()),
  ocrLook: vi.fn(() => new Promise(() => {})),
}));

const { flushSync, mount, unmount } = await import('svelte');
const { default: FilePane } = await import('./FilePane.svelte');

function view(hash: string, references: FileView['references']): FileView {
  return {
    hash,
    name: 'scan0001.pdf',
    path: `/store/${hash}/scan0001.pdf`,
    kind: 'document',
    size: 1000,
    exists: true,
    folder: null,
    references,
    added: '2026-01-01T00:00:00Z',
    origin: null,
    alt: '',
    madeFrom: null,
    bookmarks: [],
  } as unknown as FileView;
}

function pane(hash: string) {
  const target = document.createElement('div');
  document.body.append(target);
  const shown = mount(FilePane, { target, props: { hash, onmove: () => {} } });
  flushSync();
  return {
    target,
    done: () => {
      unmount(shown);
      target.remove();
    },
  };
}

describe('the pane of a file', () => {
  it('offers to find the reference of a file that belongs to none, beside assigning it', () => {
    store.shown.set('a', view('a', []));
    const { target, done } = pane('a');
    const find = target.querySelector<HTMLButtonElement>('[data-find]');
    expect(find?.textContent).toContain('Find its reference…');
    expect(target.querySelector('[data-assign]')).not.toBeNull();
    find!.click();
    expect(store.findReference).toHaveBeenCalledWith('a');
    done();
  });

  it('keeps itself as it is for a file that has a reference', () => {
    store.shown.set(
      'b',
      view('b', [
        { id: 'lord', key: 'lord', authors: 'Lord', year: '1960', title: 'The Singer of Tales' },
      ] as FileView['references']),
    );
    const { target, done } = pane('b');
    expect(target.querySelector('[data-find]')).toBeNull();
    expect(target.querySelector('[data-assign]')).not.toBeNull();
    done();
  });
});
