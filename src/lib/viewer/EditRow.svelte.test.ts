import { afterEach, describe, expect, it, vi } from 'vitest';

// The row is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

const { flushSync, mount, unmount } = await import('svelte');
const { default: EditRow } = await import('./EditRow.svelte');
const { nothing } = await import('./editing');

let done = () => {};

afterEach(() => {
  done();
  done = () => {};
});

function setUp(forSnippet: boolean) {
  const target = document.createElement('div');
  document.body.append(target);
  const kept = vi.fn();
  const row = mount(EditRow, {
    target,
    props: {
      edit: { ...nothing(), brightness: 120 },
      facts: { width: 800, height: 600, ending: 'png', editable: true, tooLarge: false },
      cropping: false,
      keeping: false,
      forSnippet,
      onchange: () => {},
      oncropping: () => {},
      onkeep: kept,
      oncancel: () => {},
    },
  });
  flushSync();
  done = () => {
    unmount(row);
    target.remove();
  };
  return { keep: target.querySelector<HTMLButtonElement>('[data-edit-keep]')!, kept };
}

describe('the row of an image being edited', () => {
  it('keeps the edited image as a new file where it is the image of a file', () => {
    const { keep, kept } = setUp(false);
    expect(keep.textContent?.trim()).toBe('Keep as a new file');
    keep.click();
    expect(kept).toHaveBeenCalledTimes(1);
  });

  it('only says Keep where it is the image of a snippet, which the edited image takes the place of', () => {
    const { keep, kept } = setUp(true);
    expect(keep.textContent?.trim()).toBe('Keep');
    keep.click();
    expect(kept).toHaveBeenCalledTimes(1);
  });
});
