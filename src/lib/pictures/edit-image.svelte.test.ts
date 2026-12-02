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
  shown: [] as {
    kind: string;
    message: string;
    detail?: string;
    action?: { label: string; run: () => void };
  }[],
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: (toast: (typeof said.shown)[number]) => said.shown.push(toast) },
}));
const opened = vi.hoisted(() => ({ notebook: null as unknown }));
vi.mock('$lib/notebook/tree/open.svelte', () => ({
  theSnippets: { open: async () => opened.notebook },
}));
// Whether the tree is Snippets' own: its pictures are edited beside the surface; a project's in a side.
// The way through a side is tried on a tree of Snippets read as a project's.
const kind = vi.hoisted(() => ({ snippets: false }));
vi.mock('$lib/project/elsewhere', async (original) => ({
  ...(await original<typeof import('$lib/project/elsewhere')>()),
  isUnlisted: () => kind.snippets,
}));
// The files made going among a project's library is no part of what is tried here.
vi.mock('./library', () => ({ intoLibraryOf: async () => {} }));
const all = vi.hoisted(() => ({ run: vi.fn() }));
vi.mock('./edit-all.svelte', async (original) => ({
  ...(await original<typeof import('./edit-all.svelte')>()),
  editAll: all,
}));

const { canEditImage, snippetImageEdit, putKept, putSplit } = await import('./edit-image.svelte');
const NOTHING_EDIT = {
  turns: 1,
  flipX: false,
  flipY: false,
  angle: 0,
  crop: null,
  brightness: 100,
  contrast: 100,
  saturation: 100,
};
const { treeKeptNowhere } = await import('$lib/notebook/tree/snippets.svelte');
const { PROJECT } = await import('$lib/project/model/types');

const FIRST = 'a'.repeat(64);
const EDITED = 'b'.repeat(64);

const edited = { hash: EDITED, name: 'owl (edited).png' } as FileView;

/** A notebook with one image snippet whose image was read, and the snippet. */
function withImage() {
  const nb = treeKeptNowhere();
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
  all.run.mockReset();
  snippetImageEdit.drop();
  snippetImageEdit.closeBeside();
  kind.snippets = false;
});

describe('a picture of Snippets edited', () => {
  it('is edited beside the surface: no side is opened, and the window stays where it is', () => {
    kind.snippets = true;
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb.project, id);
    expect(snippetImageEdit.beside).toMatchObject({ snippet: id, file: FIRST });
    expect(shown.showFile).not.toHaveBeenCalled();
    expect(where.router.go).not.toHaveBeenCalled();
    expect(snippetImageEdit.busy).toBe(true);
    // One at a time.
    snippetImageEdit.begin(nb.project, id);
    expect(snippetImageEdit.now).toBeNull();
    snippetImageEdit.closeBeside();
    expect(snippetImageEdit.busy).toBe(false);
  });

  it('asked for from elsewhere, goes to the page of Snippets', () => {
    kind.snippets = true;
    const { nb, id } = withImage();
    where.router.route = { view: 'project', project: 'p1' };
    snippetImageEdit.begin(nb.project, id);
    expect(where.router.go).toHaveBeenCalledWith({ view: 'notebook', note: id });
  });

  it('kept, the edited picture takes the place of the first, in one step of undo, with Undo', async () => {
    const { nb, id } = withImage();
    expect(await putKept(nb.project, id, edited)).toBe(true);
    expect(nb.snippet(id)!.image!.hash).toBe(EDITED);
    expect(said.shown[0].message).toBe('The image is edited');
    nb.undo();
    expect(nb.snippet(id)!.image!.hash).toBe(FIRST);
  });

  it('split, it is two in its place, the second beside the first on the surface', async () => {
    const { nb, id } = withImage();
    nb.place([{ id, at: { x: 40, y: 60 } }]);
    const made = await putSplit(nb.project, id, [
      { hash: 'c'.repeat(64), name: 'owl (right).png' } as FileView,
      { hash: 'd'.repeat(64), name: 'owl (left).png' } as FileView,
    ]);
    expect(made).toHaveLength(2);
    const surface = nb.project.node(PROJECT)!.surface;
    expect(surface[made![0]]).toEqual({ x: 40, y: 60 });
    expect(surface[made![1]].y).toBe(60);
    expect(surface[made![1]].x).toBeGreaterThan(40 + 200);
  });
});

