import { yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import type { SnippetTree } from './tree/snippets.svelte';
import { describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { NotebookFile, ReadNote, ReadNotes } from '$lib/api/notebook';
import { bodySchema } from '$lib/project/model/schema';
import type { Block } from '$lib/api/text';

vi.mock('$lib/api/notebook', () => ({ notebookTakeFiles: vi.fn(), notebookTakeImage: vi.fn() }));
vi.mock('$lib/ui/toast.svelte', () => ({ notifyError: vi.fn(), toasts: { show: vi.fn() } }));

const { snippetsOfRead, freeBoxName } = await import('./importing');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { FIRST_BOX } = await import('./model/boxes');

type Book = InstanceType<typeof SnippetTree>;

const PNG = 'a'.repeat(64);
const PDF = 'b'.repeat(64);

const view = (hash: string, name: string, kind: FileView['kind']): FileView => ({
  hash,
  path: `files/${hash}`,
  name,
  kind,
  size: 10,
  exists: true,
  folder: null,
  origin: null,
  added: '2026-11-15T10:00:00Z',
  width: kind === 'picture' ? 320 : null,
  height: kind === 'picture' ? 200 : null,
  alt: '',
  madeFrom: null,
  bookmarks: [],
  references: [],
});

const picture: NotebookFile = {
  file: view(PNG, 'owl.png', 'picture'),
  shown: view(PNG, 'owl.png', 'picture'),
  time: null,
  taken: null,
  place: null,
  pixels: { width: 320, height: 200 },
};
const pdf: NotebookFile = {
  file: view(PDF, 'letter.pdf', 'pdf'),
  shown: null,
  time: null,
  taken: null,
  place: null,
};

const paragraph = (text: string): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content: [{ kind: 'text', text, marks: {} }],
});

const figure: Block = {
  kind: 'figure',
  id: 'f1',
  file: PNG,
  extension: 'png',
  name: 'owl.png',
  alt: 'An owl',
  width: 50,
};

const note = (over: Partial<ReadNote>): ReadNote => ({
  key: '',
  name: '',
  made: null,
  tags: [],
  source: null,
  blocks: [],
  held: [],
  attachments: [],
  links: [],
  ...over,
});

/** Three notes: one clipped from a page, one with a picture and a file, the last two linked. */
const three = (): ReadNotes => ({
  notes: [
    note({
      key: 'Athena.md',
      name: 'Athena',
      made: '2026-01-02T10:00:00Z',
      tags: ['owls', '#Greek gods'],
      source: { url: 'https://example.org/athena', title: 'Athena' },
      blocks: [paragraph('The owl was hers.'), paragraph('She was wise.')],
    }),
    note({
      key: 'Owl.md',
      name: 'Owl',
      blocks: [paragraph('A picture of an owl.'), figure],
      held: [picture, pdf],
      attachments: [PDF],
      links: ['Glaux.md'],
    }),
    note({
      key: 'Glaux.md',
      name: 'Glaux',
      blocks: [paragraph('The little owl.')],
      links: ['Owl.md', 'Nowhere.md'],
    }),
  ],
  problems: [],
});

const docOf = (nb: Book, id: string) => {
  const node = yXmlFragmentToProseMirrorRootNode(nb.fragment(id)!, bodySchema);
  node.check();
  return node;
};

const byName = (nb: Book, name: string) => [...nb.snippets.values()].find((n) => n.name === name)!;

