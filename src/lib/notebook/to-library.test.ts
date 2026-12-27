import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from './tree/snippets.svelte';

const HASH = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);

const api = vi.hoisted(() => ({
  notebookToLibrary: vi.fn(),
  notifyError: vi.fn(),
}));

vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<typeof import('$lib/api/notebook')>()),
  notebookToLibrary: api.notebookToLibrary,
}));
vi.mock('$lib/ui/toast.svelte', async (original) => ({
  ...(await original<typeof import('$lib/ui/toast.svelte')>()),
  notifyError: api.notifyError,
}));

const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { filesIntoLibrary, heldIntoLibrary } = await import('./to-library');
const { files } = await import('$lib/files/store.svelte');

let tree: SnippetTree;

beforeEach(() => {
  vi.clearAllMocks();
  tree = treeKeptNowhere();
  api.notebookToLibrary.mockResolvedValue({});
  vi.spyOn(files, 'reload').mockResolvedValue();
  vi.spyOn(files, 'get').mockReturnValue(undefined);
});

/** A picture from the web, which the tree holds alone, as a thing of its own. */
function image(name: string, hash = HASH): string {
  const source = tree.addSource({
    sort: 'web',
    url: 'https://owls.example/owl.png',
    title: '',
    read: '',
  });
  tree.holdFile({ hash, name: 'owl.png', extension: 'png' }, source);
  return tree.addImageSnippet(
    { hash, name: 'owl.png', extension: 'png', alt: 'An owl' },
    { name, sources: [source], about: { way: 'image' } },
  );
}

describe('the files of what was taken in, put among the library’s', () => {
  it('a picture the tree holds alone is put there with where it came from, and the files are read anew', async () => {
    const id = image('An owl');
    expect(await filesIntoLibrary(tree, [id])).toBe(true);
    expect(api.notebookToLibrary).toHaveBeenCalledWith(HASH, 'https://owls.example/owl.png');
    expect(files.reload).toHaveBeenCalled();
  });

  it('the pictures of what stands under a thing go with it, each once', async () => {
    const stack = tree.addStack({ name: 'Owls' });
    tree.layInStack(stack, [image('One'), image('Two', OTHER), image('One again')]);
    expect(await filesIntoLibrary(tree, [stack])).toBe(true);
    expect(api.notebookToLibrary.mock.calls.map((c) => c[0]).sort()).toEqual([HASH, OTHER]);
  });

  it('a file the library lists already is given where it came from too, and one of which nothing is known is left', async () => {
    vi.spyOn(files, 'get').mockImplementation((hash) => ({ hash }) as ReturnType<typeof files.get>);
    expect(await filesIntoLibrary(tree, [image('An owl')])).toBe(true);
    expect(api.notebookToLibrary).toHaveBeenCalledWith(HASH, 'https://owls.example/owl.png');
    api.notebookToLibrary.mockClear();
    const plate = { hash: OTHER, name: 'plate.png', extension: 'png' };
    tree.holdFile(plate, null);
    expect(await filesIntoLibrary(tree, [tree.addImageSnippet(plate)])).toBe(true);
    expect(api.notebookToLibrary).not.toHaveBeenCalled();
  });

  it('a thing of words alone asks nothing of the library', async () => {
    const id = tree.addTextSnippet({ name: 'Words' });
    tree.addText(id, 'Of owls.');
    expect(await filesIntoLibrary(tree, [id])).toBe(true);
    expect(api.notebookToLibrary).not.toHaveBeenCalled();
  });

  it('where a file could not be put there, it is said and given, and not all of it is there', async () => {
    api.notebookToLibrary.mockRejectedValue(new Error('no'));
    const id = image('An owl');
    expect(await filesIntoLibrary(tree, [id])).toBe(false);
    expect(api.notifyError).toHaveBeenCalled();
    expect([...(await heldIntoLibrary(tree, [HASH]))]).toEqual([HASH]);
  });
});