describe('which images can be edited', () => {
  it('an image snippet of pixels, and no text snippet and no drawing', () => {
    const nb = treeKeptNowhere();
    const image = nb.addImageSnippet({ hash: FIRST, extension: 'png', name: 'owl.png' });
    const drawing = nb.addImageSnippet({ hash: EDITED, extension: 'SVG', name: 'owl.svg' });
    const text = nb.addTextSnippet({ name: 'Words' });
    expect(canEditImage(nb.project, image)).toBe(true);
    expect(canEditImage(nb.project, drawing)).toBe(false);
    expect(canEditImage(nb.project, text)).toBe(false);
    expect(canEditImage(nb.project, 'gone')).toBe(false);
  });
});

describe('an image snippet edited', () => {
  it('opens its image in a side, which is to begin editing it once and no other file', () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb.project, id);
    expect(shown.showFile).toHaveBeenCalledWith(FIRST);
    expect(snippetImageEdit.wanted(FIRST)).toBe(id);
    expect(snippetImageEdit.wanted(EDITED)).toBeNull();
    snippetImageEdit.started();
    expect(snippetImageEdit.wanted(FIRST)).toBeNull();
    // One at a time.
    snippetImageEdit.begin(nb.project, id);
    expect(shown.showFile).toHaveBeenCalledTimes(1);
  });

  it('is not begun for what has no image to edit', () => {
    const nb = treeKeptNowhere();
    const text = nb.addTextSnippet({ name: 'Words' });
    snippetImageEdit.begin(nb.project, text);
    expect(shown.showFile).not.toHaveBeenCalled();
    expect(snippetImageEdit.now).toBeNull();
  });

  it('what is kept takes the place of the image, without the words of the first, in one step of undo, and the window comes back to the snippet', async () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb.project, id);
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
    snippetImageEdit.begin(nb.project, id);
    where.router.route = { view: 'file', file: FIRST };
    await snippetImageEdit.kept(edited);
    expect(where.router.go).toHaveBeenCalledWith({ view: 'project', project: 'p1' });
  });

  it('leaving it, or not being able to begin, takes the window back to the snippet and changes nothing', () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb.project, id);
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
    snippetImageEdit.begin(nb.project, id);
    snippetImageEdit.drop();
    expect(snippetImageEdit.now).toBeNull();
    expect(where.router.go).not.toHaveBeenCalled();
  });

  it('the snippet gone meanwhile, nothing is changed', async () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb.project, id);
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
    snippetImageEdit.begin(nb.project, id);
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
    snippetImageEdit.begin(nb.project, id);
    await snippetImageEdit.keptSplit([left, right]);
    expect(where.router.go).toHaveBeenCalledWith({ view: 'project', project: 'p1' });
  });

  it('the snippet gone meanwhile, nothing is made', async () => {
    const { nb, id } = withImage();
    snippetImageEdit.begin(nb.project, id);
    nb.deleteSnippets([id]);
    await snippetImageEdit.keptSplit([left, right]);
    expect(nb.files.has(left.hash)).toBe(false);
    expect(said.shown).toEqual([]);
  });
});

