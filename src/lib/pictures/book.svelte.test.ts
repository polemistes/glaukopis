import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from '$lib/notebook/tree/snippets.svelte';
import { blocksText } from '$lib/project/model/text';

const HASH = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);
const THIRD = 'c'.repeat(64);

const reading = vi.hoisted(() => ({
  read: vi.fn(),
  stopped: false,
}));
vi.mock('./reading.svelte', async (original) => ({
  ...(await original<typeof import('./reading.svelte')>()),
  imageReading: {
    read: reading.read,
    get stopped() {
      return reading.stopped;
    },
    busy: false,
  },
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  notify: vi.fn(),
  notifyOk: vi.fn(),
  notifyError: vi.fn(),
  toasts: { show: vi.fn() },
}));
const api = vi.hoisted(() => ({
  ocrBook: vi.fn(),
  put: vi.fn(),
  reload: vi.fn(() => Promise.resolve()),
  go: vi.fn(),
  tools: { tesseract: '5.5.0', ocrLanguages: ['eng'] } as {
    tesseract: string | null;
    ocrLanguages: string[];
  },
}));
vi.mock('$lib/api/ocr', async (original) => ({
  ...(await original<typeof import('$lib/api/ocr')>()),
  ocrBook: api.ocrBook,
  onProgress: () => Promise.resolve(() => {}),
}));
vi.mock('$lib/ocr/reader.svelte', () => ({
  reader: {
    load: () => Promise.resolve(api.tools),
    first: () => api.tools.ocrLanguages.slice(0, 1),
  },
}));
vi.mock('$lib/files/store.svelte', () => ({ files: { put: api.put } }));
vi.mock('$lib/references/library.svelte', () => ({ library: { reload: api.reload } }));
vi.mock('$lib/state/router.svelte', () => ({ router: { go: api.go } }));

const { bookItemsIn, bookMaking, makeTextOf, referenceOf, textOfImages } =
  await import('./book.svelte');
const { treeKeptNowhere } = await import('$lib/notebook/tree/snippets.svelte');
const { picturesIn } = await import('./elements');
const { notify, notifyOk, toasts } = await import('$lib/ui/toast.svelte');

type Nb = InstanceType<typeof SnippetTree>;

/** An image snippet of a picture the notebook holds, with a source of its own. */
function image(nb: Nb, hash: string, name: string, source: string | null = null): string {
  nb.holdFile({ hash, name, extension: 'png' }, source);
  return nb.addImageSnippet(
    { hash, name, extension: 'png' },
    { name, sources: source ? [source] : [] },
  );
}

/** A stack of three pages and a text snippet, the second page not read, the others with words. */
function aBook() {
  const nb = treeKeptNowhere();
  const source = nb.addSource({ sort: 'words', words: 'The archive, box 4' });
  const one = image(nb, HASH, 'page 1.png', source);
  const two = image(nb, OTHER, 'page 2.png', source);
  const three = image(nb, THIRD, 'page 3.png', source);
  const note = nb.addTextSnippet({ name: 'A note' });
  const stack = nb.addStack({ name: 'The letter' });
  nb.layInStack(stack, [one, two, note, three]);
  nb.project.setFileText(HASH, 'Dear friend,\nthe owls are well.');
  nb.project.setFileText(THIRD, 'Yours ever');
  return { nb, source, one, two, three, note, stack };
}

/** What lies directly in a stack, by name, in its order. */
function namesIn(nb: Nb, stack: string): string[] {
  return nb.stacks.get(stack)!.snippets.map((id) => nb.snippet(id)!.name);
}

beforeEach(() => {
  vi.clearAllMocks();
  reading.stopped = false;
});

describe('the image snippets of a stack', () => {
  it('are its images at every depth, in the order they are read, and no text snippet', () => {
    const { nb, one, two, three, stack } = aBook();
    expect(picturesIn(nb.project, [stack]).map((s) => s.id)).toEqual([one, two, three]);
  });
});

