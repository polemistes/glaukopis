import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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
// The surfaces are kept on a disk in memory, in the place of the core.
vi.mock('$lib/api/surfaces', async () => {
  const { calls, theDisk } = await import('$lib/surfaces/fixtures');
  return calls(theDisk);
});
// What is asked first is answered here, and what was asked is kept.
const asked = vi.hoisted(() => ({ questions: [] as { title: string }[], answer: true }));
vi.mock('$lib/ui/confirm.svelte', () => ({
  confirm: async (q: { title: string }) => {
    asked.questions.push(q);
    return asked.answer;
  },
}));
// A menu is not opened: what it would hold is kept.
interface Offered {
  label: string;
  checked?: boolean;
  disabled?: boolean;
  action: () => void;
}
const menu = vi.hoisted(() => ({ items: [] as unknown[] }));
vi.mock('$lib/ui/menu.svelte', async (original) => ({
  ...(await original<typeof import('$lib/ui/menu.svelte')>()),
  openContextMenu: (_event: MouseEvent, items: unknown[]) => {
    menu.items = items;
  },
  openMenu: (_at: HTMLElement, items: unknown[]) => {
    menu.items = items;
  },
}));

const { flushSync, mount, tick, unmount } = await import('svelte');
const { theDisk: disk } = await import('$lib/surfaces/fixtures');
const { settings } = await import('$lib/state/settings.svelte');
const { router } = await import('$lib/state/router.svelte');
const { sides } = await import('$lib/sides/sides.svelte');
const { viewing } = await import('$lib/sides/viewing.svelte');
const { surfaces } = await import('$lib/projects/surfaces.svelte');
const { closeSurface, holdSurface } = await import('$lib/surfaces/open.svelte');
const { t } = await import('$lib/i18n');
const { listUi } = await import('$lib/sides/list.svelte');
const { homeUndo } = await import('$lib/projects/changes/undo.svelte');
const { default: SurfacesRows } = await import('./SurfacesRows.svelte');
const { SURFACES_KEY, surfaceKey } = await import('./surfaces-rows');

// jsdom has no dialog that opens over the page: it is open, and closed, by its attribute.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false;
};

// jsdom knows no place on the page: nothing is under a point until a test says what is.
document.elementFromPoint ??= () => null;

let done = () => {};

beforeEach(async () => {
  disk.clear();
  asked.questions = [];
  asked.answer = true;
  menu.items = [];
  settings.value.surfacesUnfolded = false;
  // Unfolded by hand, as most of these tests look at what stands under the row.
  listUi.byHand = new Map([['surfaces', true]]);
  router.replace({ view: 'home' });
});

afterEach(async () => {
  done();
  done = () => {};
  for (const id of [...disk.stored.keys()]) await closeSurface(id);
});

/** What is waited for is let happen, and what follows from it drawn. */
async function settle() {
  for (let i = 0; i < 6; i++) {
    flushSync();
    await tick();
    await new Promise((resolve) => setTimeout(resolve));
  }
  flushSync();
}

/** What a test says the rows of the surfaces take, and what was dropped on them. */
const dropping = {
  takes: undefined as ((payload: { kind: string }, surface: string) => boolean) | undefined,
  dropped: [] as { kind: string; surface: string }[],
};

async function setUp() {
  await surfaces.load();
  const target = document.createElement('div');
  document.body.append(target);
  const state = $state({ selected: null as string | null });
  const rows = mount(SurfacesRows, {
    target,
    props: {
      get selected() {
        return state.selected;
      },
      tabOf: () => -1,
      left: 4,
      step: 14,
      onselect: (key: string) => (state.selected = key),
      takes: (payload, surface) => dropping.takes?.(payload, surface) ?? false,
      ondrop: (event, surface) => dropping.dropped.push({ kind: event.payload.kind, surface }),
    },
  });
  await settle();
  done = () => {
    unmount(rows);
    target.remove();
  };
  const row = (key: string) => target.querySelector<HTMLElement>(`[data-row="${key}"]`);
  /** The surfaces as their rows read, top to bottom. */
  const names = () =>
    Array.from(target.querySelectorAll<HTMLElement>('[data-surface-row]')).map((r) =>
      r.querySelector('.name')!.textContent!.trim(),
    );
  const naming = () => target.querySelector<HTMLInputElement>('[data-naming]');
  const type = async (value: string, key: string) => {
    const input = naming()!;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await settle();
  };
  /** The entries of the menu last opened, by what they say. */
  const offered = () => (menu.items as Offered[]).filter((i) => i.label);
  const entry = (label: string) => offered().find((i) => i.label === label)!;
  return { target, state, rows, row, names, naming, type, offered, entry };
}

