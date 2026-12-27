import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The pane is mounted and changed under it, so with the browser's Svelte.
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
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
  },
);

const { flushSync, mount, tick, unmount } = await import('svelte');
const { homeUndo } = await import('$lib/projects/changes/undo.svelte');
const { projects } = await import('$lib/projects/projects.svelte');
const { listPane } = await import('$lib/sides/list.svelte');
const { library } = await import('$lib/references/library.svelte');
const { files } = await import('$lib/files/store.svelte');
const { default: ProjectsPane } = await import('./ProjectsPane.svelte');

/** Two folders or collections, the second in the first. */
const tree = [
  { id: 'loaves', name: 'Loaves', parent: null, order: 'a', entries: [] },
  { id: 'ovens', name: 'Ovens', parent: 'loaves', order: 'b', entries: [] },
];

let done = () => {};
/** The keys that go on to the window, which does them in the document beside. */
const passed = vi.fn();
beforeEach(() => {
  projects.loaded = true;
  homeUndo.done = [];
  homeUndo.undone = [];
  passed.mockReset();
  window.addEventListener('keydown', passed);
});
afterEach(() => {
  window.removeEventListener('keydown', passed);
  done();
  done = () => {};
  listPane.which = 'documents';
});

/** The pane, and what presses a key with Ctrl in a list of it: the letter it writes, and where it is on the keyboard. */
function shown(which: typeof listPane.which, list: string) {
  listPane.which = which;
  const pane = mount(ProjectsPane, { target: document.body });
  flushSync();
  done = () => void unmount(pane);
  return (key: string, code: string) => {
    const init = { key, code, ctrlKey: true, bubbles: true, cancelable: true };
    document.querySelector(list)!.dispatchEvent(new KeyboardEvent('keydown', init));
  };
}

describe('undo in the pane at the left', () => {
  it('is Ctrl with the key that writes a Z, wherever that is, and undoes what was done in the list', async () => {
    const change = { message: 'Moved', undo: vi.fn(async () => {}), redo: vi.fn(async () => {}) };
    homeUndo.remember(change, { quietly: true });
    const press = shown('documents', '.list[role="tree"]');
    // The W of a French keyboard is where others have the Z: it closes a side.
    press('w', 'KeyZ');
    expect(passed).toHaveBeenCalledTimes(1);
    // The Z of a German one is where others have the Y.
    press('z', 'KeyY');
    expect(passed).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(change.undo).toHaveBeenCalledTimes(1));
  });

  it.each(['references', 'files'] as const)(
    'undoes nothing in the document beside while the list of %s has the focus',
    (which) => {
      const press = shown(which, `[data-list="${which}"] *`);
      press('z', 'KeyZ');
      press('Z', 'KeyZ');
      press('y', 'KeyY');
      expect(passed).not.toHaveBeenCalled();
      press('w', 'KeyW');
      expect(passed).toHaveBeenCalledTimes(1);
    },
  );
});

describe('the focus in the list of documents', () => {
  const info = (id: string, name: string) =>
    ({ id, name, created: '', modified: '', maps: [], words: 0, references: 0 }) as never;
  const row = (id: string) => document.querySelector<HTMLElement>(`[data-row="p:${id}"]`);
  const settled = async () => {
    flushSync();
    await tick();
    flushSync();
    await tick();
  };

  it('stays in the list where the row that has it goes, so that Ctrl+Z is the list’s', async () => {
    projects.list = [info('a', 'Aeneid'), info('b', 'Iliad'), info('c', 'Odyssey')];
    shown('documents', '.list[role="tree"]');
    await settled();
    row('b')!.focus();
    projects.list = projects.list.filter((p) => p.id !== 'b');
    await settled();
    expect(document.activeElement).toBe(row('c'));
    // The last of them gone, the one that is last then has it.
    projects.list = projects.list.filter((p) => p.id !== 'c');
    await settled();
    expect(document.activeElement).toBe(row('a'));
    projects.list = [];
  });

  it('is not taken where something else has it', async () => {
    projects.list = [info('a', 'Aeneid'), info('b', 'Iliad')];
    shown('documents', '.list[role="tree"]');
    await settled();
    projects.list = projects.list.slice(1);
    await settled();
    expect(document.activeElement).toBe(document.body);
    projects.list = [];
  });
});

describe('the lists gone through by the keys', () => {
  const press = (key: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    document.activeElement!.dispatchEvent(event);
    flushSync();
    return event.defaultPrevented;
  };
  const words = () => document.activeElement!.querySelector('.name')?.textContent;

  it('leaves the buttons over the documents to be pressed, and Tab to go on from them', async () => {
    projects.list = [{ id: 'a', name: 'Aeneid', maps: [] } as never];
    shown('documents', '.list[role="tree"]');
    flushSync();
    document.querySelector<HTMLElement>('[data-row="p:a"]')!.focus();
    document.querySelector<HTMLElement>('[data-projects-sort]')!.focus();
    expect(['Tab', 'Enter', 'ArrowDown', 'x'].map((key) => press(key))).toEqual(
      Array(4).fill(false),
    );
    // What stands in a row is done by its keys, and is not come to by itself.
    expect(document.querySelector<HTMLElement>('[data-row] .row-menu')!.tabIndex).toBe(-1);
    projects.list = [];
  });

  it.each([
    ['references', 'collection', () => library.setCollections(tree as never)],
    ['files', 'folder', () => files.setFolders(tree as never)],
  ] as const)('goes from row to row in the list of %s, and folds and unfolds', (which, of, put) => {
    put();
    shown(which, '[data-place-row]');
    const row = (id: string) => document.querySelector<HTMLElement>(`[data-${of}="${id}"]`);
    row('loaves')!.focus();
    expect(row('loaves')!.getAttribute('aria-expanded')).toBe('true');
    press('ArrowDown');
    expect(words()).toBe('Ovens');
    // At the last it stays, and the key is not left to the text beside.
    expect(press('ArrowDown')).toBe(true);
    expect(words()).toBe('Ovens');
    press('Home');
    expect(document.activeElement).toBe(document.querySelector('[data-place-row]'));
    press('End');
    press('ArrowUp');
    expect(words()).toBe('Loaves');
    press('ArrowLeft');
    expect(row('ovens')).toBeNull();
    expect(row('loaves')!.getAttribute('aria-expanded')).toBe('false');
    press('ArrowRight');
    expect(row('ovens')).not.toBeNull();
  });

  it('gives the row the focus again where the name of it was not changed', async () => {
    library.setCollections(tree as never);
    shown('references', '[data-place-row]');
    const loaves = () => document.querySelector<HTMLElement>('[data-collection="loaves"]');
    for (const key of ['Escape', 'Enter']) {
      loaves()!.focus();
      press('F2');
      await vi.waitFor(() => expect(document.querySelector('.naming input')).not.toBeNull());
      document.querySelector<HTMLElement>('.naming input')!.focus();
      press(key);
      await vi.waitFor(() => expect(document.activeElement).toBe(loaves()));
    }
  });
});