describe('text made of the words read in images', () => {
  it('puts a text snippet after each image that has words, with its words, its sources and its name', () => {
    const { nb, source, one, three, stack } = aBook();
    const made = textOfImages(nb.project, picturesIn(nb.project, [stack]));
    expect(made).toHaveLength(2);
    expect(namesIn(nb, stack)).toEqual([
      'page 1.png',
      'page 1.png (text)',
      'page 2.png',
      'A note',
      'page 3.png',
      'page 3.png (text)',
    ]);
    const first = nb.snippet(made[0])!;
    expect(first.kind).toBe('text');
    expect(first.sources).toEqual([source]);
    expect(first.in).toBe(stack);
    expect(blocksText(nb.project.blocksOf(made[0]))).toBe('Dear friend,\nthe owls are well.');
    expect(first.first).toBe('Dear friend,\nthe owls are well.');
    expect(first.about.way).toBe('read');
    expect(first.about.readFrom).toBe(one);
    expect(nb.snippet(one)!.kind).toBe('image');
    expect(blocksText(nb.project.blocksOf(made[1]))).toBe('Yours ever');
    expect(nb.snippet(three)!.in).toBe(stack);
  });

  it('is one step of undo', () => {
    const { nb, stack } = aBook();
    textOfImages(nb.project, picturesIn(nb.project, [stack]));
    expect(nb.stacks.get(stack)!.snippets).toHaveLength(6);
    nb.undo();
    expect(namesIn(nb, stack)).toEqual(['page 1.png', 'page 2.png', 'A note', 'page 3.png']);
  });

  it('puts the text of an image that lies loose in its box, and gives it no place of its own', () => {
    const nb = treeKeptNowhere();
    const box = nb.addBox('Letters');
    nb.holdFile({ hash: HASH, name: 'card.png', extension: 'png' }, null);
    const card = nb.addImageSnippet(
      { hash: HASH, name: 'card.png', extension: 'png' },
      { box, at: { x: 100, y: 40 } },
    );
    nb.project.setFileText(HASH, 'Greetings from Athens');
    const [made] = textOfImages(nb.project, picturesIn(nb.project, [card]));
    const text = nb.snippets.get(made)!;
    expect(text.in).toBeNull();
    expect(text.box).toBe(box);
    expect(text.at).toBeNull();
  });

  it('makes nothing where no words were read', () => {
    const { nb, two } = aBook();
    expect(textOfImages(nb.project, picturesIn(nb.project, [two]))).toEqual([]);
  });
});

describe('Convert to text', () => {
  it('reads the images not yet read first, and then makes the text of all', async () => {
    const { nb, stack } = aBook();
    reading.read.mockImplementation(async (project: Nb['project'], images: { hash: string }[]) => {
      for (const i of images) project.setFileText(i.hash, 'Read now');
      return images.length;
    });
    const made = await makeTextOf(nb.project, [stack]);
    expect(reading.read).toHaveBeenCalledWith(
      nb.project,
      [{ hash: OTHER, name: 'page 2.png', extension: 'png' }],
      {
        quiet: true,
      },
    );
    expect(made).toHaveLength(3);
    expect(namesIn(nb, stack)).toContain('page 2.png (text)');
    expect(notifyOk).toHaveBeenCalledWith('3 elements of the words read are made');
  });

  it('makes nothing where the reading was stopped', async () => {
    const { nb, stack } = aBook();
    reading.read.mockImplementation(async () => {
      reading.stopped = true;
      return 0;
    });
    expect(await makeTextOf(nb.project, [stack])).toEqual([]);
    expect(nb.stacks.get(stack)!.snippets).toHaveLength(4);
  });

  it('says so where every image was read and none had words', async () => {
    const { nb, two } = aBook();
    nb.project.setFileText(OTHER, '');
    expect(await makeTextOf(nb.project, [two])).toEqual([]);
    expect(reading.read).not.toHaveBeenCalled();
    expect(notify).toHaveBeenCalledWith('No words were read in these images');
  });
});

/** A text snippet with words, put in a stack after the snippet given. */
function text(nb: Nb, name: string, words: string, after?: string): string {
  const id = nb.addTextSnippet({ name, ...(after ? { after } : {}) });
  nb.addText(id, words);
  return id;
}

