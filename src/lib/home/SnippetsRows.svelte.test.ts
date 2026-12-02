import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from '$lib/notebook/tree/snippets.svelte';

// The rows are mounted and changed under them, so with the browser's Svelte:
// the tests otherwise run with the server's, in which nothing is followed.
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
// What is asked first is answered here: yes, and what was asked is kept.
const asked = vi.hoisted(() => ({ questions: [] as { title: string; message?: string }[] }));
vi.mock('$lib/ui/confirm.svelte', () => ({
  confirm: async (q: { title: string; message?: string }) => {
    asked.questions.push(q);
    return true;
  },
}));
// The menu of the right button is not opened: what it would hold is kept.
interface Offered {
  label: string;
  checked?: boolean;
  action: () => void;
}
const menu = vi.hoisted(() => ({ items: [] as unknown[] }));
vi.mock('$lib/ui/menu.svelte', async (original) => ({
  ...(await original<typeof import('$lib/ui/menu.svelte')>()),
  openContextMenu: (_event: MouseEvent, items: unknown[]) => {
    menu.items = items;
  },
}));
const opened = vi.hoisted(() => ({ tree: null as unknown }));
vi.mock('$lib/notebook/tree/open.svelte', () => ({
  theSnippets: {
    get current() {
      return opened.tree;
    },
    failure: null,
    open: async () => opened.tree,
  },
}));

const { flushSync, mount, tick, unmount } = await import('svelte');
const { treeKeptNowhere } = await import('$lib/notebook/tree/snippets.svelte');
const { FIRST_BOX } = await import('$lib/notebook/model/boxes');
const { settings } = await import('$lib/state/settings.svelte');
const { listUi } = await import('./list.svelte');
const { t } = await import('$lib/i18n');
const { pageView } = await import('$lib/notebook/page-view.svelte');
const { right } = await import('$lib/notebook/right.svelte');
const { default: SnippetsRows } = await import('./SnippetsRows.svelte');
const { folderKey, SNIPPETS_KEY, snippetKey, stackKey } = await import('./snippets-rows');

let done = () => {};

beforeEach(() => {
  settings.value.snippetsList = { unfolded: [] };
  settings.value.snippetsUnfolded = false;
  // Unfolded by hand, as most of these tests look at what stands under the row.
  listUi.byHand = new Map([['snippets', true]]);
  settings.value.notebookView = { ...settings.value.notebookView, box: null, stack: null };
});

afterEach(() => {
  done();
  done = () => {};
  asked.questions = [];
});

function setUp(tree: SnippetTree) {
  opened.tree = tree;
  const target = document.createElement('div');
  document.body.append(target);
  const state = $state({ selected: null as string | null });
  const rows = mount(SnippetsRows, {
    target,
    props: {
      get selected() {
        return state.selected;
      },
      tabOf: () => -1,
      left: 4,
      step: 14,
      onselect: (key: string) => (state.selected = key),
    },
  });
  flushSync();
  done = () => {
    unmount(rows);
    target.remove();
  };
  /** The rows of the folders, each as it reads: its name and its count. */
  const folders = () =>
    Array.from(target.querySelectorAll<HTMLElement>('[data-row-kind="folder"]')).map((r) => ({
      id: r.dataset.boxRow!,
      name: r.querySelector('.name')!.textContent!.trim(),
      count: r.querySelector('.count')!.textContent!.trim(),
      tray: r.querySelector('svg.lucide-inbox') !== null,
    }));
  const row = (key: string) => target.querySelector<HTMLElement>(`[data-row="${key}"]`)!;
  const naming = () => target.querySelector<HTMLInputElement>('[data-naming]');
  const type = async (value: string, key: string) => {
    const input = naming()!;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    flushSync();
    await tick();
    await Promise.resolve();
    flushSync();
  };
  return { target, state, rows, folders, row, naming, type };
}