describe('the edit kept for all the images of a stack', () => {
  /** A stack of three images, the first of them being edited. */
  function withStack(count = 3) {
    const nb = treeKeptNowhere();
    const ids = Array.from({ length: count }, (_, n) =>
      nb.addImageSnippet({
        hash: String(n + 1).padStart(64, 'a'),
        extension: 'png',
        name: `p${n}.png`,
      }),
    );
    const stack = nb.addStack({ name: 'Book' });
    nb.layInStack(stack, ids);
    opened.notebook = nb;
    return { nb, ids, stack };
  }

  it('is offered where the snippet lies in a stack of more than one image, and not where it lies loose or alone', () => {
    const { nb, ids } = withStack(3);
    snippetImageEdit.begin(nb.project, ids[0]);
    expect(snippetImageEdit.keepsForAll).toBe(true);
    snippetImageEdit.drop();
    expect(snippetImageEdit.keepsForAll).toBe(false);
    const alone = withStack(1);
    snippetImageEdit.begin(alone.nb.project, alone.ids[0]);
    expect(snippetImageEdit.keepsForAll).toBe(false);
    snippetImageEdit.drop();
    const loose = withImage();
    snippetImageEdit.begin(loose.nb.project, loose.id);
    expect(snippetImageEdit.keepsForAll).toBe(false);
  });

  it('is offered where the other images lie at another depth, a drawing among them not counting', () => {
    const nb = treeKeptNowhere();
    const one = nb.addImageSnippet({ hash: FIRST, extension: 'png', name: 'a.png' });
    const drawing = nb.addImageSnippet({ hash: EDITED, extension: 'svg', name: 'b.svg' });
    const inner = nb.addStack({ name: 'Inner' });
    nb.layInStack(inner, [one]);
    const outer = nb.addStack({ name: 'Outer' });
    nb.layInStack(outer, [drawing]);
    nb.layInStack(outer, [inner]);
    opened.notebook = nb;
    // The one alone in its own stack is no stack of many; the drawing is none of the images.
    snippetImageEdit.begin(nb.project, one);
    expect(snippetImageEdit.keepsForAll).toBe(false);
  });

  it('goes back to the snippet once it is kept, and says how many are edited, with Undo', async () => {
    const { nb, ids } = withStack(3);
    snippetImageEdit.begin(nb.project, ids[1]);
    snippetImageEdit.started();
    where.router.route = { view: 'file', file: 'a'.repeat(64) };
    all.run.mockResolvedValue({ edited: 2, left: 1 });
    expect(await snippetImageEdit.keptForAll(ids[1], NOTHING_EDIT)).toBe(true);
    expect(all.run).toHaveBeenCalledWith(nb.project, ids[1], NOTHING_EDIT);
    expect(snippetImageEdit.now).toBeNull();
    expect(where.router.go).toHaveBeenCalledWith({ view: 'notebook', note: ids[1] });
    expect(said.shown).toHaveLength(1);
    expect(said.shown[0].message).toBe('2 images are edited');
    expect(said.shown[0].detail).toBe('One image could not be edited, and is as it was.');
    expect(said.shown[0].action!.label).toBe('Undo');
  });

  it('says One image where it is one, and nothing more where all were edited', async () => {
    const { nb, ids } = withStack(2);
    snippetImageEdit.begin(nb.project, ids[0]);
    all.run.mockResolvedValue({ edited: 1, left: 0 });
    await snippetImageEdit.keptForAll(ids[0], NOTHING_EDIT);
    expect(said.shown[0].message).toBe('One image is edited');
    expect(said.shown[0].detail).toBeUndefined();
  });

  it('goes on editing where it is stopped or fails: nothing was changed, and the window is not moved', async () => {
    const { nb, ids } = withStack(3);
    snippetImageEdit.begin(nb.project, ids[0]);
    snippetImageEdit.started();
    all.run.mockResolvedValue(null);
    expect(await snippetImageEdit.keptForAll(ids[0], NOTHING_EDIT)).toBe(false);
    expect(snippetImageEdit.now).not.toBeNull();
    expect(where.router.go).not.toHaveBeenCalled();
    expect(said.shown).toEqual([]);
  });

  it('is not done for a snippet that is not the one being edited', async () => {
    const { nb, ids } = withStack(3);
    snippetImageEdit.begin(nb.project, ids[0]);
    expect(await snippetImageEdit.keptForAll(ids[1], NOTHING_EDIT)).toBe(false);
    expect(all.run).not.toHaveBeenCalled();
  });
});
