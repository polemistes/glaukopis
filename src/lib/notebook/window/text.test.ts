import { describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { NotebookFile } from '$lib/api/notebook';
import { t } from '$lib/i18n';
import { bodySchema } from '$lib/project/model/schema';
import { isEmptySnippet, isPictureEnding, snippetTextOf, readSnippetDoc } from './text';

const PNG = 'a'.repeat(64);
const PDF = 'b'.repeat(64);

const view = (hash: string, name: string): FileView => ({
  hash,
  path: `files/${hash}/${name}`,
  name,
  kind: 'picture',
  size: 10,
  exists: true,
  folder: null,
  origin: null,
  added: '2026-11-16T10:00:00Z',
  width: 320,
  height: 200,
  alt: '',
  madeFrom: null,
  bookmarks: [],
  references: [],
});

const taken = (hash: string, name: string, shown: boolean): NotebookFile => ({
  file: view(hash, name),
  shown: shown ? view(hash, name) : null,
  time: null,
  taken: null,
  place: null,
});

const s = bodySchema;

describe('the text of a snippet as the window hands it over', () => {
  it('has the document, its words line by line, and each file it holds once', () => {
    const doc = s.node('doc', null, [
      s.node('paragraph', { kind: 'item' }, [s.text('One')]),
      s.node('paragraph', null, [s.text('Two'), s.node('hard_break'), s.text('lines')]),
      s.node('figure', { file: PNG, extension: 'png', name: 'owl.png' }),
      s.node('file', { hash: PDF, name: 'letter.pdf', extension: 'pdf' }),
      s.node('file', { hash: PDF, name: 'letter.pdf', extension: 'pdf' }),
    ]);
    const text = snippetTextOf(doc);
    expect(text.words).toBe('One\nTwo\nlines');
    expect(text.files).toEqual([
      { hash: PNG, name: 'owl.png' },
      { hash: PDF, name: 'letter.pdf' },
    ]);
    expect(s.nodeFromJSON(text.doc).eq(doc)).toBe(true);
    expect(isEmptySnippet(text)).toBe(false);
  });

  it('is empty where it has no words and no file; a picture alone is a snippet', () => {
    expect(isEmptySnippet(snippetTextOf(s.node('doc', null, [s.node('paragraph')])))).toBe(true);
    expect(isEmptySnippet({ words: ' \n ', files: [] })).toBe(true);
    expect(isEmptySnippet({ words: '', files: [{ hash: PNG, name: 'owl.png' }] })).toBe(false);
  });

  it('shows as pictures the files a figure shows as they are', () => {
    expect(['png', 'JPG', 'jpeg', 'svg'].every(isPictureEnding)).toBe(true);
    expect(['tiff', 'webp', 'pdf', ''].some(isPictureEnding)).toBe(false);
  });
});

describe('the text of a snippet as the application reads it', () => {
  const files = new Map([
    [PNG, taken(PNG, 'owl.png', true)],
    [PDF, taken(PDF, 'letter.pdf', false)],
  ]);

  it('reads again what the window wrote', () => {
    const doc = s.node('doc', null, [
      s.node('paragraph', { kind: 'todo' }, [s.text('Tick', [s.mark('em')])]),
      s.node('figure', { file: PNG, extension: 'png', name: 'owl.png' }),
      s.node('file', { hash: PDF, name: 'letter.pdf', extension: 'pdf' }),
    ]);
    expect(readSnippetDoc(doc.toJSON(), files)!.doc.eq(doc)).toBe(true);
  });

  it('reads what was pasted with the words: a table, a note, a formula, a citation, texts side by side', () => {
    const p = (...words: string[]) =>
      s.node(
        'paragraph',
        null,
        words.map((w) => s.text(w)),
      );
    const cell = (...content: ReturnType<typeof p>[]) => s.node('table_cell', null, content);
    const doc = s.node('doc', null, [
      p('Before'),
      s.node('tabular', null, [
        s.node('table', null, [
          s.node('table_row', null, [cell(p('Owl')), cell(p('Coin'))]),
          s.node('table_row', null, [
            cell(p('Drachma')),
            cell(s.node('figure', { file: PNG, extension: 'png', name: 'owl.png' })),
          ]),
        ]),
      ]),
      s.node('paragraph', null, [
        s.text('Athena'),
        s.node('footnote', null, [s.text('said once')]),
        s.node('math', { tex: 'x^2' }),
        s.node('citation', { items: [{ id: 'homer', locator: '3' }] }),
      ]),
      s.node('equation', { tex: 'a = b' }),
      s.node('parallel', null, [
        s.node('parallel_side', null, [p('μῆνιν')]),
        s.node('parallel_side', null, [p('the wrath')]),
      ]),
    ]);
    const { doc: read } = readSnippetDoc(doc.toJSON(), files)!;
    for (const words of ['Owl', 'Coin', 'said once', 'μῆνιν', 'the wrath'])
      expect(read.textContent).toContain(words);
    expect(read.eq(doc)).toBe(true);
    expect(snippetTextOf(doc).words).toContain('a = b');
    // The image of a cell that was not taken in leaves the cell empty, and the table as it is.
    expect(readSnippetDoc(doc.toJSON(), new Map())!.doc.textContent).toBe(doc.textContent);
  });

  it('leaves out a picture or a file that was not taken in, and a row that is left empty', () => {
    const json = {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'Words' }] },
        { type: 'row', content: [{ type: 'figure', attrs: { file: 'c'.repeat(64) } }] },
        { type: 'file', attrs: { hash: 'd'.repeat(64), name: 'gone.pdf' } },
        // A file that is no picture does not stand as a figure.
        { type: 'figure', attrs: { file: PDF } },
      ],
    };
    const { doc: read } = readSnippetDoc(json, files)!;
    expect(read.childCount).toBe(1);
    expect(read.textContent).toBe('Words');
  });

  it('fails at what it cannot read, and leaves nothing of it out: a block of another program, or one too deep', () => {
    const words = { type: 'text', text: 'x' };
    let deep: unknown = words;
    for (let i = 0; i < 100; i++) deep = { type: 'paragraph', content: [deep] };
    const line = { type: 'paragraph', content: [words] };
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const strange of [deep, { type: 'of-another-program', content: [words] }, words, 'x'])
      expect(() => readSnippetDoc({ type: 'doc', content: [line, strange] }, files)).toThrow(
        t('notebook-note-unreadable'),
      );
    said.mockRestore();
  });

  it('reads nothing of what is no document', () => {
    expect(readSnippetDoc({ type: 'paragraph' }, files)).toBe(null);
    expect(readSnippetDoc({ type: 'doc', content: [] }, files)).toBe(null);
    expect(readSnippetDoc('doc', files)).toBe(null);
  });
});
