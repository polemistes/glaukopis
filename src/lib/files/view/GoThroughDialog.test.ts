import { describe, expect, it, vi } from 'vitest';
import type { FileView, Proposal } from '$lib/api/files';

// The window is mounted and pressed in, so with the browser's Svelte: the
// tests otherwise run with the server's, in which nothing is followed.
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

const api = vi.hoisted(() => ({
  identify: vi.fn(),
  assign: vi.fn(async () => [] as string[]),
  unassign: vi.fn(async (_: { hash: string; id: string }[]) => {}),
  list: vi.fn(),
}));
vi.mock('$lib/api/files', async (original) => ({
  ...(await original<typeof import('$lib/api/files')>()),
  filesIdentify: api.identify,
  filesAssign: api.assign,
  filesUnassign: api.unassign,
  filesList: api.list,
  onFilesProgress: async () => () => {},
}));
vi.mock('$lib/references/library.svelte', async (original) => ({
  ...(await original<typeof import('$lib/references/library.svelte')>()),
  library: { reload: vi.fn(async () => {}), get: () => undefined },
}));

const { flushSync, mount, unmount } = await import('svelte');
const { files } = await import('../store.svelte');
const { filesUi } = await import('../tools/doing.svelte');
const { toasts } = await import('$lib/ui/toast.svelte');
const { default: GoThroughDialog } = await import('./GoThroughDialog.svelte');

HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
  this.removeAttribute('open');
};

const work = { key: 'lord', type: 'book', authors: 'Lord', year: '1960', title: 'The Singer' };
const file = (hash: string, references: string[]) =>
  ({
    hash,
    name: `${hash}.pdf`,
    kind: 'pdf',
    folder: null,
    references: references.map((id) => ({ ...work, id })),
  }) as unknown as FileView;
const proposal = (hash: string): Proposal => ({
  hash,
  name: `${hash}.pdf`,
  matches: [
    {
      id: 'lord',
      certainty: 'certain',
      reasons: ['file'],
      summary: { ...work, container: '' },
      gains: [],
    },
  ],
  lookup: null,
  named: null,
  notes: [],
  found: [],
  searched: null,
  read: null,
});

describe('the undo of a going-through', () => {
  it('leaves a file with the reference it had before, and takes back the one that was given', async () => {
    const listing = { folders: [], files: [file('old', ['lord']), file('new', [])] };
    api.list.mockResolvedValue(listing);
    await files.load();
    api.identify.mockResolvedValue(['old', 'new'].map(proposal));
    const target = document.createElement('div');
    document.body.append(target);
    const closed = vi.fn();
    const dialog = mount(GoThroughDialog, {
      target,
      props: { hashes: ['old', 'new'], onclose: closed },
    });
    await vi.waitFor(() => {
      flushSync();
      expect(document.querySelectorAll('[data-going-file]')).toHaveLength(2);
    });
    document.querySelector<HTMLButtonElement>('[data-going-done]')!.click();
    await vi.waitFor(() => expect(closed).toHaveBeenCalled());
    expect(filesUi.lastDone?.assigned).toEqual([{ hash: 'new', id: 'lord' }]);
    toasts.list.at(-1)!.action!.run();
    await vi.waitFor(() => expect(api.unassign).toHaveBeenCalledTimes(1));
    expect(api.unassign).toHaveBeenCalledWith([{ hash: 'new', id: 'lord' }]);
    unmount(dialog);
    target.remove();
  });
});
