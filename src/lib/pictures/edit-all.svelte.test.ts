import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Edit, FileView } from '$lib/api/files';
import type { ImageEdited } from '$lib/api/splitting';

const api = vi.hoisted(() => ({
  edit: vi.fn(),
  stop: vi.fn(async () => {}),
  progress: undefined as
    undefined | ((told: { done: number; total: number; page: number }) => void),
}));
vi.mock('$lib/api/splitting', () => ({ notebookEditImages: api.edit }));
vi.mock('$lib/api/ocr', () => ({
  PICTURE_ENDINGS: ['png', 'jpg', 'jpeg'],
  ocrStop: api.stop,
  onProgress: async (_ticket: string, told: typeof api.progress) => {
    api.progress = told;
    return () => {};
  },
}));
const line = vi.hoisted(() => ({
  dialogs: { working: null as string | null, stop: null as (() => void) | null },
}));
vi.mock('$lib/references/references.svelte', () => line);
const said = vi.hoisted(() => ({ failed: [] as string[] }));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: vi.fn() },
  notifyError: (message: string) => said.failed.push(message),
}));

const { editAll, imagesOfStackOf } = await import('./edit-all.svelte');
const { treeKeptNowhere } = await import('$lib/notebook/tree/snippets.svelte');

const hashOf = (n: number) => String(n).padStart(64, 'f');
const newHash = (n: number) => String(n).padStart(64, 'e');
const fileOf = (n: number): FileView =>
  ({
    hash: newHash(n),
    name: `Book ${n} (edited).jpg`,
    path: `files/${newHash(n)}/Book ${n} (edited).jpg`,
    width: 800,
    height: 600,
  }) as FileView;
const EDIT: Edit = {
  turns: 1,
  flipX: false,
  flipY: false,
  angle: -14,
  crop: { x: 0.1, y: 0.1, width: 0.8, height: 0.8 },
  brightness: 110,
  contrast: 100,
  saturation: 100,
};

/** A notebook with a stack of three scans, a drawing and a text among them, and a stack inside it. */
function withBook() {
  const nb = treeKeptNowhere();
  const image = (n: number, name = `Page ${n}`) => {
    nb.holdFile({ hash: hashOf(n), name: `Book ${n}.jpg`, extension: 'jpg' }, null);
    nb.project.setFileText(hashOf(n), `Words of page ${n}`);
    return nb.addImageSnippet(
      { hash: hashOf(n), extension: 'jpg', name: `Book ${n}.jpg` },
      { name },
    );
  };
  const ids = [image(1), image(2), image(3)];
  const drawing = nb.addImageSnippet({ hash: hashOf(9), extension: 'SVG', name: 'owl.svg' });
  const text = nb.addTextSnippet({ name: 'Words' });
  const inner = nb.addStack({ name: 'Plates' });
  const deep = image(4, 'Plate');
  nb.layInStack(inner, [deep]);
  const stack = nb.addStack({ name: 'Book' });
  nb.layInStack(stack, [...ids, drawing, text, inner]);
  return { nb, ids, stack, inner, deep, drawing, text };
}

const answered = (asked: string[], skip: number[] = []): ImageEdited[] =>
  asked.map((hash) => {
    const n = Number(hash.replace(/^f+/, ''));
    return { hash, file: skip.includes(n) ? null : fileOf(n) };
  });

beforeEach(() => {
  api.edit.mockReset();
  api.stop.mockClear();
  api.progress = undefined;
  line.dialogs.working = null;
  line.dialogs.stop = null;
  said.failed = [];
});

describe('the images of the stack a snippet lies in', () => {
  it('are those of pixels at every depth, in the order they are read, and no drawing and no text', () => {
    const { nb, ids, deep } = withBook();
    expect(imagesOfStackOf(nb.project, ids[1]).map((s) => s.id)).toEqual([...ids, deep]);
    expect(imagesOfStackOf(nb.project, deep).map((s) => s.id)).toEqual([deep]);
  });

  it('are none where the snippet lies in no stack', () => {
    const nb = treeKeptNowhere();
    const loose = nb.addImageSnippet({ hash: hashOf(1), extension: 'jpg', name: 'a.jpg' });
    expect(imagesOfStackOf(nb.project, loose)).toEqual([]);
    expect(imagesOfStackOf(nb.project, 'gone')).toEqual([]);
  });
});

