import { describe, expect, it, vi } from 'vitest';
import type { Proposal } from '$lib/api/files';

// The window is mounted and typed into, so with the browser's Svelte: the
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
  find: vi.fn(),
  assign: vi.fn(async () => [] as string[]),
  stop: vi.fn(async () => {}),
  apply: vi.fn(),
}));
vi.mock('$lib/api/files', () => ({
  fileFindReference: api.find,
  filesAssign: api.assign,
  filesStop: api.stop,
}));
vi.mock('$lib/api/library', async (actual) => ({
  ...(await actual<typeof import('$lib/api/library')>()),
  importApply: api.apply,
}));
const store = vi.hoisted(() => ({
  remembered: [] as { done: unknown; words: string }[],
  /** The references the file belongs to already. */
  had: [] as string[],
  reload: vi.fn(async () => {}),
}));
vi.mock('../store.svelte', () => ({
  files: { get: () => ({ name: 'scan0001.pdf' }), reload: store.reload },
}));
vi.mock('../tools/doing.svelte', () => ({
  newlyGiven: (pairs: { id: string }[]) => pairs.filter((pair) => !store.had.includes(pair.id)),
  rememberGoing: (done: unknown, words: string) => store.remembered.push({ done, words }),
}));
vi.mock('$lib/references/library.svelte', () => ({
  library: { reload: vi.fn(async () => {}), get: () => undefined },
}));
vi.mock('$lib/references/references.svelte', () => ({ newReference: vi.fn() }));
const said = vi.hoisted(() => ({ notifyError: vi.fn(), notifyOk: vi.fn() }));
vi.mock('$lib/ui/toast.svelte', () => said);

const { flushSync, mount, tick, unmount } = await import('svelte');
const { default: FindReferenceDialog } = await import('./FindReferenceDialog.svelte');

const found: Proposal = {
  hash: 'h',
  name: 'scan0001.pdf',
  matches: [
    {
      id: 'lord',
      certainty: 'probable',
      reasons: ['first-page'],
      summary: {
        key: 'lord',
        type: 'book',
        authors: 'Lord',
        year: '1960',
        title: 'The Singer of Tales',
        container: '',
      },
      gains: [],
    },
  ],
  lookup: null,
  named: null,
  notes: [],
  found: [
    {
      candidate: {
        draft: {
          key: '',
          type: 'article',
          fields: { title: 'Singer of Tales Revisited' },
          names: { author: [{ family: 'Nagy' }] },
        },
        files: ['/store/h/scan0001.pdf'],
        origin: 'scan0001.pdf',
        collections: [],
        notes: [],
      },
      summary: {
        key: '',
        type: 'article',
        authors: 'Nagy',
        year: '2001',
        title: 'Singer of Tales Revisited',
        container: '',
      },
      source: 'Crossref',
      reasons: ['searched'],
    },
  ],
  searched: 'Singer Tales Lord',
  read: { title: 'The Singer of Tales', people: ['Albert B. Lord'], year: 1960, number: null },
};

async function settle() {
  for (let i = 0; i < 5; i++) {
    await tick();
    await Promise.resolve();
  }
  flushSync();
}

describe('the window that finds the reference of one file', () => {
  it('shows what was read, the proposals with why, and the words searched', async () => {
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    api.find.mockResolvedValueOnce(found);
    const target = document.createElement('div');
    document.body.append(target);
    const dialog = mount(FindReferenceDialog, { target, props: { hash: 'h', onclose: () => {} } });
    await settle();
    expect(api.find).toHaveBeenCalledWith('h', null, expect.any(String));
    const content = document.querySelector('[data-find-reference]')!;
    expect(content.querySelector('[data-read]')?.textContent).toContain('Albert B. Lord');
    const options = [...content.querySelectorAll('[data-option]')];
    expect(options.map((o) => o.getAttribute('data-option'))).toEqual(['library', 'new']);
    expect(options[0].textContent).toContain('The Singer of Tales');
    expect(options[1].textContent).toContain('Crossref');
    expect(content.querySelectorAll('[data-this-one]')).toHaveLength(2);
    const field = content.querySelector<HTMLInputElement>('[data-find-words]')!;
    expect(field.value).toBe('Singer Tales Lord');

    // Words typed are searched as typed.
    api.find.mockResolvedValueOnce({ ...found, matches: [], searched: 'Parry Lord oral poetry' });
    field.value = 'Parry Lord oral poetry';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    content.querySelector<HTMLButtonElement>('[data-find-search]')!.click();
    await settle();
    expect(api.find).toHaveBeenLastCalledWith('h', 'Parry Lord oral poetry', expect.any(String));
    expect(document.querySelectorAll('[data-option]')).toHaveLength(1);
    unmount(dialog);
    target.remove();
  });

  it('gives the file to the work chosen, and says so with Undo', async () => {
    api.find.mockResolvedValueOnce(found);
    const closed = vi.fn();
    const target = document.createElement('div');
    document.body.append(target);
    const dialog = mount(FindReferenceDialog, { target, props: { hash: 'h', onclose: closed } });
    await settle();
    document.querySelector<HTMLButtonElement>('[data-this-one]')!.click();
    await settle();
    expect(api.assign).toHaveBeenCalledWith([{ hash: 'h', id: 'lord' }]);
    expect(store.remembered.at(-1)).toEqual({
      done: { assigned: [{ hash: 'h', id: 'lord' }], made: [] },
      words: 'Given to Lord 1960',
    });
    expect(closed).toHaveBeenCalled();

    // A work the services describe is made a reference with the file.
    api.apply.mockResolvedValueOnce({
      added: ['new1'],
      updated: [],
      skipped: 0,
      files: 1,
      problems: [],
    });
    document.querySelectorAll<HTMLButtonElement>('[data-this-one]')[1].click();
    await settle();
    const plan = api.apply.mock.calls[0][0];
    expect(plan.items[0].candidate.files).toEqual(['/store/h/scan0001.pdf']);
    expect(store.remembered.at(-1)?.done).toEqual({
      assigned: [{ hash: 'h', id: '' }],
      made: ['new1'],
    });
    unmount(dialog);
    target.remove();
  });

  it('given to the work it belongs to already, there is nothing to undo', async () => {
    store.had = ['lord'];
    store.remembered = [];
    api.find.mockResolvedValueOnce(found);
    const target = document.createElement('div');
    document.body.append(target);
    const dialog = mount(FindReferenceDialog, { target, props: { hash: 'h', onclose: vi.fn() } });
    await settle();
    document.querySelector<HTMLButtonElement>('[data-this-one]')!.click();
    await settle();
    expect(said.notifyOk).toHaveBeenCalledWith('Given to Lord 1960');
    expect(store.remembered).toEqual([]);
    store.had = [];
    unmount(dialog);
    target.remove();
  });
});
