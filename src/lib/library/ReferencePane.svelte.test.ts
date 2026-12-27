import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Reference } from '$lib/api/library';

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

const api = vi.hoisted(() => ({
  libraryGet: vi.fn(),
  attachmentAdd: vi.fn(),
  attachmentRemove: vi.fn(),
  open: vi.fn(async () => ['/p/scan.pdf']),
}));
vi.mock('$lib/api/library', async (original) => ({
  ...(await original<typeof import('$lib/api/library')>()),
  libraryGet: api.libraryGet,
  attachmentAdd: api.attachmentAdd,
  attachmentRemove: api.attachmentRemove,
}));
vi.mock('@tauri-apps/plugin-dialog', () => ({ open: api.open }));
vi.mock('$lib/ui/confirm.svelte', async (original) => ({
  ...(await original<typeof import('$lib/ui/confirm.svelte')>()),
  confirm: async () => true,
}));
vi.mock('./citing.svelte', () => ({
  citing: { of: () => [], fill: async () => {}, reading: false },
  showCitations: vi.fn(),
}));

const { flushSync, mount, unmount } = await import('svelte');
const { t } = await import('$lib/i18n');
const { default: ReferencePane } = await import('./ReferencePane.svelte');

const reference = (id: string, ...files: string[]) =>
  ({
    id,
    key: id,
    type: 'book',
    fields: { title: `The work ${id}` },
    names: {},
    files: files.map((name) => ({
      path: `files/${name}`,
      name,
      hash: name,
      kind: 'pdf',
      size: 10,
      exists: true,
    })),
    collections: [],
    added: '2026-12-27T10:00:00Z',
    modified: '2026-12-27T10:00:00Z',
    summary: {
      id,
      key: id,
      title: `The work ${id}`,
      attachments: files.length,
      modified: '2026-12-27T10:00:00Z',
    },
  }) as unknown as Reference;

/** The names of the files that the pane shows. */
const shown = () =>
  [...document.querySelectorAll('.pane .file .name')].map((name) => name.textContent);

const press = (words: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('.pane button')]
    .find((button) => button.textContent?.trim() === words)!
    .click();

describe('the pane of a reference, while another is chosen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.body.innerHTML = '';
    api.libraryGet.mockImplementation(async (id: string) => reference(id, `${id}.pdf`));
  });

  it('shows the files of the reference in view when a file has been attached to the one before', async () => {
    let attached!: (changed: Reference) => void;
    api.attachmentAdd.mockImplementationOnce(
      () => new Promise<Reference>((done) => (attached = done)),
    );
    const props = $state({ id: 'a', ondelete: vi.fn() });
    const pane = mount(ReferencePane, { target: document.body, props });
    const until = (check: () => void) =>
      vi.waitFor(() => {
        flushSync();
        check();
      });
    await until(() => expect(shown()).toEqual(['a.pdf']));

    // A large scan is copied, and the writer goes on to another reference.
    press(t('library-pane-attach'));
    await until(() => expect(api.attachmentAdd).toHaveBeenCalledWith('a', ['/p/scan.pdf']));
    props.id = 'b';
    await until(() => expect(shown()).toEqual(['b.pdf']));
    attached(reference('a', 'a.pdf', 'scan.pdf'));
    await new Promise((done) => setTimeout(done, 0));
    flushSync();
    expect(shown()).toEqual(['b.pdf']);

    // What is attached next goes to the one in view, and is shown there.
    api.attachmentAdd.mockResolvedValueOnce(reference('b', 'b.pdf', 'scan.pdf'));
    press(t('library-pane-attach'));
    await until(() => expect(api.attachmentAdd).toHaveBeenLastCalledWith('b', ['/p/scan.pdf']));
    await until(() => expect(shown()).toEqual(['b.pdf', 'scan.pdf']));
    unmount(pane);
  });
});
