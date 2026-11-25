import { beforeEach, describe, expect, it, vi } from 'vitest';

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
}));

const { imageSnippetsIn, makeTextOf, textOfImages } = await import('./book');
const { Notebook } = await import('./model/notebook.svelte');
const { notify, notifyOk } = await import('$lib/ui/toast.svelte');

type Nb = InstanceType<typeof Notebook>;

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
  const nb = new Notebook();
  const source = nb.addSource({ sort: 'words', words: 'The archive, box 4' });
  const one = image(nb, HASH, 'page 1.png', source);
  const two = image(nb, OTHER, 'page 2.png', source);
  const three = image(nb, THIRD, 'page 3.png', source);
  const note = nb.addTextSnippet({ name: 'A note' });
  const stack = nb.addStack({ name: 'The letter' });
  nb.layInStack(stack, [one, two, note, three]);
  nb.setFileText(HASH, 'Dear friend,\nthe owls are well.');
  nb.setFileText(THIRD, 'Yours ever');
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
    expect(imageSnippetsIn(nb, [stack]).map((s) => s.id)).toEqual([one, two, three]);
  });
});

describe('text made of the words read in images', () => {
  it('puts a text snippet after each image that has words, with its words, its sources and its name', () => {
    const { nb, source, one, three, stack } = aBook();
    const made = textOfImages(nb, imageSnippetsIn(nb, [stack]));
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
    expect(nb.readsNowPlain(made[0])).toBe('Dear friend,\nthe owls are well.');
    expect(first.first).toBe('Dear friend,\nthe owls are well.');
    expect(first.about.way).toBe('read');
    expect(nb.snippet(one)!.kind).toBe('image');
    expect(nb.readsNowPlain(made[1])).toBe('Yours ever');
    expect(nb.snippet(three)!.in).toBe(stack);
  });

  it('is one step of undo', () => {
    const { nb, stack } = aBook();
    textOfImages(nb, imageSnippetsIn(nb, [stack]));
    expect(nb.stacks.get(stack)!.snippets).toHaveLength(6);
    nb.undo();
    expect(namesIn(nb, stack)).toEqual(['page 1.png', 'page 2.png', 'A note', 'page 3.png']);
  });

  it('puts the text of an image that lies loose beside its card, in its box', () => {
    const nb = new Notebook();
    const box = nb.addBox('Letters');
    nb.holdFile({ hash: HASH, name: 'card.png', extension: 'png' }, null);
    const card = nb.addImageSnippet(
      { hash: HASH, name: 'card.png', extension: 'png' },
      { box, at: { x: 100, y: 40 } },
    );
    nb.setFileText(HASH, 'Greetings from Athens');
    const [made] = textOfImages(nb, imageSnippetsIn(nb, [card]));
    const text = nb.snippets.get(made)!;
    expect(text.in).toBeNull();
    expect(text.box).toBe(box);
    expect(text.at!.x).toBeGreaterThan(100);
    expect(text.at!.y).toBe(40);
  });

  it('makes nothing where no words were read', () => {
    const { nb, two } = aBook();
    expect(textOfImages(nb, imageSnippetsIn(nb, [two]))).toEqual([]);
  });
});

describe('Make text of it', () => {
  it('reads the images not yet read first, and then makes the text of all', async () => {
    const { nb, stack } = aBook();
    reading.read.mockImplementation(async (notebook: Nb, images: { hash: string }[]) => {
      for (const i of images) notebook.setFileText(i.hash, 'Read now');
      return images.length;
    });
    const made = await makeTextOf(nb, [stack]);
    expect(reading.read).toHaveBeenCalledWith(nb, [{ hash: OTHER, name: 'page 2.png' }], {
      quiet: true,
    });
    expect(made).toHaveLength(3);
    expect(namesIn(nb, stack)).toContain('page 2.png (text)');
    expect(notifyOk).toHaveBeenCalledWith('3 text snippets are made');
  });

  it('makes nothing where the reading was stopped', async () => {
    const { nb, stack } = aBook();
    reading.read.mockImplementation(async () => {
      reading.stopped = true;
      return 0;
    });
    expect(await makeTextOf(nb, [stack])).toEqual([]);
    expect(nb.stacks.get(stack)!.snippets).toHaveLength(4);
  });

  it('says so where every image was read and none had words', async () => {
    const { nb, two } = aBook();
    nb.setFileText(OTHER, '');
    expect(await makeTextOf(nb, [two])).toEqual([]);
    expect(reading.read).not.toHaveBeenCalled();
    expect(notify).toHaveBeenCalledWith('No words were read in these images');
  });
});
