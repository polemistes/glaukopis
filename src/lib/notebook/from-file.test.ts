import { yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import type { SnippetTree } from './tree/snippets.svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { NotebookFile } from '$lib/api/notebook';
import { bodySchema } from '$lib/project/model/schema';

const api = vi.hoisted(() => ({ notebookTakeImage: vi.fn() }));
vi.mock('$lib/api/notebook', () => api);
const toast = vi.hoisted(() => ({ toasts: { show: vi.fn() }, notifyError: vi.fn() }));
vi.mock('$lib/ui/toast.svelte', () => toast);
const go = vi.hoisted(() => vi.fn());
vi.mock('$lib/state/router.svelte', () => ({ router: { go } }));
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { settings } = await import('$lib/state/settings.svelte');
/** What is sent is made in a tree of its own and then a document: here the tree is kept, and what was made is said to be a document. */
const taken = vi.hoisted(() => ({ tree: null as unknown, documentsOf: vi.fn() }));
vi.mock('./into-documents', () => ({ documentsOf: taken.documentsOf }));

const {
  joinLines,
  markedRect,
  pictureToInbox,
  wordsToInbox,
  pagesOf,
  pictureName,
  placeOf,
  referenceChosen,
  sayAdded,
  selectedLines,
  sourceOf,
} = await import('./from-file');

describe('the lines selected, joined', () => {
  it('into running text, with a space between lines', () => {
    expect(joinLines(['The owl of Minerva', 'spreads its wings', 'at dusk.'])).toBe(
      'The owl of Minerva spreads its wings at dusk.',
    );
  });

  it('without the hyphen where a word was broken before a small letter', () => {
    expect(joinLines(['the hyphen-', 'ated word and an exam-', 'ple'])).toBe(
      'the hyphenated word and an example',
    );
    // A soft hyphen is never kept.
    expect(joinLines(['Fug\u00ad', 'Lehre'])).toBe('FugLehre');
  });

  it('keeping a real hyphen before a capital, without a space', () => {
    expect(joinLines(['the North-', 'American owls'])).toBe('the North-American owls');
    // A dash with a space before it is no broken word.
    expect(joinLines(['owls -', 'and hawks'])).toBe('owls - and hawks');
  });

  it('with an empty line between paragraphs where the selection has one', () => {
    expect(joinLines(['First line', 'goes on.', '', 'Second', 'paragraph.'])).toBe(
      'First line goes on.\n\nSecond paragraph.',
    );
    expect(joinLines(['', '  One  ', '', '', 'Two', ''])).toBe('One\n\nTwo');
  });

  it('changing nothing else', () => {
    expect(joinLines(['«Hello,»  she said;', '— the ‘owl’ (sic)'])).toBe(
      '«Hello,»  she said; — the ‘owl’ (sic)',
    );
  });
});

/** Pages of a PDF as the viewer draws them: each line placed in percents of its page. */
function pages(...each: [number, number, string][][]): HTMLElement {
  const root = document.createElement('div');
  each.forEach((lines, i) => {
    const page = document.createElement('div');
    page.className = 'page';
    page.dataset.page = String(i + 1);
    const text = document.createElement('div');
    text.className = 'text';
    text.dataset.pageText = String(i + 1);
    for (const [top, height, words] of lines) {
      const line = document.createElement('div');
      line.className = 'line';
      line.style.top = `${top}%`;
      line.style.height = `${height}%`;
      const span = document.createElement('span');
      span.textContent = words;
      line.append(span, document.createElement('br'));
      text.append(line);
    }
    page.append(text);
    root.append(page);
  });
  document.body.replaceChildren(root);
  return root;
}

const textOf = (root: HTMLElement, page: number, line: number) =>
  root.querySelectorAll(`[data-page-text="${page}"] .line span`)[line].firstChild as Text;

describe('a selection over the pages', () => {
  it('is read line by line, as much of each as it takes in', () => {
    const root = pages([
      [10, 2, 'Short Treatise on owls'],
      [12.5, 2, 'and their hab-'],
      [15, 2, 'its in winter.'],
      [17.5, 2, 'Not this one.'],
    ]);
    const range = document.createRange();
    range.setStart(textOf(root, 1, 0), 6);
    range.setEnd(textOf(root, 1, 2), 14);
    expect(selectedLines(root, range)).toEqual([
      'Treatise on owls',
      'and their hab-',
      'its in winter.',
    ]);
    expect(joinLines(selectedLines(root, range))).toBe(
      'Treatise on owls and their habits in winter.',
    );
  });

  it('parts paragraphs where the room between lines is larger than a line', () => {
    const root = pages([
      [10, 2, 'One line'],
      [12.5, 2, 'and another.'],
      [17, 2, 'A new paragraph'],
      [19.5, 2, 'goes on.'],
    ]);
    const range = document.createRange();
    range.setStart(textOf(root, 1, 0), 0);
    range.setEnd(textOf(root, 1, 3), 8);
    expect(joinLines(selectedLines(root, range))).toBe(
      'One line and another.\n\nA new paragraph goes on.',
    );
  });

  it('runs on from one page to the next, and knows which pages it is on', () => {
    const root = pages(
      [
        [80, 2, 'At the foot of a page'],
        [82.5, 2, 'the sen-'],
      ],
      [[10, 2, 'tence goes on.']],
    );
    const range = document.createRange();
    range.setStart(textOf(root, 1, 0), 0);
    range.setEnd(textOf(root, 2, 0), 14);
    expect(joinLines(selectedLines(root, range))).toBe(
      'At the foot of a page the sentence goes on.',
    );
    expect(pagesOf(root, range)).toEqual([1, 2]);
    const one = document.createRange();
    one.setStart(textOf(root, 2, 0), 0);
    one.setEnd(textOf(root, 2, 0), 5);
    expect(pagesOf(root, one)).toEqual([2, 2]);
    // An end that lies on no page: the pages of the lines it takes in.
    const wide = document.createRange();
    wide.setStart(root, 0);
    wide.setEnd(textOf(root, 1, 1), 3);
    expect(pagesOf(root, wide)).toEqual([1, 1]);
  });

  it('says its place by the numbers in print, a dash between the first and the last', () => {
    const labels = ['i', 'ii', '1', '2', '233', '234'];
    expect(placeOf(labels, 3)).toBe('1');
    expect(placeOf(labels, 5, 6)).toBe('233–234');
    expect(placeOf(labels, 2, 2)).toBe('ii');
    // Where the file tells no number, its count.
    expect(placeOf([], 4, 7)).toBe('4–7');
  });
});

describe('the source of what is taken from a file', () => {
  it('is its one reference, with the place', () => {
    expect(sourceOf({ name: 'a.pdf', references: ['R1'] }, '233–234')).toEqual({
      sort: 'reference',
      reference: 'R1',
      locator: '233–234',
    });
    expect(sourceOf({ name: 'owl.jpg', references: ['R1'] }, null)).toEqual({
      sort: 'reference',
      reference: 'R1',
    });
  });

  it('is the file itself, with the page, where it belongs to no reference', () => {
    expect(sourceOf({ name: 'letter.pdf', references: [] }, '12')).toEqual({
      sort: 'file',
      name: 'letter.pdf',
      locator: '12',
    });
  });

  it('is the one chosen among several, which is kept for the file', () => {
    const file = { name: 'a.pdf', references: ['R1', 'R2'] };
    expect(sourceOf(file, '3')).toBeNull();
    expect(sourceOf(file, '3', 'R9')).toBeNull();
    expect(referenceChosen.get('hash')).toBeNull();
    referenceChosen.set('hash', 'R2');
    expect(sourceOf(file, '3', referenceChosen.get('hash'))).toEqual({
      sort: 'reference',
      reference: 'R2',
      locator: '3',
    });
    expect(referenceChosen.get('other')).toBeNull();
  });

  it('is the same source again by its name, its time and its place', () => {
    const nb = treeKeptNowhere();
    const twelve = nb.addSource({ sort: 'file', name: 'letter.pdf', locator: '12' });
    expect(nb.sources.get(twelve)).toMatchObject({ sort: 'file', locator: '12' });
    expect(nb.addSource({ sort: 'file', name: 'letter.pdf', locator: '12' })).toBe(twelve);
    expect(nb.addSource({ sort: 'file', name: 'letter.pdf', locator: '13' })).not.toBe(twelve);
    expect(nb.addSource({ sort: 'file', name: 'letter.pdf' })).not.toBe(twelve);
  });
});

describe('a part marked', () => {
  it('is a rectangle in the pixels of the canvas, from the size it is shown at', () => {
    const shown = { width: 400, height: 600 };
    const pixels = { width: 800, height: 1200 };
    expect(markedRect({ x: 10, y: 20 }, { x: 110, y: 70 }, shown, pixels)).toEqual({
      x: 20,
      y: 40,
      width: 200,
      height: 100,
    });
    // Drawn backwards, the same.
    expect(markedRect({ x: 110, y: 70 }, { x: 10, y: 20 }, shown, pixels)).toEqual({
      x: 20,
      y: 40,
      width: 200,
      height: 100,
    });
  });

  it('takes in every pixel it touches, and stays within the page', () => {
    const rect = markedRect(
      { x: 10.3, y: -50 },
      { x: 500, y: 20.6 },
      { width: 200, height: 300 },
      { width: 300, height: 450 },
    );
    expect(rect).toEqual({ x: 15, y: 0, width: 285, height: 31 });
    expect(
      markedRect({ x: 5, y: 5 }, { x: 5, y: 40 }, { width: 100, height: 100 }, pixels(100)),
    ).toBeNull();
    expect(markedRect({ x: 0, y: 0 }, { x: 5, y: 5 }, { width: 0, height: 0 }, pixels(100))).toBe(
      null,
    );
  });

  it('is named by the file and the place', () => {
    expect(pictureName('structure.pdf', '3')).toBe('structure 3.png');
    expect(pictureName('owl.jpg', null)).toBe('owl.png');
    expect(pictureName('a/b.pdf', '233–234')).toBe('a b 233–234.png');
  });
});

function pixels(n: number) {
  return { width: n, height: n };
}

const view = (hash: string, name: string): FileView => ({
  hash,
  path: `files/${hash}`,
  name,
  kind: 'picture',
  size: 10,
  exists: true,
  folder: null,
  origin: null,
  added: '2026-11-15T10:00:00Z',
  width: 640,
  height: 480,
  alt: '',
  madeFrom: null,
  bookmarks: [],
  references: [],
});

describe('what is sent is a new document in the Inbox', () => {
  /** The tree what was sent was made in. */
  const tree = () => taken.tree as InstanceType<typeof SnippetTree>;

  beforeEach(() => {
    taken.tree = null;
    taken.documentsOf
      .mockReset()
      .mockImplementation(
        async (take: (tree: SnippetTree) => readonly string[], folder?: string) => {
          const made = treeKeptNowhere();
          taken.tree = made;
          // In the folder that receives: none is said.
          expect(folder).toBeUndefined();
          return made.wholes(await take(made)).map((id) => `document of ${id}`);
        },
      );
    api.notebookTakeImage.mockReset();
    toast.toasts.show.mockReset();
    go.mockReset();
  });

  it('of the words, a text with their source, which keeps how they first read', async () => {
    const document = await wordsToInbox('First paragraph.\n\nSecond one.', {
      sort: 'reference',
      reference: 'R1',
      locator: '233–234',
    });
    const nb = tree();
    expect(nb.list).toHaveLength(1);
    const snippet = nb.list[0];
    expect(document).toBe(`document of ${snippet.id}`);
    expect(snippet.kind).toBe('text');
    expect(snippet.first).toBe('First paragraph.\nSecond one.');
    expect(snippet.about).toEqual({ way: 'read' });
    // Sent without a name, it has the name made of the time it came.
    expect(snippet.name).not.toBe('');
    expect(snippet.sources.length).toBe(1);
    expect(nb.sources.get(snippet.sources[0]!)).toMatchObject({
      sort: 'reference',
      reference: 'R1',
      locator: '233–234',
    });
    const doc = yXmlFragmentToProseMirrorRootNode(nb.fragment(snippet.id)!, bodySchema);
    expect(doc.childCount).toBe(2);
    expect(doc.child(0).textContent).toBe('First paragraph.');
    expect(doc.child(1).textContent).toBe('Second one.');
    doc.descendants((n) => {
      expect(n.marks.some((m) => m.type.name === 'taken')).toBe(false);
    });
    // No file is held for words.
    expect(nb.files.size).toBe(0);
  });

  it('none, where no document could be made of them', async () => {
    taken.documentsOf.mockResolvedValue([]);
    expect(await wordsToInbox('Words.', { sort: 'file', name: 'a.pdf' })).toBeNull();
  });

  it('of the picture of a part, a document whose text is the picture, held with its source', async () => {
    const part = view('e'.repeat(64), 'structure 3.png');
    const file: NotebookFile = {
      file: part,
      shown: part,
      time: null,
      taken: null,
      place: null,
      pixels: { width: 640, height: 480 },
    };
    api.notebookTakeImage.mockResolvedValue(file);
    const document = await pictureToInbox('structure 3.png', new Uint8Array([1, 2, 3]), {
      sort: 'file',
      name: 'structure.pdf',
      locator: '3',
    });
    // Kept as the setting says: PNG, where nothing is chosen.
    expect(api.notebookTakeImage).toHaveBeenCalledWith('structure 3.png', 'AQID', {
      format: 'png',
      quality: 90,
    });
    const nb = tree();
    const snippet = nb.list[0];
    expect(document).toBe(`document of ${snippet.id}`);
    expect(snippet.kind).toBe('image');
    expect(snippet.image).toEqual({ hash: part.hash, extension: 'png', name: 'structure 3.png' });
    expect(snippet.about).toEqual({ way: 'read', pixels: { width: 640, height: 480 } });
    // The picture of the part is held, and nothing else: not the file it was taken from.
    expect([...nb.files.keys()]).toEqual([part.hash]);
    const source = nb.files.get(part.hash)!.source!;
    expect(snippet.sources).toEqual([source]);
    expect(nb.sources.get(source)).toMatchObject({
      sort: 'file',
      name: 'structure.pdf',
      locator: '3',
    });
  });

  it('of the picture of a part, passed with what the images cut out are kept as, JPEG of its quality where that is chosen', async () => {
    const part = view('f'.repeat(64), 'structure 3.jpg');
    const file: NotebookFile = {
      file: part,
      shown: part,
      time: null,
      taken: null,
      place: null,
      pixels: { width: 640, height: 480 },
    };
    api.notebookTakeImage.mockResolvedValue(file);
    settings.value.snippetImages = { format: 'jpeg', quality: 80 };
    try {
      await pictureToInbox('structure 3.png', new Uint8Array([1, 2, 3]), {
        sort: 'file',
        name: 'structure.pdf',
        locator: '3',
      });
      expect(api.notebookTakeImage).toHaveBeenCalledWith('structure 3.png', 'AQID', {
        format: 'jpeg',
        quality: 80,
      });
      // The document holds what the store kept, whatever its ending.
      expect(tree().list[0].image).toEqual({
        hash: part.hash,
        extension: 'jpg',
        name: 'structure 3.jpg',
      });
    } finally {
      settings.value.snippetImages = { format: 'png', quality: 90 };
    }
  });

  it('nothing is made of what the store did not take as a picture', async () => {
    const part = view('a'.repeat(64), 'structure 3.png');
    api.notebookTakeImage.mockResolvedValue({
      file: part,
      shown: null,
      time: null,
      taken: null,
      place: null,
    });
    await expect(
      pictureToInbox('structure 3.png', new Uint8Array([1]), { sort: 'file', name: 'a.pdf' }),
    ).rejects.toThrow('structure 3.png is no picture');
    expect(taken.documentsOf).not.toHaveBeenCalled();
  });

  it('said in a message with Show, which opens the document', () => {
    sayAdded('D1');
    const shown = toast.toasts.show.mock.calls[0][0];
    expect(shown.message).toBe('Added to the Inbox');
    expect(shown.action.label).toBe('Show');
    shown.action.run();
    expect(go).toHaveBeenCalledWith({ view: 'project', project: 'D1', mode: 'text' });
  });
});
