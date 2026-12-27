import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { SnippetTree } from '$lib/notebook/tree/snippets.svelte';

const HASH = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);
const DRAWING = 'c'.repeat(64);

const api = vi.hoisted(() => ({
  ocrPicture: vi.fn(),
  ocrTry: vi.fn(),
  ocrStop: vi.fn(() => Promise.resolve()),
  notebookFile: vi.fn(),
  tools: { tesseract: '5.5.0', ocrLanguages: ['eng', 'nor'] } as {
    tesseract: string | null;
    ocrLanguages: string[];
  } | null,
}));
vi.mock('$lib/api/ocr', async (original) => ({
  ...(await original<typeof import('$lib/api/ocr')>()),
  ocrPicture: api.ocrPicture,
  ocrTry: api.ocrTry,
  ocrStop: api.ocrStop,
}));
vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<typeof import('$lib/api/notebook')>()),
  notebookFile: api.notebookFile,
}));
vi.mock('$lib/ocr/reader.svelte', () => ({
  reader: {
    load: () => Promise.resolve(api.tools),
    first: () => (api.tools?.ocrLanguages.length ? [api.tools.ocrLanguages[0]] : []),
  },
}));
vi.mock('$lib/ui/toast.svelte', () => ({ notifyError: vi.fn(), notifyOk: vi.fn() }));

const { imageReading, textOfTried } = await import('./reading.svelte');
const { heldPicturesIn } = await import('./elements');
const { treeKeptNowhere } = await import('$lib/notebook/tree/snippets.svelte');
const { notifyError, notifyOk } = await import('$lib/ui/toast.svelte');

/** What the reading of a picture by its hash gives: paragraphs of words. */
const imported = (...paragraphs: string[]) => ({
  title: 'sign',
  sections: [
    {
      blocks: paragraphs.map((words) => ({
        kind: 'paragraph',
        content: [{ kind: 'text', text: words, marks: {} }],
      })),
    },
  ],
});

const backendError = (kind: string) => ({ kind, message: kind });

/** Puts a figure of an image at the end of a text. */
function addFigure(
  nb: SnippetTree,
  snippet: string,
  file: { hash: string; name: string; extension: string },
) {
  nb.transact(() => {
    const figure = new Y.XmlElement('figure');
    figure.setAttribute('id', `${snippet}-${file.hash}`);
    figure.setAttribute('file', file.hash);
    figure.setAttribute('name', file.name);
    figure.setAttribute('extension', file.extension);
    const fragment = nb.fragment(snippet)!;
    fragment.insert(fragment.length, [figure]);
  });
}

function withImages() {
  const nb = treeKeptNowhere();
  const one = nb.addSnippet();
  addFigure(nb, one, { hash: HASH, name: 'sign.png', extension: 'png' });
  const two = nb.addSnippet();
  addFigure(nb, two, { hash: OTHER, name: 'board.jpg', extension: 'jpg' });
  addFigure(nb, two, { hash: HASH, name: 'sign.png', extension: 'png' });
  addFigure(nb, two, { hash: DRAWING, name: 'plan.svg', extension: 'svg' });
  return { nb, one, two };
}

beforeEach(() => {
  vi.clearAllMocks();
  api.tools = { tesseract: '5.5.0', ocrLanguages: ['eng', 'nor'] };
});

describe('the images of snippets', () => {
  it('are those a reading can read, each once, in the order they stand', () => {
    const { nb, one, two } = withImages();
    expect(heldPicturesIn(nb.project, [one, two])).toEqual([
      { hash: HASH, name: 'sign.png', extension: 'png' },
      { hash: OTHER, name: 'board.jpg', extension: 'jpg' },
    ]);
  });
});

describe('the images of a stack', () => {
  it('are those at every depth, in the order of the tree, each once', () => {
    const nb = treeKeptNowhere();
    const image = (hash: string, name: string) => {
      nb.holdFile({ hash, name, extension: 'png' }, null);
      return nb.addImageSnippet({ hash, name, extension: 'png' });
    };
    const first = image(HASH, 'first.png');
    const words = nb.addTextSnippet();
    const inner = nb.addStack({ name: 'Inner' });
    const deep = image(OTHER, 'deep.png');
    nb.layInStack(inner, [deep]);
    const outer = nb.addStack({ name: 'Outer' });
    const again = image(HASH, 'again.png');
    nb.layInStack(outer, [first, inner, words, again]);
    expect(heldPicturesIn(nb.project, [outer])).toEqual([
      { hash: HASH, name: 'first.png', extension: 'png' },
      { hash: OTHER, name: 'deep.png', extension: 'png' },
    ]);
    expect(heldPicturesIn(nb.project, [deep, outer]).map((i) => i.name)).toEqual([
      'deep.png',
      'first.png',
    ]);
    expect(heldPicturesIn(nb.project, [words])).toEqual([]);
  });
});