describe('notes read from another program, made snippets', () => {
  it('makes a box named after what was imported, with what each note became, not placed and not looked at', () => {
    const nb = treeKeptNowhere();
    const made = snippetsOfRead(nb, three(), 'Vault', 'obsidian', vi.fn())!;
    expect(made.snippets).toHaveLength(3);
    const box = nb.boxes.find((b) => b.id === made.box)!;
    expect(box.name).toBe('Vault');
    expect(made.box).not.toBe(FIRST_BOX);
    const [athena, owl, glaux] = made.snippets;
    for (const id of [athena, glaux]) {
      const n = nb.snippet(id)!;
      expect(n.box).toBe(made.box);
      expect(n.at).toBeNull();
      expect(n.seen).toBe(false);
    }
    expect(nb.stacks.get(owl)).toMatchObject({ box: made.box, at: null, name: 'Owl' });
    expect(nb.snippet(athena)!.name).toBe('Athena');
    expect(nb.snippet(glaux)!.name).toBe('Glaux');
  });

  it('says of each that it came by import, and from which program', () => {
    const nb = treeKeptNowhere();
    const made = snippetsOfRead(nb, three(), 'Vault', 'joplin', vi.fn())!;
    expect(nb.snippet(made.snippets[0])!.about).toEqual({ way: 'import', program: 'Joplin' });
    const parts = nb.stacks.get(made.snippets[1])!.snippets.map((s) => nb.snippet(s)!);
    expect(parts.every((p) => p.about.way === 'import' && p.about.program === 'Joplin')).toBe(true);
    const keep = treeKeptNowhere();
    const [one] = snippetsOfRead(keep, three(), 'Keep', 'keep', vi.fn())!.snippets;
    expect(keep.snippet(one)!.about.program).toBe('Google Keep');
  });

  it('keeps when a note was made, and of those that say none, each after the one before', () => {
    const nb = treeKeptNowhere();
    const made = snippetsOfRead(nb, three(), 'Vault', 'markdown', vi.fn())!;
    const athena = nb.snippet(made.snippets[0])!;
    const owl = nb.stacks.get(made.snippets[1])!;
    const glaux = nb.snippet(made.snippets[2])!;
    expect(athena.made).toBe('2026-01-02T10:00:00.000Z');
    expect(owl.made < glaux.made).toBe(true);
    expect(Date.parse(glaux.made) - Date.parse(owl.made)).toBe(1);
  });

  it('cleans the tags as the notebook cleans them, and gives them to each snippet of a stack', () => {
    const nb = treeKeptNowhere();
    const read = three();
    read.notes[1].tags = ['birds'];
    const made = snippetsOfRead(nb, read, 'Vault', 'markdown', vi.fn())!;
    const athena = nb.snippet(made.snippets[0])!;
    expect(athena.tags).toHaveLength(2);
    expect(athena.tags).toContain('owls');
    expect(athena.tags.some((t) => t.includes('#'))).toBe(false);
    expect(nb.tags.map((t) => t.tag)).toEqual(expect.arrayContaining(athena.tags));
    const parts = nb.stacks.get(made.snippets[1])!.snippets.map((s) => nb.snippet(s)!);
    expect(parts.map((p) => p.tags)).toEqual([['birds'], ['birds']]);
  });

  it('gives a note clipped from a page that page as its source and keeps how its words first read; another is the writer’s own', () => {
    const nb = treeKeptNowhere();
    const made = snippetsOfRead(nb, three(), 'Vault', 'markdown', vi.fn())!;
    const athena = nb.snippet(made.snippets[0])!;
    expect(athena.kind).toBe('text');
    expect(athena.first).toBe('The owl was hers.\nShe was wise.');
    expect(athena.sources.length).toBe(1);
    expect(nb.sources.get(athena.sources[0]!)).toMatchObject({
      sort: 'web',
      url: 'https://example.org/athena',
      title: 'Athena',
    });
    expect(nb.passages.size).toBe(0);
    docOf(nb, athena.id).descendants((node) => {
      expect(node.marks.some((m) => m.type.name === 'taken')).toBe(false);
    });
    const glaux = nb.snippet(made.snippets[2])!;
    expect(glaux.sources).toEqual([]);
    expect(glaux.first).toBe(null);
  });

  it('a note of text and a picture is a stack named as the note, of its text and its picture in order, each named as the note with its number; its other file goes to Files in a folder named as the import', () => {
    const nb = treeKeptNowhere();
    const others = vi.fn();
    const made = snippetsOfRead(nb, three(), 'Vault', 'markdown', others)!;
    const stack = nb.stacks.get(made.snippets[1])!;
    expect(stack.name).toBe('Owl');
    const [text, image] = stack.snippets.map((s) => nb.snippet(s)!);
    expect(text.kind).toBe('text');
    expect(docOf(nb, text.id).textContent).toBe('A picture of an owl.');
    expect(image.kind).toBe('image');
    expect(image.image).toEqual({ hash: PNG, extension: 'png', name: 'owl.png', alt: 'An owl' });
    expect(image.about).toEqual({
      way: 'import',
      program: 'Markdown',
      pixels: { width: 320, height: 200 },
    });
    expect(text.name).toBe('Owl 1');
    expect(image.name).toBe('Owl 2');
    // The picture is held; the letter is not, and goes to Files.
    expect(nb.files.get(PNG)).toMatchObject({ name: 'owl.png', source: null });
    expect(nb.files.get(PDF)).toBeUndefined();
    expect(others).toHaveBeenCalledWith(
      [{ hash: PDF, name: 'letter.pdf', origin: 'letter.pdf' }],
      'Vault',
    );
    expect(nb.summary().files).toEqual([PNG]);
  });

  it('a note of one picture alone is an image snippet named as the note, with what was said under it', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfRead(
      nb,
      {
        notes: [
          note({
            key: 'p',
            name: 'Plate',
            blocks: [
              figure,
              {
                kind: 'paragraph',
                name: 'caption',
                indent: 0,
                content: [{ kind: 'text', text: 'An owl at night', marks: {} }],
              },
            ],
            held: [picture],
          }),
        ],
        problems: [],
      },
      'Pictures',
      'markdown',
      vi.fn(),
    )!.snippets;
    const snippet = nb.snippet(id)!;
    expect(snippet.kind).toBe('image');
    expect(snippet.name).toBe('Plate');
    expect(snippet.about.caption).toBe('An owl at night');
    expect(nb.stacks.size).toBe(0);
  });

  it('a picture among the files at the end of a note is a snippet of the stack after its text', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfRead(
      nb,
      {
        notes: [
          note({
            key: 'a',
            name: 'With a picture',
            blocks: [paragraph('Words.')],
            held: [picture],
            attachments: [PNG],
          }),
        ],
        problems: [],
      },
      'Few',
      'evernote',
      vi.fn(),
    )!.snippets;
    const parts = nb.stacks.get(id)!.snippets.map((s) => nb.snippet(s)!);
    expect(parts.map((p) => p.kind)).toEqual(['text', 'image']);
    expect(parts[1].image!.hash).toBe(PNG);
  });

  it('holds the pictures of a note clipped from a page with the page as their source', () => {
    const nb = treeKeptNowhere();
    const read = three();
    read.notes[0].held = [picture];
    read.notes[0].blocks = [...read.notes[0].blocks, figure];
    const made = snippetsOfRead(nb, read, 'Vault', 'markdown', vi.fn())!;
    const parts = nb.stacks.get(made.snippets[0])!.snippets.map((s) => nb.snippet(s)!);
    const page = parts[0].sources[0];
    expect(nb.files.get(PNG)!.source).toBe(page);
    expect(parts[1].sources).toEqual([page]);
    expect(nb.sources.get(page!)).toMatchObject({ url: 'https://example.org/athena' });
  });

  it('links what two notes that name each other became once, and none to a note not read with them', () => {
    const nb = treeKeptNowhere();
    const made = snippetsOfRead(nb, three(), 'Vault', 'markdown', vi.fn())!;
    const [, owl, glaux] = made.snippets;
    expect(nb.links).toHaveLength(1);
    const [link] = nb.links;
    expect([link.from, link.to].sort()).toEqual([owl, glaux].sort());
  });

  it('is one step of undo, apart from what was done before', () => {
    const nb = treeKeptNowhere();
    nb.addSnippet({ name: 'Before' });
    const made = snippetsOfRead(nb, three(), 'Vault', 'markdown', vi.fn())!;
    expect(nb.snippets.size).toBe(5);
    expect(nb.stacks.size).toBe(1);
    nb.undo();
    expect(nb.snippets.size).toBe(1);
    expect(nb.stacks.size).toBe(0);
    expect(byName(nb, 'Before')).toBeTruthy();
    expect(nb.boxes.some((b) => b.id === made.box)).toBe(false);
    expect(nb.links).toHaveLength(0);
    expect(nb.files.size).toBe(0);
    expect(nb.sources.size).toBe(0);
    nb.redo();
    expect(nb.snippets.size).toBe(5);
  });

  it('names the box with a number after it where a box of that name is there', () => {
    const nb = treeKeptNowhere();
    nb.addBox('Vault');
    const second = snippetsOfRead(nb, three(), 'Vault', 'markdown', vi.fn())!;
    expect(nb.boxes.find((b) => b.id === second.box)!.name).toBe('Vault 2');
    const third = snippetsOfRead(nb, three(), 'vault', 'markdown', vi.fn())!;
    expect(nb.boxes.find((b) => b.id === third.box)!.name).toBe('vault 3');
    expect(freeBoxName(['A', 'B'], '  New   box ')).toBe('New box');
  });

  it('does not make a snippet with no name, no text and no files; nor a box where nothing is left', () => {
    const nb = treeKeptNowhere();
    const read = three();
    read.notes.push(note({ key: 'empty.md', blocks: [paragraph('   ')] }));
    const made = snippetsOfRead(nb, read, 'Vault', 'markdown', vi.fn())!;
    expect(made.snippets).toHaveLength(3);
    expect(
      snippetsOfRead(
        nb,
        { notes: [note({ key: 'x' })], problems: [] },
        'Empty',
        'markdown',
        vi.fn(),
      ),
    ).toBeNull();
    expect(nb.boxes.some((b) => b.name === 'Empty')).toBe(false);
  });

  it('makes a text snippet of a name alone; a note of only a file puts it in Files and makes nothing', () => {
    const nb = treeKeptNowhere();
    const others = vi.fn();
    const made = snippetsOfRead(
      nb,
      {
        notes: [
          note({ key: 'a', name: 'Only a name' }),
          note({ key: 'b', name: 'A letter', held: [pdf], attachments: [PDF] }),
        ],
        problems: [],
      },
      'Few',
      'markdown',
      others,
    )!;
    expect(made.snippets).toHaveLength(1);
    const only = nb.snippet(made.snippets[0])!;
    expect(only).toMatchObject({ kind: 'text', name: 'Only a name' });
    expect(others).toHaveBeenCalledWith([expect.objectContaining({ hash: PDF })], 'Few');
    // Only files: no box, and the files go to Files all the same.
    const alone = vi.fn();
    expect(
      snippetsOfRead(
        nb,
        { notes: [note({ key: 'c', held: [pdf], attachments: [PDF] })], problems: [] },
        'Files only',
        'markdown',
        alone,
      ),
    ).toBeNull();
    expect(nb.boxes.some((b) => b.name === 'Files only')).toBe(false);
    expect(alone).toHaveBeenCalledWith([expect.objectContaining({ hash: PDF })], 'Files only');
  });
});