describe('Snippets in the list at the left', () => {
  it('shows under its row the folders, the first as Unsorted with the tray, each with how many snippets it holds', () => {
    const nb = treeKeptNowhere();
    const homer = nb.addBox('Homer');
    const plato = nb.addBox('Plato');
    nb.addSnippet();
    nb.addSnippet({ box: homer });
    nb.addSnippet({ box: homer });
    const { folders, row } = setUp(nb);
    expect(folders()).toEqual([
      { id: FIRST_BOX, name: 'Unsorted', count: '1', tray: true },
      { id: homer, name: 'Homer', count: '2', tray: false },
      { id: plato, name: 'Plato', count: '0', tray: false },
    ]);
    expect(row(SNIPPETS_KEY).querySelector('.count')!.textContent).toBe('3');
    expect(row(folderKey(homer)).dataset.rowParent).toBe(SNIPPETS_KEY);
  });

  it('folds away the folders while the program runs, and unfolds them again', () => {
    const nb = treeKeptNowhere();
    nb.addBox('Homer');
    const { folders, target } = setUp(nb);
    expect(folders()).toHaveLength(2);
    target.querySelector<HTMLElement>('[data-snippets-fold]')!.click();
    flushSync();
    expect(listUi.snippetsUnfolded).toBe(false);
    expect(folders()).toEqual([]);
    target.querySelector<HTMLElement>('[data-snippets-fold]')!.click();
    flushSync();
    expect(folders()).toHaveLength(2);
  });

  it('is folded at the start unless its menu says Unfolded at start, as a folder is', () => {
    const nb = treeKeptNowhere();
    nb.addBox('Homer');
    listUi.byHand = new Map();
    const { folders, target, row } = setUp(nb);
    expect(folders()).toEqual([]);
    row(SNIPPETS_KEY).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    const atStart = (menu.items as Offered[]).find(
      (item) => item.label === t('home-folder-open-at-start'),
    )!;
    expect(atStart.checked).toBe(false);
    atStart.action();
    flushSync();
    expect(settings.value.snippetsUnfolded).toBe(true);
    expect(folders()).toHaveLength(2);
    // Folded by hand, it stays as it was put while the program runs.
    target.querySelector<HTMLElement>('[data-snippets-fold]')!.click();
    flushSync();
    expect(folders()).toEqual([]);
  });

  it('shows all snippets for a press on Snippets, a folder for a press on it; a stack or a snippet pressed is asked to be shown at the right, and the folder stays', () => {
    const nb = treeKeptNowhere();
    const homer = nb.addBox('Homer');
    const snippet = nb.addSnippet({ box: homer });
    const stack = nb.stack([nb.addSnippet({ box: homer })])!;
    settings.value.snippetsList = { unfolded: [homer] };
    const { row, state } = setUp(nb);
    row(folderKey(homer)).click();
    flushSync();
    expect([pageView.box, pageView.stack]).toEqual([homer, null]);
    expect(state.selected).toBe(folderKey(homer));
    row(stackKey(stack)).click();
    flushSync();
    expect(right.take()).toEqual({ kind: 'stack', id: stack });
    expect(state.selected).toBe(stackKey(stack));
    row(snippetKey(snippet)).click();
    flushSync();
    expect(right.take()).toEqual({ kind: 'snippet', id: snippet });
    expect(pageView.box).toBe(homer);
    row(SNIPPETS_KEY).click();
    flushSync();
    expect([pageView.box, pageView.stack]).toEqual([null, null]);
  });

  it('shows under a folder unfolded by hand its loose stacks by name and then its loose snippets, kept so; folded at first', () => {
    const nb = treeKeptNowhere();
    const homer = nb.addBox('Homer');
    const ten = nb.stack([nb.addSnippet({ box: homer })])!;
    nb.renameStack(ten, 'Book 10');
    const two = nb.stack([nb.addSnippet({ box: homer })])!;
    nb.renameStack(two, 'Book 2');
    const loose = nb.addSnippet({ box: homer, name: 'A note' });
    const { target, row } = setUp(nb);
    const under = () =>
      Array.from(target.querySelectorAll<HTMLElement>('[data-box-stack], [data-box-snippet]')).map(
        (r) => r.querySelector('.words')!.textContent,
      );
    expect(under()).toEqual([]);
    expect(row(folderKey(homer)).dataset.rowHolds).toBe('');
    row(folderKey(homer)).querySelector<HTMLElement>('.fold')!.click();
    flushSync();
    expect(settings.value.snippetsList.unfolded).toEqual([homer]);
    expect(under()).toEqual(['Book 2', 'Book 10', 'A note']);
    expect(row(folderKey(homer)).nextElementSibling?.getAttribute('data-box-stack')).toBe(two);
    expect(row(snippetKey(loose)).dataset.rowParent).toBe(folderKey(homer));
    // A stack unfolds to what it holds, a step further in.
    row(stackKey(two)).querySelector<HTMLElement>('.fold')!.click();
    flushSync();
    expect(under()).toHaveLength(4);
    const inTwo = nb.stacks.get(two)!.snippets[0];
    expect(row(snippetKey(inTwo)).dataset.rowParent).toBe(stackKey(two));
    expect(Number(row(snippetKey(inTwo)).dataset.depth)).toBe(3);
    row(folderKey(homer)).querySelector<HTMLElement>('.fold')!.click();
    flushSync();
    expect(under()).toEqual([]);
  });

  it('marks the row of what lies on the surface itself', () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet({ name: 'Placed' });
    const b = nb.addSnippet({ name: 'Not' });
    nb.place([{ id: a, at: { x: 10, y: 10 } }]);
    settings.value.snippetsList = { unfolded: [FIRST_BOX] };
    const { row } = setUp(nb);
    expect(row(snippetKey(a)).querySelector('[data-lies-on]')).not.toBeNull();
    expect(row(snippetKey(b)).querySelector('[data-lies-on]')).toBeNull();
    expect(row(snippetKey(a)).querySelector('[data-lies-on]')!.getAttribute('aria-label')).toBe(
      'On the surface',
    );
  });

  it('draws only the rows near the view of a folder of many, and gives the keys all of them, a row brought into view drawn', () => {
    const nb = treeKeptNowhere();
    const ids = nb.transact(() =>
      Array.from({ length: 400 }, (_, i) => nb.addSnippet({ name: `N ${i}` })),
    );
    settings.value.snippetsList = { unfolded: [FIRST_BOX] };
    const { target, rows } = setUp(nb);
    const drawn = target.querySelectorAll('[data-box-snippet]').length;
    expect(drawn).toBeGreaterThan(20);
    expect(drawn).toBeLessThan(100);
    const keys = rows.keyRows();
    expect(keys).toHaveLength(402);
    expect(keys[0]).toMatchObject({ key: SNIPPETS_KEY, unfolded: true });
    expect(keys[1]).toMatchObject({ key: folderKey(FIRST_BOX), kind: 'folder', unfolded: true });
    expect(keys[2]).toMatchObject({
      kind: 'element',
      parent: folderKey(FIRST_BOX),
      changeable: false,
    });
    const last = keys[401].key;
    expect(target.querySelector(`[data-row="${last}"]`)).toBeNull();
    rows.bringIntoView(last);
    flushSync();
    expect(target.querySelector(`[data-row="${last}"]`)).not.toBeNull();
    expect(ids).toHaveLength(400);
  });

  it('makes a folder named in place by the + on Snippets: Enter keeps it, Escape gives it up', async () => {
    const nb = treeKeptNowhere();
    const { target, naming, type, folders } = setUp(nb);
    target.querySelector<HTMLElement>('[data-new-box]')!.click();
    flushSync();
    await tick();
    expect(naming()).not.toBeNull();
    await type('Escaped', 'Escape');
    expect(nb.boxes).toHaveLength(1);
    target.querySelector<HTMLElement>('[data-new-box]')!.click();
    flushSync();
    await tick();
    await type('Homer', 'Enter');
    expect(nb.boxes.map((b) => b.name)).toEqual(['', 'Homer']);
    expect(folders().map((r) => r.name)).toEqual(['Unsorted', 'Homer']);
  });

  it('renames a folder in place by two presses, and as the keys ask, beginning with a letter typed', async () => {
    const nb = treeKeptNowhere();
    const homer = nb.addBox('Homer');
    const { row, type, rows } = setUp(nb);
    row(folderKey(homer)).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    flushSync();
    await tick();
    await type('The Iliad', 'Enter');
    expect(nb.boxes[1].name).toBe('The Iliad');
    rows.rename(folderKey(FIRST_BOX), 'I');
    flushSync();
    await tick();
    await type('Inbox', 'Enter');
    expect(nb.boxes[0].name).toBe('Inbox');
    rows.rename(folderKey(FIRST_BOX));
    flushSync();
    await tick();
    await type('', 'Enter');
    expect(nb.boxes[0].name).toBe('');
    expect(row(folderKey(FIRST_BOX)).textContent).toContain('Unsorted');
  });

  it('deletes a folder as the keys ask, first asking where it holds snippets, which go to the first; never the first', async () => {
    const nb = treeKeptNowhere();
    const empty = nb.addBox('Empty');
    const full = nb.addBox('Full');
    const snippet = nb.addSnippet({ box: full });
    pageView.setBox(full);
    const { rows } = setUp(nb);
    rows.remove(folderKey(FIRST_BOX));
    rows.remove(folderKey(empty));
    await tick();
    expect(asked.questions).toEqual([]);
    expect(nb.boxes.map((b) => b.name)).toEqual(['', 'Full']);
    rows.remove(folderKey(full));
    await tick();
    await Promise.resolve();
    flushSync();
    expect(asked.questions[0]).toMatchObject({
      title: 'Delete Full?',
      message: 'The snippet in it goes to Unsorted.',
    });
    expect(nb.boxes).toHaveLength(1);
    expect(nb.snippet(snippet)!.box).toBe(FIRST_BOX);
    expect(pageView.box).toBe(FIRST_BOX);
  });

  it('the menu of a folder makes it the one where snippets from outside come, marked by the tray; chosen again, the first is', () => {
    const nb = treeKeptNowhere();
    const homer = nb.addBox('Homer');
    const { row, folders } = setUp(nb);
    const offered = (id: string) => {
      row(folderKey(id)).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
      return (menu.items as Offered[]).find((i) => i.label === 'Snippets from outside come here')!;
    };
    expect(offered(FIRST_BOX).checked).toBe(true);
    offered(homer).action();
    flushSync();
    expect(nb.receiving).toBe(homer);
    expect(folders().map((r) => r.tray)).toEqual([false, true]);
    offered(homer).action();
    flushSync();
    expect(nb.receiving).toBe(FIRST_BOX);
  });

  it('moves a folder up and down among the others as the keys ask; the first stays first', () => {
    const nb = treeKeptNowhere();
    const a = nb.addBox('A');
    const b = nb.addBox('B');
    const { rows } = setUp(nb);
    rows.shift(folderKey(b), -1);
    flushSync();
    expect(nb.boxes.map((x) => x.name)).toEqual(['', 'B', 'A']);
    rows.shift(folderKey(b), -1);
    rows.shift(folderKey(FIRST_BOX), 1);
    flushSync();
    expect(nb.boxes.map((x) => x.id)).toEqual([FIRST_BOX, b, a]);
    rows.shift(folderKey(b), 1);
    flushSync();
    expect(nb.boxes.map((x) => x.id)).toEqual([FIRST_BOX, a, b]);
  });
});
