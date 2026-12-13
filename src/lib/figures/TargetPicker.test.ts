import { afterEach, describe, expect, it, vi } from 'vitest';

// The picker is mounted and used, so with the browser's Svelte: the tests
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
// The popover watches its own size; jsdom has nothing that does.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
Element.prototype.scrollIntoView = () => {};

const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { default: TargetPicker } = await import('./TargetPicker.svelte');

let done = () => {};
afterEach(() => done());

/** The picker over a document with one part, and what is picked in it. */
function setUp(form?: 'page') {
  const project = new Project(null);
  project.begin('The sea');
  const tides = project.addChild(PROJECT, { title: 'The tides', body: 'Twice a day.' })!;
  const picked: unknown[] = [];
  const target = document.body.appendChild(document.createElement('div'));
  const anchor = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 };
  const picker = mount(TargetPicker, {
    target,
    props: {
      project,
      request: {
        anchor,
        at: PROJECT,
        form,
        onpick: (one, by) => picked.push([one.id, by]),
      },
      onclose: () => {},
    },
  });
  flushSync();
  done = () => {
    void unmount(picker);
    target.remove();
  };
  const byPage = document.querySelector<HTMLInputElement>('[data-by-page]')!;
  return { tides, picked, byPage, row: () => document.querySelector<HTMLElement>('[data-index]')! };
}

describe('choosing what the text points to', () => {
  it('points as the document calls it, or by the number of its page where that is ticked', () => {
    const { tides, picked, byPage, row } = setUp();
    expect(byPage.checked).toBe(false);
    row().click();
    byPage.click();
    flushSync();
    row().click();
    expect(picked).toEqual([
      [tides, 'full'],
      [tides, 'page'],
    ]);
  });

  it('keeps to the page where what is replaced did, and is taken by Enter from there too', () => {
    const { tides, picked, byPage } = setUp('page');
    expect(byPage.checked).toBe(true);
    byPage.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(picked).toEqual([[tides, 'page']]);
  });
});
