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

const { flushSync, mount, unmount } = await import('svelte');
const { homeUndo } = await import('$lib/projects/changes/undo.svelte');
const { projects } = await import('$lib/projects/projects.svelte');
const { listPane } = await import('$lib/sides/list.svelte');
const { default: ProjectsPane } = await import('./ProjectsPane.svelte');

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
