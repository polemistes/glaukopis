import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PagePlan } from './plan';

// The strip is mounted and its keys are pressed, so with the browser's Svelte.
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
vi.stubGlobal(
  'IntersectionObserver',
  class {
    observe() {}
    disconnect() {}
  },
);

const { flushSync, mount, unmount } = await import('svelte');
const { default: PageStrip } = await import('./PageStrip.svelte');

let done: (() => void) | undefined;
afterEach(() => done?.());

/** A strip of ten pages with the third selected, and the list that has its keys. */
function strip(onselect: (pages: number[]) => void): HTMLElement {
  const target = document.createElement('div');
  document.body.append(target);
  const shown = mount(PageStrip, {
    target,
    props: {
      path: '/scan.pdf',
      stored: true,
      pages: 10,
      plan: [] as PagePlan[],
      verdicts: [],
      outline: [],
      selection: [3],
      inView: 3,
      onview: () => {},
      onselect,
      nameOf: (code: string) => code,
    },
  });
  flushSync();
  done = () => {
    unmount(shown);
    target.remove();
  };
  return target.querySelector<HTMLElement>('[role=listbox]')!;
}

describe('the keys of the strip of pages', () => {
  it.each(['a', 'α', 'ф'])('Ctrl+A selects every page where the keyboard writes %s', (key) => {
    const onselect = vi.fn();
    const list = strip(onselect);
    const event = new KeyboardEvent('keydown', {
      key,
      code: 'KeyA',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    list.dispatchEvent(event);
    // Every page is the empty selection.
    expect(onselect).toHaveBeenCalledExactlyOnceWith([]);
    expect(event.defaultPrevented).toBe(true);
  });
});
