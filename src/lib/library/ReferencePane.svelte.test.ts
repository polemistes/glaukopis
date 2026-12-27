import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Draft, Reference } from '$lib/api/library';
import type { MenuItem } from '$lib/ui/menu.svelte';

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
  libraryUpdate: vi.fn(),
  librarySource: vi.fn(),
  attachmentAdd: vi.fn(),
  attachmentRemove: vi.fn(),
  open: vi.fn(async () => ['/p/scan.pdf']),
}));
vi.mock('$lib/api/library', async (original) => ({
  ...(await original<typeof import('$lib/api/library')>()),
  libraryGet: api.libraryGet,
  libraryUpdate: api.libraryUpdate,
  librarySource: api.librarySource,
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
const { menuState } = await import('$lib/ui/menu.svelte');
const { toasts } = await import('$lib/ui/toast.svelte');
const { default: ReferencePane } = await import('./ReferencePane.svelte');

// The browser of the tests lays nothing out, and brings nothing into view.
Element.prototype.scrollIntoView ??= () => {};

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

describe('the pane of a reference, where a save is refused', () => {
  /** The references as the core holds them, and what it answers a save with. */
  let held: Record<string, Reference>;
  let refuse: (draft: Draft) => unknown;
  let pane: ReturnType<typeof mount>;
  const props = $state({ id: 'a', ondelete: () => {} });

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    document.body.innerHTML = '';
    toasts.list = [];
    held = { a: reference('a'), b: reference('b') };
    // As the core does: a key that is not good refuses the whole.
    refuse = ({ key }) =>
      key === 'b' ? { kind: 'key', message: 'The citation key “b” is already in use.' } : null;
    api.libraryGet.mockImplementation(async (id: string) => structuredClone(held[id]));
    api.libraryUpdate.mockImplementation(async (id: string, draft: Draft) => {
      const why = refuse(draft);
      if (why) throw why;
      held[id] = { ...held[id], ...structuredClone(draft) } as Reference;
      return structuredClone(held[id]);
    });
    props.id = 'a';
    pane = mount(ReferencePane, { target: document.body, props });
    await settle(0);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const settle = async (ms: number) => {
    await vi.advanceTimersByTimeAsync(ms);
    flushSync();
  };
  const write = (where: string, value: string) => {
    const input = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(where)!;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
  };
  const key = '[data-field="key"] input';
  const note = 'textarea.note';

  it('saves the rest of what is written while the citation key is refused', async () => {
    write(key, 'b');
    await settle(1000);
    write(note, 'A long note.');
    await settle(1000);
    expect(held.a.fields.annotation).toBe('A long note.');
    expect(held.a.key).toBe('a');
    // The key that was written stands in its field, and why it was not taken.
    expect(document.querySelector<HTMLInputElement>(key)!.value).toBe('b');
    expect(document.body.textContent).toContain('already in use');
    expect(document.body.textContent).toContain(t('library-pane-not-saved'));
    unmount(pane);
  });

  it('says that the key was refused where another reference is chosen meanwhile, and saves the rest', async () => {
    write(note, 'A long note.');
    write(key, 'b');
    props.id = 'b';
    flushSync();
    await settle(1000);
    expect(held.a.fields.annotation).toBe('A long note.');
    expect(toasts.list.map((toast) => toast.detail)).toEqual([
      'The citation key “b” is already in use.',
    ]);
    // Nothing of it is said of the one that is shown now.
    expect(document.querySelector<HTMLInputElement>(key)!.value).toBe('b');
    expect(document.querySelector('.pane [role="alert"]')).toBeNull();
    expect(document.body.textContent).toContain(t('library-pane-saved'));
    unmount(pane);
  });

  it('tries once more to save what could not be as the pane is left, and says where it cannot', async () => {
    refuse = () => ({ kind: 'io', message: 'The disk is full.' });
    write(note, 'A long note.');
    await settle(1000);
    expect(document.body.textContent).toContain('The disk is full.');
    unmount(pane);
    await settle(0);
    expect(toasts.list.map((toast) => toast.detail)).toEqual(['The disk is full.']);
  });
});

describe('the source of a reference', () => {
  it('is not closed by Escape once something is written in it', async () => {
    vi.clearAllMocks();
    document.body.innerHTML = '';
    api.libraryGet.mockImplementation(async (id: string) => reference(id));
    api.librarySource.mockResolvedValue('@book{a, title = {The work a}}');
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    const pane = mount(ReferencePane, {
      target: document.body,
      props: { id: 'a', ondelete: vi.fn() },
    });
    const source = () => document.querySelector<HTMLTextAreaElement>('textarea.source');
    const opened = () =>
      vi.waitFor(() => {
        flushSync();
        expect(source()).toBeTruthy();
      });
    const escape = () => {
      document.querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true }));
      flushSync();
    };
    const edit = async () => {
      await vi.waitFor(() => {
        flushSync();
        expect(more().disabled).toBe(false);
      });
      more().click();
      (menuState.current!.items as MenuItem[])
        .find((item) => 'label' in item && item.label === t('library-pane-edit-source'))!
        // @ts-expect-error: the item found is one that does something.
        .action();
      await opened();
    };
    const more = () =>
      document.querySelector<HTMLButtonElement>(
        `.pane button[aria-label="${t('library-pane-more')}"]`,
      )!;

    // What was written a moment before is in the source that is shown.
    api.libraryUpdate.mockResolvedValue(reference('a'));
    const note = await vi.waitFor(() => {
      flushSync();
      const field = document.querySelector<HTMLTextAreaElement>('textarea.note');
      expect(field).toBeTruthy();
      return field!;
    });
    note.value = 'A note.';
    note.dispatchEvent(new Event('input', { bubbles: true }));
    await edit();
    const [[saved], [read]] = [api.libraryUpdate, api.librarySource].map(
      (asked) => asked.mock.invocationCallOrder,
    );
    expect(saved).toBeLessThan(read);
    escape();
    expect(source()).toBeNull();
    await edit();
    source()!.value = '@book{a, title = {Another}}';
    source()!.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    escape();
    expect(source()?.value).toBe('@book{a, title = {Another}}');
    unmount(pane);
  });
});

describe('a reference duplicated', () => {
  it('leaves the keys that the first had before to the first', async () => {
    vi.clearAllMocks();
    document.body.innerHTML = '';
    const first = reference('a');
    first.fields.ids = 'nagy79,best';
    api.libraryGet.mockResolvedValue(first);
    const onduplicate = vi.fn();
    const pane = mount(ReferencePane, {
      target: document.body,
      props: { id: 'a', ondelete: vi.fn(), onduplicate },
    });
    const more = await vi.waitFor(() => {
      flushSync();
      const button = document.querySelector<HTMLButtonElement>(
        `.pane button[aria-label="${t('library-pane-more')}"]`,
      )!;
      expect(button.disabled).toBe(false);
      return button;
    });
    more.click();
    (menuState.current!.items as MenuItem[])
      .find((item) => 'label' in item && item.label === t('library-pane-duplicate'))!
      // @ts-expect-error: the item found is one that does something.
      .action();
    expect(onduplicate).toHaveBeenCalledWith(
      expect.objectContaining({ key: '', fields: { title: 'The work a' } }),
    );
    unmount(pane);
  });
});
