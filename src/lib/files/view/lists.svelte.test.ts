import { describe, expect, it, vi } from 'vitest';
import type { Component } from 'svelte';
import type { FileView } from '$lib/api/files';
import type { Summary } from '$lib/api/library';

// The lists are mounted and searched in, so with the browser's Svelte: the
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

const { flushSync, mount, unmount } = await import('svelte');
const { files } = await import('../store.svelte');
const { library } = await import('$lib/references/library.svelte');
const { default: FileChooser } = await import('../tools/FileChooser.svelte');
const { default: ReferenceChooser } = await import('./ReferenceChooser.svelte');
const { default: FilesView } = await import('./FilesView.svelte');
const { default: FileList } = await import('./FileList.svelte');
const { default: ReferenceList } = await import('$lib/references/shown/ReferenceList.svelte');
const { t } = await import('$lib/i18n');
const { filesAtFirst } = await import('$lib/sides/lists');
const { filesViewOf } = await import('$lib/state/settings.svelte');

HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
Element.prototype.scrollIntoView ??= () => {};
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const reference = (i: number) =>
  ({
    id: `r${i}`,
    key: `r${i}`,
    type: 'book',
    authors: `Author ${i}`,
    authorsSort: `author ${i}`,
    translators: '',
    year: '1979',
    yearNumber: 1979,
    title: `Book ${i}`,
    search: `author ${i} book ${i} 1979`,
    added: '',
    modified: '',
  }) as unknown as Summary;

const file = (i: number): FileView => ({
  hash: `h${i}`,
  path: `f${i}.pdf`,
  name: `File ${i}.pdf`,
  kind: 'pdf',
  size: 1,
  exists: true,
  folder: null,
  origin: null,
  added: '',
  width: null,
  height: null,
  alt: '',
  madeFrom: null,
  bookmarks: [],
  references: [],
});

/**
 * Mounts a list, and types a search into it letter by letter. Says how many
 * times anything was sorted while it was typed, and what the list showed.
 */
function typeInto<Props extends Record<string, unknown>>(
  component: Component<Props>,
  props: Props,
  letters: string[],
) {
  const target = document.createElement('div');
  document.body.append(target);
  const shown = mount(component, { target, props });
  flushSync();
  const field =
    target.querySelector<HTMLInputElement>('input[type="search"]') ??
    target.querySelector<HTMLInputElement>('input')!;
  const sorts = vi.spyOn(Array.prototype, 'sort');
  for (const query of letters) {
    field.value = query;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
  }
  const sorted = sorts.mock.calls.length;
  sorts.mockRestore();
  const text = target.textContent ?? '';
  unmount(shown);
  target.remove();
  return { sorted, text };
}

describe('a list searched in', () => {
  it('of the files to choose, is sorted once, not again for every letter typed', () => {
    files.load = vi.fn(async () => {});
    files.files = Array.from({ length: 100 }, (_, i) => file(i));
    const { sorted, text } = typeInto(
      FileChooser,
      { title: 'Files', except: [], onpick: () => {}, onclose: () => {} },
      ['F', 'Fi', 'Fil', 'File', 'File 1'],
    );
    expect(sorted).toBe(0);
    expect(text).toContain('File 1.pdf');
    expect(text).not.toContain('File 2.pdf');
  });

  it('of the references to choose, is sorted once, not again for every letter typed', () => {
    library.load = vi.fn(async () => {});
    library.entries = Array.from({ length: 100 }, (_, i) => reference(i));
    const { sorted, text } = typeInto(ReferenceChooser, { onpick: () => {}, onclose: () => {} }, [
      'A',
      'Au',
      'Auth',
      'Author',
      'Author 2',
    ]);
    expect(sorted).toBe(0);
    expect(text).toContain('Book 2');
    expect(text).not.toContain('Book 3');
  });

  it('of the files of the library, is sorted once, not again for every letter typed', () => {
    files.reload = vi.fn(async () => {});
    files.loaded = true;
    library.load = vi.fn(async () => {});
    files.files = Array.from({ length: 100 }, (_, i) => file(i));
    const showing = $state(filesAtFirst(filesViewOf(undefined)));
    const { sorted, text } = typeInto(FilesView, { showing }, ['F', 'Fi', 'Fil', 'File', 'File 1']);
    expect(sorted).toBe(0);
    // The rows are drawn as they are scrolled to, which they are not here: File 1 and 10 to 19.
    expect(text).toMatch(/\b11 of 100\b/);
  });
});

describe('the files of a type in view that belong to no reference', () => {
  it('are what is gone through, from the button over the list and from the line that counts them', async () => {
    const { filesUi } = await import('../tools/doing.svelte');
    files.reload = vi.fn(async () => {});
    files.loaded = true;
    library.load = vi.fn(async () => {});
    files.files = [file(1), { ...file(2), kind: 'picture' }, { ...file(3), kind: 'picture' }];
    const showing = $state(filesAtFirst(filesViewOf(undefined)));
    showing.type = 'picture';
    const target = document.createElement('div');
    document.body.append(target);
    const shown = mount(FilesView, { target, props: { showing } });
    flushSync();
    const gone: (string[] | null)[] = [];
    for (const press of [
      () => target.querySelector<HTMLElement>('[data-go-through]')!.click(),
      () =>
        [...target.querySelectorAll('button')]
          .find((b) => b.textContent!.trim() === t('files-unassigned-go'))!
          .click(),
    ]) {
      filesUi.going = null;
      press();
      gone.push(filesUi.going);
    }
    expect(gone).toEqual([
      ['h2', 'h3'],
      ['h2', 'h3'],
    ]);
    filesUi.going = null;
    unmount(shown);
    target.remove();
  });
});

describe('a list in which only the rows in view are drawn', () => {
  it('has the focus itself when a row is pressed, so that its keys hold when the row is scrolled away', () => {
    const target = document.createElement('div');
    document.body.append(target);
    for (const [component, props] of [
      [FileList, { files: [file(1), file(2)], selection: [] }],
      [ReferenceList, { entries: [reference(1), reference(2)], selection: [] }],
    ] as unknown as [Component<Record<string, unknown>>, Record<string, unknown>][]) {
      const shown = mount(component, { target, props });
      flushSync();
      const list = target.querySelector('[role="listbox"]')!;
      // As the web view does, which gives a row the focus when it is pressed.
      list.querySelector<HTMLElement>('[role="option"]')!.focus();
      expect(document.activeElement).toBe(list);
      unmount(shown);
    }
    target.remove();
  });
});