describe('what a PDF of a stack is made of', () => {
  it('is its images and its texts with words, in their order, a text by its name and its text', () => {
    const { nb, one, stack } = aBook();
    text(nb, 'The envelope', 'Posted from Athens', one);
    const items = bookItemsIn(nb.project, [stack]);
    expect(items.map((i) => i.kind)).toEqual(['image', 'text', 'image', 'image']);
    expect(items[0]).toEqual({ kind: 'image', hash: HASH });
    const note = items[1];
    if (note.kind !== 'text') throw new Error('a text');
    expect(note.name).toBe('The envelope');
    expect(JSON.stringify(note.blocks)).toContain('Posted from Athens');
  });

  it('leaves out a text with no words', () => {
    const { nb, stack } = aBook();
    // The note of the book has an empty paragraph already; this one has only spaces.
    text(nb, 'Spaces', '   ');
    expect(bookItemsIn(nb.project, [stack]).map((i) => i.kind)).toEqual([
      'image',
      'image',
      'image',
    ]);
  });

  it('leaves out a text read from an image that is one of those: its words are under the image’s page', () => {
    const { nb, one, stack } = aBook();
    const [reading] = textOfImages(nb.project, picturesIn(nb.project, [stack]));
    expect(nb.snippet(reading)!.about.readFrom).toBe(one);
    expect(namesIn(nb, stack)).toContain('page 1.png (text)');
    expect(bookItemsIn(nb.project, [stack]).map((i) => i.kind)).toEqual([
      'image',
      'image',
      'image',
    ]);
  });

  it('keeps a text read from an image that is not among those, and a text of the writer’s own', () => {
    const { nb, stack } = aBook();
    const far = image(nb, 'd'.repeat(64), 'far.png');
    nb.project.setFileText('d'.repeat(64), 'Words from far away');
    const [reading] = textOfImages(nb.project, picturesIn(nb.project, [far]));
    nb.putInStack([reading], stack);
    text(nb, 'Typed', 'Typed by the writer', reading);
    const texts = bookItemsIn(nb.project, [stack]).filter((i) => i.kind === 'text');
    expect(texts.map((i) => (i.kind === 'text' ? i.name : ''))).toEqual([
      'far.png (text)',
      'Typed',
    ]);
  });

  it('does not take a text that lies outside the stack', () => {
    const { nb, stack } = aBook();
    const loose = text(nb, 'Loose', 'Not in the stack');
    expect(bookItemsIn(nb.project, [stack]).some((i) => i.kind === 'text')).toBe(false);
    nb.putInStack([loose], stack);
    expect(bookItemsIn(nb.project, [stack]).filter((i) => i.kind === 'text')).toHaveLength(1);
  });
});

describe('the reference a PDF is given to', () => {
  it('is the reference that is a source of every image', () => {
    const { nb, source, stack } = aBook();
    expect(referenceOf(nb.project, picturesIn(nb.project, [stack]))).toBeNull();
    const was = nb.project.ySources.get(source) as object;
    nb.transact(() => nb.project.ySources.set(source, { ...was, reference: 'nagy1979' }));
    expect(referenceOf(nb.project, picturesIn(nb.project, [stack]))).toBe('nagy1979');
    const other = image(nb, 'd'.repeat(64), 'loose.png');
    nb.putInStack([other], stack);
    expect(referenceOf(nb.project, picturesIn(nb.project, [stack]))).toBeNull();
  });
});