describe('the surfaces in the list at the left', () => {
  it('shows under their row the surfaces by name, and none of them where the row is folded', async () => {
    disk.put('b', 'the order of part two');
    disk.put('a', 'Letters to sort');
    disk.put('c', 'Äpfel');
    const { row, names, target } = await setUp();
    expect(row(SURFACES_KEY)!.querySelector('.name')!.textContent).toBe(t('surfaces-title'));
    expect(names()).toEqual(['Äpfel', 'Letters to sort', 'the order of part two']);
    expect(row(SURFACES_KEY)!.getAttribute('aria-expanded')).toBe('true');
    // A press on the row folds what is under it, and another unfolds it.
    row(SURFACES_KEY)!.click();
    flushSync();
    expect(names()).toEqual([]);
    expect(target.querySelector('[data-surfaces]')).toBeNull();
    expect(row(SURFACES_KEY)!.getAttribute('aria-expanded')).toBe('false');
    row(SURFACES_KEY)!.click();
    flushSync();
    expect(names()).toHaveLength(3);
  });

  it('is folded at the start unless its menu says otherwise, as a folder is', async () => {
    disk.put('a', 'Letters');
    listUi.byHand = new Map();
    const { row, names, entry } = await setUp();
    expect(names()).toEqual([]);
    row(SURFACES_KEY)!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    expect(entry(t('home-folder-open-at-start')).checked).toBe(false);
    entry(t('home-folder-open-at-start')).action();
    flushSync();
    expect(settings.value.surfacesUnfolded).toBe(true);
    expect(names()).toEqual(['Letters']);
  });

  it('names a new surface at once in its row, makes it, selects it and shows it', async () => {
    disk.put('a', 'Letters');
    const { target, state, names, naming, type } = await setUp();
    target.querySelector<HTMLElement>('[data-new-surface]')!.click();
    await settle();
    expect(naming()).not.toBeNull();
    expect(document.activeElement).toBe(naming());
    await type('  The order   of part two ', 'Enter');
    expect(naming()).toBeNull();
    expect(names()).toEqual(['Letters', 'The order of part two']);
    const made = surfaces.list.find((s) => s.name === 'The order of part two')!;
    expect(disk.stored.get(made.id)?.name).toBe('The order of part two');
    expect(state.selected).toBe(surfaceKey(made.id));
    expect(location.hash).toBe(`#/surface/${made.id}`);
  });

  it('makes nothing of a name of nothing, nor where the naming is left by Escape', async () => {
    const { rows, names, naming, type } = await setUp();
    rows.newSurface();
    await settle();
    await type('   ', 'Enter');
    expect(naming()).toBeNull();
    rows.newSurface();
    await settle();
    await type('Never made', 'Escape');
    expect(naming()).toBeNull();
    expect(names()).toEqual([]);
    expect(disk.stored.size).toBe(0);
  });

  it('unfolds the row for a new surface asked for from elsewhere, as by the menu at the head of the list', async () => {
    listUi.byHand = new Map();
    const { naming, names, type } = await setUp();
    expect(naming()).toBeNull();
    surfaces.askNew();
    await settle();
    expect(naming()).not.toBeNull();
    await type('From the menu', 'Enter');
    expect(names()).toEqual(['From the menu']);
  });

  it('shows a surface by a press on its row, and marks the one shown', async () => {
    disk.put('a', 'Letters');
    disk.put('b', 'Part two');
    const { row, state } = await setUp();
    row(surfaceKey('b'))!.click();
    expect(location.hash).toBe('#/surface/b');
    expect(state.selected).toBe(surfaceKey('b'));
    await settle();
    expect(router.route).toEqual({ view: 'surface', surface: 'b' });
    // As the view of the sides says what they show.
    viewing.surfaces = [{ id: 'b', focused: true }];
    flushSync();
    expect(row(surfaceKey('b'))!.dataset.current).toBe('');
    expect(row(surfaceKey('b'))!.getAttribute('aria-current')).toBe('page');
    expect(row(surfaceKey('a'))!.dataset.current).toBeUndefined();
    // Folded over the one shown, the row itself is marked, quietly.
    row(SURFACES_KEY)!.click();
    flushSync();
    expect(row(SURFACES_KEY)!.classList.contains('shown')).toBe(true);
    viewing.surfaces = [];
  });

  it('renames a surface in its row, in the list and in its top element, and the change is undone', async () => {
    disk.put('a', 'Letters');
    const { rows, names, naming, type, state } = await setUp();
    rows.rename(surfaceKey('a'));
    await settle();
    expect(naming()!.value).toBe('Letters');
    await type('Letters to sort', 'Enter');
    await settle();
    expect(names()).toEqual(['Letters to sort']);
    expect(state.selected).toBe(surfaceKey('a'));
    const held = await holdSurface('a');
    expect(held.project.name).toBe('Letters to sort');
    held.release();
    await homeUndo.undo();
    await settle();
    expect(names()).toEqual(['Letters']);
    // A letter typed on the row begins the new name with it.
    rows.rename(surfaceKey('a'), 'P');
    await settle();
    expect(naming()!.value).toBe('P');
    await type('Part two', 'Enter');
    await settle();
    expect(names()).toEqual(['Part two']);
    // Left by Escape, or with the name it had, nothing is renamed.
    rows.rename(surfaceKey('a'));
    await settle();
    await type('Never', 'Escape');
    expect(names()).toEqual(['Part two']);
  });

  it('deletes a surface when that is confirmed, closes the side where it was shown, and brings it back by undo', async () => {
    disk.put('a', 'Letters');
    disk.put('b', 'Part two');
    const { rows, names } = await setUp();
    // Not confirmed: it stays.
    asked.answer = false;
    rows.remove(surfaceKey('a'));
    await settle();
    expect(names()).toEqual(['Letters', 'Part two']);
    expect(asked.questions).toHaveLength(1);

    asked.answer = true;
    sides.openSurface('a');
    rows.remove(surfaceKey('a'));
    await settle();
    expect(names()).toEqual(['Part two']);
    expect(disk.stored.has('a')).toBe(false);
    expect(disk.trash.size).toBe(1);
    expect(sides.sides).toEqual([]);

    await homeUndo.undo();
    await settle();
    expect(names()).toEqual(['Letters', 'Part two']);
    expect(disk.trash.size).toBe(0);
    await homeUndo.redo();
    await settle();
    expect(names()).toEqual(['Part two']);
  });

  it('says in the menu of the row how many are deleted, and brings one back from there', async () => {
    disk.put('a', 'Letters');
    const { rows, row, names, entry } = await setUp();
    const deleted = (count: number) => entry(t('surfaces-deleted', { count }));
    row(SURFACES_KEY)!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    expect(deleted(0).disabled).toBe(true);
    rows.remove(surfaceKey('a'));
    await settle();
    row(SURFACES_KEY)!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    expect(deleted(1).disabled).toBe(false);
    // Opened, the dialog of what was deleted lists it, and brings it back.
    deleted(1).action();
    await settle();
    const dialog = document.querySelector('dialog')!;
    expect(dialog.textContent).toContain(t('surfaces-trash-title'));
    expect(dialog.textContent).toContain('Letters');
    const back = Array.from(dialog.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === t('home-restore'),
    )!;
    back.click();
    await settle();
    expect(names()).toEqual(['Letters']);
    expect(disk.trash.size).toBe(0);
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('takes on the row of a surface what whoever shows the rows says it takes, and hands the drop over', async () => {
    disk.put('a', 'Letters');
    disk.put('b', 'Part two');
    const { row } = await setUp();
    const { outsideDrop } = await import('$lib/ui/drag.svelte');
    // jsdom knows no place on the page: what is dropped is over the row of the second surface.
    const over = vi.spyOn(document, 'elementFromPoint').mockReturnValue(row(surfaceKey('b'))!);
    try {
      dropping.dropped = [];
      // Nothing is taken until it is said.
      dropping.takes = undefined;
      expect(outsideDrop({ kind: 'elements', data: null, label: '' }, 5, 5)).toBe(false);
      // Elements are taken, on the second surface alone; a folder is not.
      dropping.takes = (payload, surface) => payload.kind === 'elements' && surface === 'b';
      expect(outsideDrop({ kind: 'folder', data: null, label: '' }, 5, 5)).toBe(false);
      expect(outsideDrop({ kind: 'elements', data: null, label: '' }, 5, 5)).toBe(true);
      expect(dropping.dropped).toEqual([{ kind: 'elements', surface: 'b' }]);
    } finally {
      over.mockRestore();
      dropping.takes = undefined;
    }
  });

  it('offers on a surface what is done to it, with the keys that do the same', async () => {
    disk.put('a', 'Letters');
    const { rows, row, offered } = await setUp();
    row(surfaceKey('a'))!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    expect(offered().map((i) => i.label)).toEqual([
      t('home-open'),
      t('home-open-window'),
      t('common-rename'),
      t('common-delete'),
    ]);
    // And the keys of the list are given these rows, the row first.
    expect(rows.keyRows().map((r) => r.key)).toEqual([SURFACES_KEY, surfaceKey('a')]);
    expect(rows.owns(surfaceKey('a')) && rows.owns(SURFACES_KEY)).toBe(true);
    expect(rows.owns('p:a')).toBe(false);
  });
});
