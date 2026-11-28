import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { Route } from '$lib/state/router.svelte';

const where = vi.hoisted(() => ({
  router: { route: { view: 'notebook' } as Route, go: vi.fn() },
}));
vi.mock('$lib/state/router.svelte', () => where);
const shown = vi.hoisted(() => ({ showFile: vi.fn() }));
vi.mock('$lib/viewer/show', () => shown);
const said = vi.hoisted(() => ({
  shown: [] as { kind: string; message: string; action?: { label: string; run: () => void } }[],
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: (toast: (typeof said.shown)[number]) => said.shown.push(toast) },
}));
const opened = vi.hoisted(() => ({ notebook: null as unknown }));
vi.mock('./open.svelte', () => ({ theNotebook: { open: async () => opened.notebook } }));

const { canEditImage, snippetImageEdit } = await import('./edit-image.svelte');
const { Notebook } = await import('./model/notebook.svelte');

const FIRST = 'a'.repeat(64);
const EDITED = 'b'.repeat(64);

const edited = { hash: EDITED, name: 'owl (edited).png' } as FileView;

/** A notebook with one image snippet whose image was read, and the snippet. */
function withImage() {
  const nb = new Notebook();
  nb.holdFile({ hash: FIRST, name: 'owl.png', extension: 'png' }, 'src-1');
  nb.setFileText(FIRST, 'Hoo');
  const id = nb.addImageSnippet({ hash: FIRST, extension: 'png', name: 'owl.png', alt: 'An owl' });
  opened.notebook = nb;
  return { nb, id };
}

beforeEach(() => {
  where.router.route = { view: 'notebook' };
  where.router.go.mockClear();
  shown.showFile.mockClear();
  said.shown = [];
  snippetImageEdit.drop();
});

describe('which images can be edited', () => {
  it('an image snippet of pixels, and no text snippet and no drawing', () => {
    const nb = new Notebook();
    const image = nb.addImageSnippet({ hash: FIRST, extension: 'png', name: 'owl.png' });
    const drawing = nb.addImageSnippet({ hash: EDITED, extension: 'SVG', name: 'owl.svg' });
    const text = nb.addTextSnippet({ name: 'Words' });
    expect(canEditImage(nb, image)).toBe(true);
    expect(canEditImage(nb, drawing)).toBe(false);
    expect(canEditImage(nb, text)).toBe(false);
    expect(canEditImage(nb, 'gone')).toBe(false);
  });
});

describe('an image snippet edited', () => {
  it('opens its image in a side, which is to begin editing it once and no other file', () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb, id);
    expect(shown.showFile).toHaveBeenCalledWith(FIRST);
    expect(snippetImageEdit.wanted(FIRST)).toBe(id);
    expect(snippetImageEdit.wanted(EDITED)).toBeNull();
    snippetImageEdit.started();
    expect(snippetImageEdit.wanted(FIRST)).toBeNull();
    // One at a time.
    snippetImageEdit.begin(nb, id);
    expect(shown.showFile).toHaveBeenCalledTimes(1);
  });

  it('is not begun for what has no image to edit', () => {
    const nb = new Notebook();
    const text = nb.addTextSnippet({ name: 'Words' });
    snippetImageEdit.begin(nb, text);
    expect(shown.showFile).not.toHaveBeenCalled();
    expect(snippetImageEdit.now).toBeNull();
  });

  it('what is kept takes the place of the image, without the words of the first, in one step of undo, and the window comes back to the snippet', async () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb, id);
    snippetImageEdit.started();
    where.router.route = { view: 'file', file: FIRST };
    await snippetImageEdit.kept(edited);
    const image = nb.snippet(id)!.image!;
    expect([image.hash, image.extension, image.alt]).toEqual([EDITED, 'png', 'An owl']);
    const held = nb.files.get(EDITED)!;
    expect([held.madeFrom, held.source, held.text]).toEqual([FIRST, 'src-1', undefined]);
    // The first stays held, with its words.
    expect(nb.files.get(FIRST)!.text).toBe('Hoo');
    expect(snippetImageEdit.now).toBeNull();
    expect(where.router.go).toHaveBeenCalledWith({ view: 'notebook', note: id });
    // Said, with Undo, which brings the first image back.
    expect(said.shown).toHaveLength(1);
    expect(said.shown[0].message).toBe('The image is edited');
    said.shown[0].action!.run();
    expect(nb.snippet(id)!.image!.hash).toBe(FIRST);
  });

  it('comes back to where it was asked for from, where that was not Snippets', async () => {
    const { nb, id } = withImage();
    where.router.route = { view: 'project', project: 'p1' };
    snippetImageEdit.begin(nb, id);
    where.router.route = { view: 'file', file: FIRST };
    await snippetImageEdit.kept(edited);
    expect(where.router.go).toHaveBeenCalledWith({ view: 'project', project: 'p1' });
  });

  it('leaving it, or not being able to begin, takes the window back to the snippet and changes nothing', () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb, id);
    where.router.route = { view: 'file', file: FIRST };
    snippetImageEdit.leave();
    expect(where.router.go).toHaveBeenCalledWith({ view: 'notebook', note: id });
    expect(nb.snippet(id)!.image!.hash).toBe(FIRST);
    expect(snippetImageEdit.now).toBeNull();
    // Leaving with nothing to leave does nothing.
    snippetImageEdit.leave();
    expect(where.router.go).toHaveBeenCalledTimes(1);
  });

  it('a side that goes on to something else drops it, and the window stays where it is', () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb, id);
    snippetImageEdit.drop();
    expect(snippetImageEdit.now).toBeNull();
    expect(where.router.go).not.toHaveBeenCalled();
  });

  it('the snippet gone meanwhile, nothing is changed', async () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb, id);
    nb.deleteSnippets([id]);
    await snippetImageEdit.kept(edited);
    expect(nb.files.has(EDITED)).toBe(false);
    expect(said.shown).toEqual([]);
  });
});