describe('one edit to all the images of a stack', () => {
  it('asks the core for every image once, in order, with the edit, and says how far it has come with Stop at the foot', async () => {
    const { nb, ids } = withBook();
    api.edit.mockImplementation(async (asked: string[]) => {
      expect(line.dialogs.working).toBe('Editing the images of “Book”, image 1 of 4');
      expect(line.dialogs.stop).toBeTypeOf('function');
      api.progress?.({ done: 2, total: 4, page: 2 });
      expect(line.dialogs.working).toBe('Editing the images of “Book”, image 3 of 4');
      return answered(asked);
    });
    const done = await editAll.run(nb.project, ids[0], EDIT);
    expect(done).toEqual({ edited: 4, left: 0 });
    expect(api.edit).toHaveBeenCalledWith(
      [hashOf(1), hashOf(2), hashOf(3), hashOf(4)],
      EDIT,
      expect.any(String),
    );
    // The line at the foot is gone with the work.
    expect([line.dialogs.working, line.dialogs.stop]).toEqual([null, null]);
  });

  it('replaces the picture of every snippet in place, without the words read in the first, which stay with it', async () => {
    const { nb, ids, deep } = withBook();
    api.edit.mockImplementation(async (asked: string[]) => answered(asked));
    await editAll.run(nb.project, ids[1], EDIT);
    [...ids, deep].forEach((id, i) => {
      const image = nb.snippet(id)!.image!;
      expect([image.hash, image.extension]).toEqual([newHash(i + 1), 'jpg']);
      const held = nb.files.get(newHash(i + 1))!;
      expect([held.madeFrom, held.text]).toEqual([hashOf(i + 1), undefined]);
      // The first stays held, with its words, so that Undo has it to bring back.
      expect(nb.files.get(hashOf(i + 1))!.text).toBe(`Words of page ${i + 1}`);
    });
    // The snippets are where they were, in their stacks.
    expect(nb.stacks.size).toBe(2);
  });

  it('is one step of undo, which brings every picture back', async () => {
    const { nb, ids, deep } = withBook();
    api.edit.mockImplementation(async (asked: string[]) => answered(asked));
    nb.checkpoint();
    await editAll.run(nb.project, ids[0], EDIT);
    expect([...ids, deep].map((id) => nb.snippet(id)!.image!.hash)).toEqual(
      [1, 2, 3, 4].map(newHash),
    );
    nb.undo();
    expect([...ids, deep].map((id) => nb.snippet(id)!.image!.hash)).toEqual(
      [1, 2, 3, 4].map(hashOf),
    );
    // And one Redo brings all of them the other way again: the step was one.
    nb.redo();
    expect([...ids, deep].map((id) => nb.snippet(id)!.image!.hash)).toEqual(
      [1, 2, 3, 4].map(newHash),
    );
  });

  it('leaves the images that could not be edited as they are, and counts them', async () => {
    const { nb, ids, deep } = withBook();
    api.edit.mockImplementation(async (asked: string[]) => answered(asked, [2, 4]));
    const done = await editAll.run(nb.project, ids[0], EDIT);
    expect(done).toEqual({ edited: 2, left: 2 });
    expect([...ids, deep].map((id) => nb.snippet(id)!.image!.hash)).toEqual([
      newHash(1),
      hashOf(2),
      newHash(3),
      hashOf(4),
    ]);
  });

  it('gives two snippets that hold one file one edit of it, and both the new file', async () => {
    const { nb, ids } = withBook();
    const twin = nb.addImageSnippet(
      { hash: hashOf(1), extension: 'jpg', name: 'Book 1.jpg' },
      { name: 'Twin' },
    );
    const stack = nb.snippets.get(ids[0])!.in!;
    nb.layInStack(stack, [twin]);
    api.edit.mockImplementation(async (asked: string[]) => answered(asked));
    const done = await editAll.run(nb.project, ids[0], EDIT);
    expect(api.edit.mock.calls[0][0]).toEqual([hashOf(1), hashOf(2), hashOf(3), hashOf(4)]);
    expect(done).toEqual({ edited: 5, left: 0 });
    expect(nb.snippet(twin)!.image!.hash).toBe(newHash(1));
  });

  it('keeps nothing where it is stopped, and says nothing of it', async () => {
    const { nb, ids, deep } = withBook();
    api.edit.mockRejectedValue({ kind: 'stopped', message: 'stopped' });
    nb.checkpoint();
    expect(await editAll.run(nb.project, ids[0], EDIT)).toBeNull();
    expect([...ids, deep].map((id) => nb.snippet(id)!.image!.hash)).toEqual(
      [1, 2, 3, 4].map(hashOf),
    );
    expect(nb.files.has(newHash(1))).toBe(false);
    expect(said.failed).toEqual([]);
    expect([line.dialogs.working, line.dialogs.stop]).toEqual([null, null]);
  });

  it('says so where it fails, and changes nothing', async () => {
    const { nb, ids } = withBook();
    api.edit.mockRejectedValue({ kind: 'invalid', message: 'no' });
    expect(await editAll.run(nb.project, ids[0], EDIT)).toBeNull();
    expect(said.failed).toEqual(['The images of “Book” could not be edited']);
    expect(nb.snippet(ids[0])!.image!.hash).toBe(hashOf(1));
  });

  it('is stopped from the foot of the window, and then keeps nothing', async () => {
    const { nb, ids } = withBook();
    let stopped: (error: unknown) => void = () => {};
    api.edit.mockImplementation(
      () => new Promise<ImageEdited[]>((_resolve, reject) => (stopped = reject)),
    );
    const going = editAll.run(nb.project, ids[0], EDIT);
    await Promise.resolve();
    await Promise.resolve();
    line.dialogs.stop!();
    expect(api.stop).toHaveBeenCalledTimes(1);
    expect(api.stop).toHaveBeenCalledWith(api.edit.mock.calls[0][2]);
    stopped({ kind: 'stopped', message: 'stopped' });
    expect(await going).toBeNull();
    expect(nb.snippet(ids[0])!.image!.hash).toBe(hashOf(1));
  });

  it('is not begun while another line is at the foot of the window, nor for a snippet in no stack', async () => {
    const { nb, ids } = withBook();
    line.dialogs.working = 'Splitting the pages of “Book”, image 1 of 3';
    expect(await editAll.run(nb.project, ids[0], EDIT)).toBeNull();
    line.dialogs.working = null;
    const loose = nb.addImageSnippet({ hash: hashOf(7), extension: 'jpg', name: 'a.jpg' });
    expect(await editAll.run(nb.project, loose, EDIT)).toBeNull();
    expect(api.edit).not.toHaveBeenCalled();
  });
});
