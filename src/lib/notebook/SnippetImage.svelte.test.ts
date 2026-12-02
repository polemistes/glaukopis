import { afterEach, describe, expect, it, vi } from 'vitest';

// The picture's head is mounted and pressed, so with the browser's Svelte:
// the tests otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
// A picture that is no picture: only what is above it is looked at.
vi.mock('$lib/files/Thumb.svelte', () => ({ default: () => {} }));
vi.mock('$lib/api/files', () => ({ fileWithoutDetails: vi.fn() }));
vi.mock('$lib/files/store.svelte', () => ({ files: { reload: vi.fn() } }));
vi.mock('$lib/viewer/show', () => ({ showFile: vi.fn() }));
vi.mock('$lib/state/router.svelte', () => ({
  router: { route: { view: 'notebook' }, go: vi.fn() },
}));

const { flushSync, mount, unmount } = await import('svelte');
const { default: SnippetImage } = await import('./SnippetImage.svelte');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { snippetImageEdit } = await import('$lib/pictures/edit-image.svelte');
const { showFile } = await import('$lib/viewer/show');

let done = () => {};

afterEach(() => {
  done();
  done = () => {};
  snippetImageEdit.drop();
  snippetImageEdit.closeBeside();
  vi.mocked(showFile).mockClear();
});

function setUp(extension: string) {
  const notebook = treeKeptNowhere();
  const id = notebook.addImageSnippet({
    hash: 'a'.repeat(64),
    extension,
    name: `owl.${extension}`,
  });
  const target = document.createElement('div');
  document.body.append(target);
  const shown = mount(SnippetImage, {
    target,
    props: { notebook, snippet: id, image: notebook.snippet(id)!.image! },
  });
  flushSync();
  done = () => {
    unmount(shown);
    target.remove();
  };
  return { id, edit: target.querySelector<HTMLButtonElement>('[data-snippet-edit-image]') };
}

describe('the head of the picture of an image snippet', () => {
  it('has Edit, which opens the image in the editor beside the surface, not in a side', () => {
    const { edit } = setUp('png');
    expect(edit?.textContent?.trim()).toBe('Edit');
    edit!.click();
    flushSync();
    expect(snippetImageEdit.beside?.file).toBe('a'.repeat(64));
    expect(showFile).not.toHaveBeenCalled();
    // While one is being edited, another is not begun.
    expect(edit!.disabled).toBe(true);
  });

  it('has none for a drawing', () => {
    expect(setUp('svg').edit).toBeNull();
  });
});
