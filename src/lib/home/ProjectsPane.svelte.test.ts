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

// There is no layout here, and nothing to scroll.
Element.prototype.scrollIntoView = () => {};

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

describe('an element moved with Alt and the arrows in the list, and Ctrl+Z', () => {
  /**
   * The list beside an open document of three elements, the third with three under it, where something was written in
   * the first; and before that a folder was moved in the list. One of the six has the focus in the list. A key that the
   * list does not take comes to the window, which gives it to the document of the side with the focus, as `ProjectView`
   * has it. With `another`, a second document is open beside it and has the focus.
   */
  async function beside(from: number, another = false) {
    const { Project } = await import('$lib/project/model/project.svelte');
    const { PROJECT } = await import('$lib/project/model/types');
    const { writeBody } = await import('$lib/project/model/blocks');
    const { shortcuts } = await import('$lib/shell/keys.svelte');
    const project = new Project(null);
    project.begin('Book');
    const ids = ['One', 'Two', 'Three'].map((title) => project.addChild(PROJECT, { title })!);
    ids.push(...['a', 'b', 'c'].map((title) => project.addChild(ids[2], { title })!));
    project.checkpoint();
    // Something is written in the text of the first.
    const said = { kind: 'text' as const, text: 'Sing, goddess', marks: {} };
    const para = { kind: 'paragraph' as const, name: 'text', indent: 0, content: [said] };
    project.transact(() => writeBody(project.fragment(ids[0], 'body')!, [para] as never));
    project.checkpoint();
    const folder = { message: 'Moved', undo: vi.fn(async () => {}), redo: vi.fn(async () => {}) };
    homeUndo.remember(folder, { quietly: true });

    projects.list = [
      { id: 'book', name: 'Book', created: '', modified: '', maps: [], words: 0 } as never,
    ];
    const other = new Project(null);
    other.begin('Other');
    other.checkpoint();
    other.addChild(PROJECT, { title: 'Written there' });
    if (another) projects.list = [...projects.list, { ...projects.list[0], id: 'other' }];
    const side = { id: 'book', project, at: PROJECT, focused: !another };
    const beside = { id: 'other', project: other, at: PROJECT, focused: true };
    const pane = mount(ProjectsPane, {
      target: document.body,
      props: { sides: another ? [side, beside] : [side] },
    });
    const active = another ? other : project;
    const unbind = shortcuts.bind({
      undo: () => active.undo(),
      redo: () => active.redo(),
      'redo-y': () => active.redo(),
    });
    const inWindow = (event: KeyboardEvent) => void shortcuts.handle(event);
    window.addEventListener('keydown', inWindow);
    done = () => {
      window.removeEventListener('keydown', inWindow);
      unbind();
      void unmount(pane);
      projects.list = [];
    };
    const settle = async () => {
      for (let n = 0; n < 4; n++) {
        flushSync();
        await tick();
      }
      await new Promise((later) => setTimeout(later));
    };
    await settle();
    const row = (id: string) => document.querySelector<HTMLElement>(`[data-element="${id}"]`);
    if (!row(ids[0])) {
      document.querySelector<HTMLElement>('[data-row="p:book"] .fold')!.click();
      await settle();
    }
    if (from > 2 && !row(ids[from])) {
      row(ids[2])!.querySelector<HTMLElement>('.fold')!.click();
      await settle();
    }
    row(ids[from])!.focus();
    /** Presses a key where the focus is, and says where the focus is after it. */
    const press = async (key: string, how: KeyboardEventInit) => {
      const init = { key, bubbles: true, cancelable: true, ...how };
      (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', init));
      await settle();
      return document.activeElement === row(ids[from]) ? 'row' : document.activeElement?.tagName;
    };
    /** The names of the elements as they stand, each with those under it. */
    const names = (under = PROJECT, of = project): string =>
      (of.tree().children.get(under) ?? [])
        .map((id) => `${of.node(id)!.title}${names(id, of) && `(${names(id, of)})`}`)
        .join(' ');
    const text = () => JSON.stringify(project.blocksOf(ids[0])).includes('Sing, goddess');
    return { press, names, text, folder, there: () => names(PROJECT, other) };
  }

  const back = 'One Two Three(a b c)';
  const ways: [string, number, string, string][] = [
    ['up', 1, 'ArrowUp', 'Two One Three(a b c)'],
    ['down', 0, 'ArrowDown', 'Two One Three(a b c)'],
    ['under the one before it', 1, 'ArrowRight', 'One(Two) Three(a b c)'],
    ['out of the one it is under', 3, 'ArrowLeft', 'One Two Three(b c) a'],
  ];

  it.each(ways)('takes back the move %s and nothing else, and does it again', async (...way) => {
    const [, from, key, moved] = way;
    const { press, names, text, folder } = await beside(from);
    expect(names()).toBe(back);
    await press(key, { altKey: true });
    expect(names()).toBe(moved);
    await press('z', { ctrlKey: true });
    const others = () => [text(), folder.undo.mock.calls.length];
    expect([names(), ...others()]).toEqual([back, true, 0]);
    await press('z', { ctrlKey: true, shiftKey: true });
    expect([names(), ...others()]).toEqual([moved, true, 0]);
  });

  it.each(ways)('leaves the focus on the element that was moved %s', async (_, from, key) => {
    const { press } = await beside(from);
    expect(await press(key, { altKey: true })).toBe('row');
  });

  it.each(ways)(
    'takes back the move %s, and nothing in the document beside, which has the focus',
    async (_, from, key) => {
      const { press, names, there } = await beside(from, true);
      expect([names(), there()]).toEqual([back, 'Written there']);
      await press(key, { altKey: true });
      await press('z', { ctrlKey: true });
      expect([names(), there()]).toEqual([back, 'Written there']);
    },
  );

  it('does not put the document in the trash, where it was made in the list before', async () => {
    const { projectMade } = await import('$lib/projects/changes/changes');
    const closed = vi.spyOn(projects, 'closed').mockResolvedValue(undefined as never);
    const remove = vi.spyOn(projects, 'remove').mockResolvedValue(undefined as never);
    const { press } = await beside(1);
    homeUndo.done = [];
    projectMade({ id: 'book', name: 'Book' }, undefined, { quietly: true });
    await press('ArrowUp', { altKey: true });
    await press('z', { ctrlKey: true });
    const gone = remove.mock.calls.flat();
    closed.mockRestore();
    remove.mockRestore();
    expect(gone).toEqual([]);
  });
});
