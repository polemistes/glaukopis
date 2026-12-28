import { afterEach, describe, expect, it, vi } from 'vitest';

// The list is mounted and chosen from, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

const { flushSync, mount, unmount } = await import('svelte');
const { default: Select } = await import('./Select.svelte');

let done = () => {};
afterEach(() => done());

/** A list with the second chosen, and what is done with it as the web view does it. */
function shown(again: boolean) {
  const told = vi.fn();
  const options = ['a', 'b'].map((value) => ({ value, label: value }));
  const props = { value: 'b', options, again, onchange: told };
  const list = mount(Select, { target: document.body, props });
  flushSync();
  done = () => void unmount(list);
  const select = document.querySelector('select')!;
  const does = (event: Event) => select.dispatchEvent(event);
  return {
    told,
    select,
    open: () => does(new MouseEvent('mousedown', { bubbles: true })),
    key: (key: string) => does(new KeyboardEvent('keydown', { key, bubbles: true })),
    leave: () => does(new FocusEvent('blur')),
    /** It tells of what is chosen only where that is another than was chosen as it opened. */
    choose(at: number) {
      if (select.selectedIndex === at) return;
      select.selectedIndex = at;
      does(new Event('change', { bubbles: true }));
    },
  };
}

describe('what is chosen in a list already', () => {
  it('is told once more only where it goes for others too', () => {
    for (const again of [false, true]) {
      const { told, open, choose } = shown(again);
      open();
      choose(1);
      expect(told.mock.calls).toEqual(again ? [['b']] : []);
      done();
    }
    done = () => {};
  });

  it('is so again where the list was opened and left, and the keys go on from there', () => {
    const { told, select, open, key, leave } = shown(true);
    open();
    leave();
    expect(select.value).toBe('b');
    key('Enter');
    key('ArrowUp');
    expect(select.value).toBe('b');
    expect(told).not.toHaveBeenCalled();
  });
});
