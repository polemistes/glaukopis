import { describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { NotebookFile, PdfPage, PdfPages } from '$lib/api/notebook';

vi.mock('$lib/api/notebook', () => ({}));
vi.mock('$lib/files/store.svelte', () => ({ files: { reload: vi.fn(async () => {}) } }));
vi.mock('$lib/ui/toast.svelte', () => ({ notifyError: vi.fn(), toasts: { show: vi.fn() } }));

const { stackNameOf, pageName, stackOfPages } = await import('./pdf-pages');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { referenceChosen } = await import('./from-file');
const { t } = await import('$lib/i18n');

const PDF = 'p'.repeat(64);
const hashOf = (n: number) => String(n).padStart(64, 'f');

const view = (hash: string, name: string): FileView => ({
  hash,
  path: `files/${hash}`,
  name,
  kind: 'picture',
  size: 10,
  exists: true,
  folder: null,
  origin: null,
  added: '2026-11-28T10:00:00Z',
  width: 1200,
  height: 1600,
  alt: '',
  madeFrom: null,
  bookmarks: [],
  references: [],
});

/** A page as the core gives it: a picture as it is, with the words it had, where it had any. */
function page(
  number: number,
  over: { label?: string | null; words?: string | null; turned?: number } = {},
): PdfPage {
  const own = view(hashOf(number), `Book ${over.label ?? number}.jpg`);
  const taken: NotebookFile = {
    file: own,
    shown: own,
    time: null,
    taken: null,
    place: null,
    pixels: { width: 1200, height: 1600 },
    ...(over.turned ? { turned: over.turned } : {}),
  };
  return {
    number,
    label: over.label ?? null,
    taken,
    own: true,
    words: over.words ?? null,
  };
}

const made = (pages: PdfPage[], leftOut: number[] = []): PdfPages => ({ pages, leftOut });
const book = (references: { id: string }[] = []) =>
  ({ hash: PDF, name: 'Book.pdf', references }) as unknown as Pick<
    FileView,
    'hash' | 'name' | 'references'
  >;

describe('the names of a stack of pages and of each page', () => {
  it('the stack is named as the file without its ending', () => {
    expect(stackNameOf('Book.pdf')).toBe('Book');
    expect(stackNameOf('A book.PDF')).toBe('A book');
    expect(stackNameOf('notes')).toBe('notes');
    expect(stackNameOf('.pdf')).toBe('.pdf');
  });

  it('a page is named by the number it has in print, else by its count', () => {
    expect(pageName({ number: 12, label: 'iv' })).toBe('iv');
    expect(pageName({ number: 12, label: 'A-3' })).toBe('A-3');
    expect(pageName({ number: 12, label: null })).toBe(t('notebook-page-named', { number: 12 }));
    expect(pageName({ number: 12, label: null })).toBe('Page 12');
    expect(pageName({ number: 3, label: '  ' })).toBe('Page 3');
  });
});

describe('the pages made a stack', () => {
  it('a snippet to each page, in the order of the pages, in a stack named as the file, in the box given', () => {
    const nb = treeKeptNowhere();
    const box = nb.addBox('Plates');
    const done = stackOfPages(
      nb,
      made([page(1, { label: 'i' }), page(2, { label: 'ii' }), page(3, { label: 'A-1' })]),
      book(),
      box,
    )!;
    expect(done.count).toBe(3);
    expect(done.leftOut).toBe(0);
    const stack = nb.stacks.get(done.stack)!;
    expect(stack.name).toBe('Book');
    expect(stack.box).toBe(box);
    const snippets = stack.snippets.map((id) => nb.snippet(id)!);
    expect(snippets.map((s) => s.name)).toEqual(['i', 'ii', 'A-1']);
    expect(snippets.every((s) => s.kind === 'image' && s.box === box && s.in === stack.id)).toBe(
      true,
    );
    expect(snippets.map((s) => s.image?.hash)).toEqual([hashOf(1), hashOf(2), hashOf(3)]);
    // Not looked at, and collected from a file read here, with what the core read of it.
    expect(snippets.every((s) => s.seen === false)).toBe(true);
    expect(snippets[0].about).toMatchObject({ way: 'read', pixels: { width: 1200, height: 1600 } });
    // The files are held by the notebook.
    expect([...nb.files.keys()].sort()).toEqual([hashOf(1), hashOf(2), hashOf(3)].sort());
  });

  it('a page the file gives no number in print is called Page and its count', () => {
    const nb = treeKeptNowhere();
    const done = stackOfPages(nb, made([page(11), page(12)]), book(), 'first')!;
    const names = nb.stacks.get(done.stack)!.snippets.map((id) => nb.snippet(id)!.name);
    expect(names).toEqual(['Page 11', 'Page 12']);
  });

  it('the source is the file with the page as its place, where it belongs to no reference', () => {
    const nb = treeKeptNowhere();
    const done = stackOfPages(nb, made([page(11), page(12, { label: 'iv' })]), book(), 'first')!;
    const [one, two] = nb.stacks.get(done.stack)!.snippets.map((id) => nb.snippet(id)!);
    expect(nb.sources.get(one.sources[0]!)).toMatchObject({
      sort: 'file',
      name: 'Book.pdf',
      locator: '11',
    });
    expect(nb.sources.get(two.sources[0]!)).toMatchObject({ sort: 'file', locator: 'iv' });
    // Held with it too.
    expect(nb.files.get(hashOf(11))!.source).toBe(one.sources[0]);
  });

  it('the source is the reference the file belongs to, with the page as its locator', () => {
    const nb = treeKeptNowhere();
    const done = stackOfPages(
      nb,
      made([page(7, { label: 'vii' })]),
      book([{ id: 'ref1' }]),
      'first',
    )!;
    const snippet = nb.snippet(nb.stacks.get(done.stack)!.snippets[0])!;
    expect(nb.sources.get(snippet.sources[0]!)).toMatchObject({
      sort: 'reference',
      reference: 'ref1',
      locator: 'vii',
    });
  });

  it('a file of several references gives the one chosen, else itself', () => {
    const nb = treeKeptNowhere();
    const two = [{ id: 'ref1' }, { id: 'ref2' }];
    const first = stackOfPages(nb, made([page(1)]), book(two), 'first')!;
    const alone = nb.snippet(nb.stacks.get(first.stack)!.snippets[0])!;
    expect(nb.sources.get(alone.sources[0]!)).toMatchObject({ sort: 'file', name: 'Book.pdf' });
    referenceChosen.set(PDF, 'ref2');
    const second = stackOfPages(nb, made([page(1)]), book(two), 'first')!;
    const chosen = nb.snippet(nb.stacks.get(second.stack)!.snippets[0])!;
    expect(nb.sources.get(chosen.sources[0]!)).toMatchObject({
      sort: 'reference',
      reference: 'ref2',
    });
  });

  it('the words a page had are the words read in its image, and are what Text of images is made of', () => {
    const nb = treeKeptNowhere();
    const done = stackOfPages(
      nb,
      made([page(1, { words: 'In the beginning\nwas the word' }), page(2)]),
      book(),
      'first',
    )!;
    expect(nb.files.get(hashOf(1))!.text).toBe('In the beginning\nwas the word');
    // A page with none has not been read: it is read when asked.
    expect(nb.files.get(hashOf(2))!.text).toBeUndefined();
    expect(done.count).toBe(2);
  });

  it('the words stay with the picture that is shown, where it is a turned copy of the file', () => {
    const nb = treeKeptNowhere();
    const upright = view(hashOf(90), 'Book 1.jpg');
    const one = page(1, { words: 'Words', turned: 6 });
    one.taken = { ...one.taken, shown: { ...upright, madeFrom: hashOf(1) } };
    const done = stackOfPages(nb, made([one]), book(), 'first')!;
    const snippet = nb.snippet(nb.stacks.get(done.stack)!.snippets[0])!;
    expect(snippet.image?.hash).toBe(hashOf(90));
    expect(nb.files.get(hashOf(90))!.text).toBe('Words');
    expect(nb.files.get(hashOf(1))!.text).toBeUndefined();
    expect(nb.files.get(hashOf(90))!.madeFrom).toBe(hashOf(1));
    expect(snippet.about).toMatchObject({ turned: 6 });
  });

  it('the whole is one step of undo, and the words go with it', () => {
    const nb = treeKeptNowhere();
    const earlier = nb.addSnippet({ made: '2020-01-01T00:00:00.000Z' });
    nb.checkpoint();
    stackOfPages(nb, made([page(1, { words: 'Words' }), page(2), page(3)]), book(), 'first');
    expect(nb.stacks.size).toBe(1);
    expect(nb.list.length).toBe(4);
    nb.undo();
    expect(nb.stacks.size).toBe(0);
    expect(nb.list.map((n) => n.id)).toEqual([earlier]);
    expect(nb.files.get(hashOf(1))).toBeUndefined();
    nb.redo();
    expect(nb.stacks.size).toBe(1);
    expect(nb.files.get(hashOf(1))!.text).toBe('Words');
  });

  it('pages that could not be drawn, or have no picture to show, are said, and nothing is made where none has one', () => {
    const nb = treeKeptNowhere();
    const bare = page(2);
    bare.taken = { ...bare.taken, shown: null };
    const done = stackOfPages(nb, made([page(1), bare], [3, 4]), book(), 'first')!;
    expect(done.count).toBe(1);
    expect(done.leftOut).toBe(3);
    expect(stackOfPages(nb, made([bare], [1]), book(), 'first')).toBeNull();
    expect(stackOfPages(nb, made([]), book(), 'first')).toBeNull();
  });

  it('a stack of hundreds of pages is made at once', () => {
    const nb = treeKeptNowhere();
    const started = performance.now();
    const pages = Array.from({ length: 600 }, (_, i) => page(i + 1));
    const done = stackOfPages(nb, made(pages), book(), 'first')!;
    expect(done.count).toBe(600);
    expect(nb.stacks.get(done.stack)!.snippets.length).toBe(600);
    expect(performance.now() - started).toBeLessThan(10_000);
  });
});