describe('Make a PDF', () => {
  const made = (
    pages: number,
    more: Partial<{ withWords: boolean; failed: number; leftOut: number; read: number }> = {},
  ) => ({
    file: { hash: 'f'.repeat(64), references: [] },
    pages,
    read: pages,
    withWords: true,
    leftOut: 0,
    failed: 0,
    ...more,
  });

  it('makes a PDF of the images of a stack in their order, named as the stack, and says how many pages', async () => {
    const { nb, stack } = aBook();
    api.ocrBook.mockResolvedValue(made(3));
    expect(await bookMaking.make(nb.project, stack)).not.toBeNull();
    expect(api.ocrBook).toHaveBeenCalledWith(
      [
        { kind: 'image', hash: HASH },
        { kind: 'image', hash: OTHER },
        { kind: 'image', hash: THIRD },
      ],
      'The letter',
      null,
      expect.objectContaining({ languages: ['eng'] }),
      expect.any(String),
    );
    expect(api.put).toHaveBeenCalledWith(expect.objectContaining({ hash: 'f'.repeat(64) }));
    const told = vi.mocked(toasts.show).mock.calls[0][0];
    expect(told.message).toBe('A PDF of 3 pages is made');
    expect(told.detail).toBeUndefined();
    told.action!.run();
    expect(api.go).toHaveBeenCalledWith({ view: 'files', file: 'f'.repeat(64) });
    expect(bookMaking.busy).toBe(false);
  });

  it('hands over the texts of the stack among its images, in their order, and counts the pages of both', async () => {
    const { nb, two, stack } = aBook();
    text(nb, 'The envelope', 'Posted from Athens', two);
    api.ocrBook.mockResolvedValue(made(4));
    await bookMaking.make(nb.project, stack);
    const items = api.ocrBook.mock.calls[0][0];
    expect(items.map((i: { kind: string }) => i.kind)).toEqual(['image', 'image', 'text', 'image']);
    expect(items[2].name).toBe('The envelope');
    expect(vi.mocked(toasts.show).mock.calls[0][0].message).toBe('A PDF of 4 pages is made');
  });

  it('does not hand over the reading of an image of the stack', async () => {
    const { nb, stack } = aBook();
    textOfImages(nb.project, picturesIn(nb.project, [stack]));
    api.ocrBook.mockResolvedValue(made(3));
    await bookMaking.make(nb.project, stack);
    expect(api.ocrBook.mock.calls[0][0].map((i: { kind: string }) => i.kind)).toEqual([
      'image',
      'image',
      'image',
    ]);
  });

  it('is made of a stack of texts alone, with no language and without asking where Tesseract is', async () => {
    const nb = treeKeptNowhere();
    const one = text(nb, 'One', 'First words');
    const two = text(nb, 'Two', 'Second words');
    const stack = nb.addStack({ name: 'Notes' });
    nb.layInStack(stack, [one, two]);
    api.tools = { tesseract: null, ocrLanguages: [] };
    api.ocrBook.mockResolvedValue(made(2, { read: 0 }));
    expect(await bookMaking.make(nb.project, stack)).not.toBeNull();
    const [items, name, reference, asked] = api.ocrBook.mock.calls[0];
    expect(items.map((i: { kind: string }) => i.kind)).toEqual(['text', 'text']);
    expect([name, reference, asked.languages]).toEqual(['Notes', null, []]);
    expect(vi.mocked(toasts.show).mock.calls[0][0].detail).toBeUndefined();
    api.tools = { tesseract: '5.5.0', ocrLanguages: ['eng'] };
  });

  it('is nothing where nothing in the stack makes a page', async () => {
    const nb = treeKeptNowhere();
    const empty = nb.addTextSnippet({ name: 'Empty' });
    const stack = nb.addStack({ name: 'Nothing' });
    nb.layInStack(stack, [empty]);
    expect(await bookMaking.make(nb.project, stack)).toBeNull();
    expect(api.ocrBook).not.toHaveBeenCalled();
  });

  it('says how many elements could not be made pages', async () => {
    const { nb, stack } = aBook();
    api.ocrBook.mockResolvedValue(made(2, { leftOut: 2 }));
    await bookMaking.make(nb.project, stack);
    expect(vi.mocked(toasts.show).mock.calls[0][0].detail).toBe(
      '2 elements could not be made pages.',
    );
  });

  it('is made without words where Tesseract is not installed, and says so', async () => {
    const { nb, stack } = aBook();
    api.tools = { tesseract: null, ocrLanguages: [] };
    api.ocrBook.mockResolvedValue(made(3, { withWords: false }));
    await bookMaking.make(nb.project, stack);
    expect(api.ocrBook.mock.calls[0][3].languages).toEqual([]);
    expect(vi.mocked(toasts.show).mock.calls[0][0].detail).toContain('Tesseract');
    api.tools = { tesseract: '5.5.0', ocrLanguages: ['eng'] };
  });
});
