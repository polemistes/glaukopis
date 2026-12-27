import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileFacts } from '$lib/api/viewer';
import type { FileView } from '$lib/api/files';

// The reader is mounted, so with the browser's Svelte.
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

const api = vi.hoisted(() => ({ fileFacts: vi.fn() }));
vi.mock('$lib/api/viewer', async (actual) => ({
  ...(await actual<typeof import('$lib/api/viewer')>()),
  fileFacts: api.fileFacts,
}));
/** The pages are not drawn here: what they were handed, to tell the page in view by. */
const pages = vi.hoisted(() => ({ onmiddle: (_page: number) => {} }));
vi.mock('$lib/viewer/PdfView.svelte', () => ({
  default: (_anchor: unknown, props: { onmiddle: (page: number) => void }) => {
    pages.onmiddle = props.onmiddle;
    return { percent: () => 100 };
  },
}));

const { flushSync, mount, tick, unmount } = await import('svelte');
const { files } = await import('../store.svelte');
const { default: FileReader } = await import('./FileReader.svelte');

const facts = (name: string, count: number): FileFacts => ({
  name,
  picture: false,
  pages: count,
  sizes: Array.from({ length: count }, () => [400, 600]),
  labels: Array.from({ length: count }, (_, i) => String(i + 1)),
  locked: false,
  outline: [],
});
const listed = (hash: string, name: string) =>
  ({
    hash,
    name,
    kind: 'pdf',
    path: `/store/${hash}/scan.pdf`,
    references: [],
  }) as unknown as FileView;

let done: (() => void) | undefined;
beforeEach(() => vi.clearAllMocks());
afterEach(() => done?.());

async function settled() {
  for (let i = 0; i < 6; i++) await tick();
  flushSync();
}

async function reader(hash: string) {
  const target = document.createElement('div');
  document.body.append(target);
  const props = $state({ hash, onback: () => {} });
  const shown = mount(FileReader, { target, props });
  done = () => {
    unmount(shown);
    target.remove();
  };
  await settled();
  return { target, props };
}

/** What the bar says of the page and of how many there are. */
const said = (target: HTMLElement) =>
  target
    .querySelector('[data-viewer-page]')
    ?.textContent?.replace(/[\u2068\u2069]/g, '')
    .trim();

describe('the reader of a file', () => {
  it('says the first page of the file that is read after another', async () => {
    api.fileFacts.mockImplementation(async (hash: string) =>
      hash === 'long' ? facts('long.pdf', 50) : facts('short.pdf', 12),
    );
    const { target, props } = await reader('long');
    pages.onmiddle(40);
    flushSync();
    expect(said(target)).toContain('Page 40 of 50');
    props.hash = 'short';
    await settled();
    expect(said(target)).toContain('Page 1 of 12');
  });

  it('follows the list of the files, where the file is renamed, removed and taken in again', async () => {
    files.files = [listed('scan', 'scan.pdf')];
    api.fileFacts.mockResolvedValueOnce(facts('scan.pdf', 3));
    const { target } = await reader('scan');
    const name = () => target.querySelector('header .name')?.textContent;
    expect(name()).toBe('scan.pdf');
    api.fileFacts.mockResolvedValueOnce(facts('Homeric formulae.pdf', 3));
    files.put(listed('scan', 'Homeric formulae.pdf'));
    await settled();
    expect(name()).toBe('Homeric formulae.pdf');
    api.fileFacts.mockRejectedValueOnce({ kind: 'not-found', message: '' });
    files.forget('scan');
    await settled();
    expect(target.textContent).toContain('The file is no longer among your files.');
    api.fileFacts.mockResolvedValueOnce(facts('scan.pdf', 3));
    files.put(listed('scan', 'scan.pdf'));
    await settled();
    expect(target.textContent).not.toContain('no longer among your files');
    expect(name()).toBe('scan.pdf');
  });
});
