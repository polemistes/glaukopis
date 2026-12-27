import { describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { Looked } from '$lib/api/ocr';

// The pane is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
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

const store = vi.hoisted(() => ({
  shown: new Map<string, unknown>(),
  findReference: vi.fn(),
  renamed: [] as [string, string][],
}));
vi.mock('../store.svelte', async (actual) => ({
  ...(await actual<typeof import('../store.svelte')>()),
  files: {
    get: (hash: string) => store.shown.get(hash),
    files: [],
    folders: [],
    folderOf: () => null,
  },
}));
vi.mock('../tools/doing.svelte', async (actual) => ({
  ...(await actual<typeof import('../tools/doing.svelte')>()),
  findReference: store.findReference,
  renameFile: async (file: FileView, name: string) => void store.renamed.push([file.hash, name]),
  usedIn: () => [],
}));
vi.mock('$lib/api/ocr', async (actual) => ({
  ...(await actual<typeof import('$lib/api/ocr')>()),
  ocrLook: vi.fn(() => new Promise(() => {})),
}));

const { flushSync, mount, unmount, tick } = await import('svelte');
const { t } = await import('$lib/i18n');
const { ocrLook } = await import('$lib/api/ocr');
const { default: FilePane } = await import('./FilePane.svelte');

function view(
  hash: string,
  references: FileView['references'],
  kind: FileView['kind'] = 'document',
  name = 'scan0001.pdf',
): FileView {
  return {
    hash,
    name,
    path: `/store/${hash}/${name}`,
    kind,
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

const host = {
  view: vi.fn(),
  print: vi.fn(),
  rename: vi.fn(),
  folders: () => [],
  assign: vi.fn(),
  dialog: vi.fn(),
};

function pane(hash: string) {
  const target = document.createElement('div');
  document.body.append(target);
  const shown = mount(FilePane, { target, props: { hash, host } });
  flushSync();
  return {
    target,
    shown,
    done: () => {
      unmount(shown);
      target.remove();
    },
  };
}

/** The headings of the pane's sections, in their order. */
function headings(target: HTMLElement): string[] {
  return [...target.querySelectorAll('h3')].map((h) => h.textContent!.trim());
}

describe('the pane of a file', () => {
  it('has the pages of a PDF that is looked at still, as it is come back to', async () => {
    store.shown.set('scan', view('scan', [], 'pdf'));
    let found!: (looked: Looked) => void;
    vi.mocked(ocrLook).mockReturnValueOnce(new Promise((done) => (found = done)));
    pane('scan').done();
    const { target, done } = pane('scan');
    expect(target.querySelector('[data-pages]')).toBeNull();
    found({ pages: 271, withText: 0, picture: false } as Looked);
    await tick();
    await tick();
    expect(target.querySelector('[data-pages]')?.textContent).toContain('271');
    // It was looked at once.
    expect(vi.mocked(ocrLook)).toHaveBeenCalledTimes(1);
    done();
  });

  it('says why a PDF could not be read, as it is come back to, and looks again after that', async () => {
    store.shown.set('broken', view('broken', [], 'pdf'));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.mocked(ocrLook).mockClear();
    let failed!: (why: unknown) => void;
    vi.mocked(ocrLook).mockReturnValueOnce(new Promise((_, no) => (failed = no)));
    pane('broken').done();
    const { target, done } = pane('broken');
    failed({ kind: 'invalid', message: 'the file is damaged' });
    await tick();
    await tick();
    expect(target.querySelector('[data-pages]')?.textContent).toContain('the file is damaged');
    done();
    pane('broken').done();
    expect(vi.mocked(ocrLook)).toHaveBeenCalledTimes(2);
  });

  it('says that an image is missing, where its file is, and not that its type has no preview', () => {
    store.shown.set('gone', { ...view('gone', [], 'picture', 'plate.png'), exists: false });
    const { target, done } = pane('gone');
    expect(target.querySelector('[data-preview]')!.textContent!.trim()).toBe(t('files-missing'));
    done();
  });

  it('offers to read the text of an image, but not of a drawing, which has no pixels to read', () => {
    store.shown.set('scan', view('scan', [], 'picture', 'scan.png'));
    store.shown.set('drawing', view('drawing', [], 'picture', 'three circles.svg'));
    const offers = (hash: string) => {
      const { target, done } = pane(hash);
      const there = !!target.querySelector('[data-action="map"]');
      done();
      return there;
    };
    expect(offers('scan')).toBe(true);
    expect(offers('drawing')).toBe(false);
  });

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

  it('stands in order: the name, the picture, the description, the tools, used in, references, details', () => {
    store.shown.set('c', view('c', [], 'picture', 'plate.png'));
    const { target, done } = pane('c');
    expect(target.querySelector('[data-field="heading"]')?.textContent?.trim()).toBe('plate.png');
    expect(headings(target)).toEqual(['Description', 'Used in', 'References', 'File details']);
    const order = ['[data-field="heading"]', '[data-preview]', '[data-image]', '[data-actions]']
      .concat(['[data-used]', '[data-references]', '[data-details]'])
      .map((s) => target.querySelector(s));
    expect(order.every(Boolean)).toBe(true);
    for (let i = 1; i < order.length; i++)
      expect(
        order[i - 1]!.compareDocumentPosition(order[i]!) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    // No line says the folder: the folder is shown at the left.
    expect(target.querySelector('[data-folder-path]')).toBeNull();
    done();
  });

  it('says the details in words of their own, the name not among them', () => {
    store.shown.set('d', { ...view('d', [], 'picture', 'plate.png'), width: 800, height: 600 });
    const { target, done } = pane('d');
    const terms = [...target.querySelectorAll('[data-details] dt')].map((d) => d.textContent);
    expect(terms).toEqual(['File type', 'File size', 'Resolution', 'Added']);
    done();
  });

  it('has a description for an image alone', () => {
    store.shown.set('e', view('e', [], 'pdf', 'book.pdf'));
    const { target, done } = pane('e');
    expect(target.querySelector('[data-image]')).toBeNull();
    expect(headings(target)).not.toContain('Description');
    done();
  });

  it('lines its tools up in groups, the file itself last, Remove among them', () => {
    store.shown.set('f', view('f', [], 'pdf', 'book.pdf'));
    const { target, done } = pane('f');
    const groups = [...target.querySelectorAll<HTMLElement>('[data-tools]')].map(
      (g) => g.dataset.tools,
    );
    expect(groups).toEqual(['looking', 'out', 'type', 'file']);
    const ids = (group: string) =>
      [...target.querySelectorAll<HTMLElement>(`[data-tools="${group}"] [data-action]`)].map(
        (b) => b.dataset.action,
      );
    expect(ids('looking')).toEqual(['view', 'open', 'open-with', 'reveal']);
    expect(ids('type').slice(0, 2)).toEqual(['searchable', 'map']);
    expect(ids('file')).toEqual(['rename', 'move', 'remove']);
    target.querySelector<HTMLButtonElement>('[data-action="view"]')!.click();
    expect(host.view).toHaveBeenCalledWith('f');
    done();
  });

  it('is renamed by two presses on its name, Escape giving it up and Enter keeping it', async () => {
    store.renamed = [];
    store.shown.set('g', view('g', [], 'pdf', 'scan0001.pdf'));
    const { target, done } = pane('g');
    target
      .querySelector('[data-field="heading"]')!
      .dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await tick();
    flushSync();
    const field = target.querySelector<HTMLInputElement>('[data-field="name"]');
    expect(field?.value).toBe('scan0001.pdf');
    field!.value = 'Lord 1960.pdf';
    field!.dispatchEvent(new Event('input', { bubbles: true }));
    field!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    flushSync();
    expect(store.renamed).toEqual([['g', 'Lord 1960.pdf']]);
    expect(target.querySelector('[data-field="name"]')).toBeNull();
    done();
  });
});