describe('an image snippet split in two', () => {
  const left = {
    hash: 'c'.repeat(64),
    name: 'owl (left).png',
    width: 800,
    height: 1200,
    alt: '',
  } as FileView;
  const right = {
    hash: 'd'.repeat(64),
    name: 'owl (right).png',
    width: 790,
    height: 1200,
    alt: '',
  } as FileView;

  it('becomes two in its place, in the order given, and the window comes back to the first with Undo', async () => {
    const { nb, id } = withImage();
    const stack = nb.addStack({ name: 'Book' });
    nb.layInStack(stack, [id]);
    const name = nb.snippet(id)!.name;
    snippetImageEdit.begin(nb, id);
    snippetImageEdit.started();
    where.router.route = { view: 'file', file: FIRST };
    // The right page first, as a book read from right to left has it.
    await snippetImageEdit.keptSplit([right, left]);
    const [first, second] = nb.stacks.get(stack)!.snippets;
    expect(nb.snippets.has(id)).toBe(false);
    expect([nb.snippet(first)!.image!.hash, nb.snippet(second)!.image!.hash]).toEqual([
      right.hash,
      left.hash,
    ]);
    expect([nb.snippet(first)!.name, nb.snippet(second)!.name]).toEqual([`${name} 1`, `${name} 2`]);
    // The words read in the whole are not carried; the whole stays held with them.
    expect(nb.files.get(right.hash)!.text).toBeUndefined();
    expect(nb.files.get(FIRST)!.text).toBe('Hoo');
    expect(snippetImageEdit.now).toBeNull();
    expect(where.router.go).toHaveBeenCalledWith({ view: 'notebook', note: first });
    expect(said.shown).toHaveLength(1);
    expect(said.shown[0].message).toBe('The image is split in two');
    said.shown[0].action!.run();
    expect(nb.snippets.has(id)).toBe(true);
    expect(nb.stacks.get(stack)!.snippets).toEqual([id]);
  });

  it('comes back to where it was asked for from, where that was not Snippets', async () => {
    const { nb, id } = withImage();
    where.router.route = { view: 'project', project: 'p1' };
    snippetImageEdit.begin(nb, id);
    await snippetImageEdit.keptSplit([left, right]);
    expect(where.router.go).toHaveBeenCalledWith({ view: 'project', project: 'p1' });
  });

  it('the snippet gone meanwhile, nothing is made', async () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb, id);
    nb.deleteSnippets([id]);
    await snippetImageEdit.keptSplit([left, right]);
    expect(nb.files.has(left.hash)).toBe(false);
    expect(said.shown).toEqual([]);
  });
});