describe('reading the text of images', () => {
  it('reads each image in the languages chosen, and keeps what was read for finding', async () => {
    const { nb, one, two } = withImages();
    api.ocrPicture.mockImplementation((hash: string) =>
      Promise.resolve(hash === HASH ? imported('To the', 'Pnyx') : imported('Agora')),
    );
    const images = heldPicturesIn(nb.project, [one, two]);
    expect(await imageReading.read(nb.project, images)).toBe(2);
    expect(api.ocrPicture).toHaveBeenCalledTimes(2);
    expect(api.ocrPicture.mock.calls[0][1]).toEqual(
      expect.objectContaining({ languages: ['eng'], text: 'keep', shape: false }),
    );
    expect(nb.files.get(HASH)!.text).toBe('To the\nPnyx');
    expect([one, two].map((id) => nb.snippet(id)!.words.includes('pnyx'))).toEqual([true, true]);
    expect([one, two].map((id) => nb.snippet(id)!.words.includes('agora'))).toEqual([false, true]);
    expect(notifyOk).toHaveBeenCalled();
    expect(imageReading.busy).toBe(false);
  });

  it('reads an image the library does not list by its place in the store', async () => {
    const { nb, one } = withImages();
    api.ocrPicture.mockRejectedValue(backendError('not-found'));
    api.notebookFile.mockResolvedValue({ hash: HASH, path: `files/${HASH}.png` });
    api.ocrTry.mockResolvedValue({
      paragraphs: [
        [
          { text: 'To', line: true },
          { text: 'the', line: false },
          { text: 'Pnyx', line: true },
        ],
      ],
    });
    expect(await imageReading.read(nb.project, heldPicturesIn(nb.project, [one]))).toBe(1);
    expect(api.ocrTry).toHaveBeenCalledWith(
      `files/${HASH}.png`,
      true,
      1,
      expect.objectContaining({ languages: ['eng'] }),
      expect.any(String),
    );
    expect(nb.files.get(HASH)!.text).toBe('To the\nPnyx');
  });

  it('says that Tesseract is not installed, and reads nothing', async () => {
    const { nb, one } = withImages();
    api.tools = { tesseract: null, ocrLanguages: [] };
    expect(await imageReading.read(nb.project, heldPicturesIn(nb.project, [one]))).toBe(0);
    expect(notifyError).toHaveBeenCalledWith(
      expect.stringContaining('Tesseract, which reads text in images, is not installed'),
    );
    expect(api.ocrPicture).not.toHaveBeenCalled();
    expect(nb.files.get(HASH)!.text).toBeUndefined();
  });

  it('says that Tesseract has no language, and reads nothing', async () => {
    const { nb, one } = withImages();
    api.tools = { tesseract: '5.5.0', ocrLanguages: [] };
    expect(await imageReading.read(nb.project, heldPicturesIn(nb.project, [one]))).toBe(0);
    expect(notifyError).toHaveBeenCalledWith(
      expect.stringContaining('Tesseract has no data for any language'),
    );
    expect(api.ocrPicture).not.toHaveBeenCalled();
  });

  it('stops: the image being read is let go, and those after it are not read', async () => {
    const { nb, one, two } = withImages();
    let release: (value: unknown) => void = () => {};
    api.ocrPicture.mockImplementationOnce(() => new Promise((r) => (release = r)));
    const reading = imageReading.read(nb.project, heldPicturesIn(nb.project, [one, two]));
    await vi.waitFor(() => expect(imageReading.now).not.toBeNull());
    expect(imageReading.now).toEqual({ name: 'sign.png', done: 0, count: 2 });
    imageReading.stop();
    expect(api.ocrStop).toHaveBeenCalled();
    release(imported('Late'));
    expect(await reading).toBe(0);
    expect(api.ocrPicture).toHaveBeenCalledTimes(1);
    expect(nb.files.get(HASH)!.text).toBeUndefined();
    expect(imageReading.busy).toBe(false);
  });

  it('says what could not be read, and goes on with the rest', async () => {
    const { nb, one, two } = withImages();
    api.ocrPicture
      .mockRejectedValueOnce(backendError('failed'))
      .mockResolvedValueOnce(imported('Agora'));
    expect(await imageReading.read(nb.project, heldPicturesIn(nb.project, [one, two]))).toBe(1);
    expect(notifyError).toHaveBeenCalledWith(
      'The text of sign.png could not be read',
      expect.anything(),
    );
    expect(nb.files.get(OTHER)!.text).toBe('Agora');
  });

  it('reads nothing by itself', () => {
    withImages();
    expect(api.ocrPicture).not.toHaveBeenCalled();
    expect(api.ocrTry).not.toHaveBeenCalled();
  });
});

describe('the words of a picture tried', () => {
  it('are its lines as Tesseract found them', () => {
    expect(
      textOfTried({
        paragraphs: [
          [
            { text: 'One', line: true },
            { text: 'two', line: false },
          ],
          [{ text: 'Three', line: true }],
        ],
      } as never),
    ).toBe('One two\nThree');
  });
});
