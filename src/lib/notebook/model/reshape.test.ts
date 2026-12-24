/**
 * The rule of reading (`reshape.ts`), run over notebooks made by the code
 * as it was before it: every note here is made by the makers of the old
 * shape (`addSnippet`, `addText` with passages, `addFigure`, `addFile`), as
 * the notebooks on the writers' devices were, and then loaded, as a window
 * loads one from disk.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { formInUpdate, formOf } from '$lib/project/model/form';
import { LOAD } from '$lib/project/model/origins';
import { blocksText } from '$lib/project/model/text';
import { nameFor } from '$lib/project/model/names';
import { Notebook, SNIPPETS_FORM, type NotebookTold } from './notebook.svelte';
import { isOldShape, oldNotes, reshapingOf } from './reshape';

const OWL = { hash: 'a'.repeat(64), name: 'owl.jpg', extension: 'jpg' };
const PLATE = { hash: 'c'.repeat(64), name: 'plate.png', extension: 'png' };
const PDF = { hash: 'b'.repeat(64), name: 'thesis', extension: 'pdf' };
const MADE = new Date(2026, 10, 15, 9, 30, 5, 120).toISOString();
const BASE = nameFor(MADE);

afterEach(() => {
  vi.restoreAllMocks();
});

/** A notebook as the code before the rule made one: never loaded, so nothing in it is reshaped. */
function old(): Notebook {
  return new Notebook();
}

/** A notebook loaded from what another holds, as a window loads it from disk. */
function opened(from: Notebook, told: NotebookTold = {}): Notebook {
  const nb = new Notebook(null, told);
  nb.load(Y.encodeStateAsUpdate(from.doc), []);
  return nb;
}

/** A note of the old shape: made, with a time of its own. */
function note(nb: Notebook, options: Parameters<Notebook['addSnippet']>[0] = {}): string {
  return nb.addSnippet({ made: MADE, ...options });
}

/** Words taken in a passage within the first paragraph of a note, after what stands there, as the editor writes them. */
function takenWithin(nb: Notebook, id: string, words: string, passage: string) {
  nb.transact(() => {
    const paragraph = nb.fragment(id)!.get(0) as Y.XmlElement;
    const text = paragraph.get(0) as Y.XmlText;
    text.insert(text.length, words, { taken: { passage } });
  });
}

/** Words said under the first figure of a note. */
function captioned(nb: Notebook, id: string, words: string) {
  nb.transact(() => {
    const figure = nb
      .fragment(id)!
      .toArray()
      .find((c) => c instanceof Y.XmlElement && c.nodeName === 'figure') as Y.XmlElement;
    figure.insert(0, [new Y.XmlText(words)]);
  });
}

/** What the notebook reads of a snippet, every field but its words and pieces, which are looked at apart. */
function fields(nb: Notebook, id: string) {
  const s = nb.snippet(id);
  if (!s) return undefined;
  return {
    name: s.name,
    made: s.made,
    kind: s.kind,
    image: s.image,
    first: s.first,
    about: s.about,
    sources: s.sources,
    picture: s.picture,
    box: s.box,
    in: s.in,
    at: s.at,
    width: s.width,
    height: s.height,
    tags: s.tags,
    went: s.went,
    seen: s.seen,
  };
}

/** The fields a snippet has where nothing else was given. */
const PLAIN = {
  made: MADE,
  image: null,
  first: null,
  about: {},
  sources: [],
  picture: null,
  box: 'first',
  in: null,
  at: null,
  width: null,
  height: null,
  tags: [],
  went: [],
  seen: true,
};

/** A text as the document keeps it, with the mark `taken` and the files left out, as the rule leaves it. */
function untaken(xml: string): string {
  return xml
    .replace(/<taken[^>]*>/g, '')
    .replace(/<\/taken>/g, '')
    .replace(/<file[^>]*><\/file>/g, '');
}

/** The words of what a note holds in its text and under its figures, its files apart, as a list. */
function wordsBefore(nb: Notebook, id: string): string[] {
  return nb
    .snippet(id)!
    .pieces.flatMap((p) =>
      p.kind === 'file'
        ? []
        : [blocksText(p.blocks, true), p.kind === 'figure' ? (p.said ?? '') : ''],
    )
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);
}

/** The words of what a note became: the snippet of its id, or the snippets of the stack of its id in their order. */
function wordsAfter(nb: Notebook, id: string): string[] {
  const ids = nb.snippets.has(id) ? [id] : (nb.stacks.get(id)?.snippets ?? []);
  return ids
    .flatMap((s) => {
      const snippet = nb.snippet(s)!;
      return [
        ...snippet.pieces.map((p) => (p.kind === 'file' ? '' : blocksText(p.blocks, true))),
        snippet.about.caption ?? '',
      ];
    })
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);
}

describe('the rule of reading, over every shape a note can have', () => {
  it('makes an empty note an empty text snippet named by its time', () => {
    const before = old();
    const id = note(before);
    const nb = opened(before);
    expect(fields(nb, id)).toEqual({ ...PLAIN, name: BASE, kind: 'text' });
    expect(nb.ySnippets.get(id)!.get('kind')).toBe('text');
    expect(nb.fragment(id)!.toString()).toBe(before.fragment(id)!.toString());
    expect(nb.snippet(id)!.pieces).toEqual([]);
  });

  it('makes a note of own words a text snippet with no sources and its text as it was', () => {
    const before = old();
    const id = note(before);
    before.addText(id, 'Own words.\nA second line.');
    const nb = opened(before);
    expect(fields(nb, id)).toEqual({ ...PLAIN, name: BASE, kind: 'text' });
    expect(nb.fragment(id)!.toString()).toBe(before.fragment(id)!.toString());
    expect(nb.snippet(id)!.pieces.map((p) => p.kind)).toEqual(['own']);
    expect(wordsAfter(nb, id)).toEqual(wordsBefore(before, id));
  });

  it('makes a note of one passage whole a text snippet with its source and its first reading, the mark taken off', () => {
    const before = old();
    const page = before.addSource({
      sort: 'web',
      url: 'https://example.org/a',
      title: 'A',
      read: '2026-11-15',
    });
    const passage = before.addPassage(page, 'Taken words.\nAnd more.');
    const id = note(before, { name: 'Kept' });
    // Changed after it was taken: the first reading is how it read then.
    before.addText(id, 'Taken words, changed.\nAnd more.', passage);
    const nb = opened(before);
    expect(fields(nb, id)).toEqual({
      ...PLAIN,
      name: 'Kept',
      kind: 'text',
      sources: [page],
      first: 'Taken words.\nAnd more.',
    });
    expect(nb.fragment(id)!.toString()).not.toContain('taken');
    expect(nb.fragment(id)!.toString()).toBe(untaken(before.fragment(id)!.toString()));
    expect(nb.snippet(id)!.holds.passages).toBe(false);
    expect(nb.snippet(id)!.holds.own).toBe(true);
    expect(wordsAfter(nb, id)).toEqual(wordsBefore(before, id));
    // The passage and the source stay in the document, unread by the snippet.
    expect(nb.yPassages.has(passage)).toBe(true);
    expect(nb.sources.has(page)).toBe(true);
  });

  it('makes own words with a passage within a paragraph one text with the passage’s source and no first reading', () => {
    const before = old();
    const book = before.addSource({ sort: 'words', words: 'A book on a shelf' });
    const passage = before.addPassage(book, 'taken words');
    const id = note(before);
    before.addText(id, 'Own words and ');
    takenWithin(before, id, 'taken words', passage);
    const nb = opened(before);
    expect(fields(nb, id)).toEqual({ ...PLAIN, name: BASE, kind: 'text', sources: [book] });
    expect(before.fragment(id)!.toString()).toContain('taken');
    expect(nb.fragment(id)!.toString()).toBe(untaken(before.fragment(id)!.toString()));
    expect(nb.snippet(id)!.begins).toBe('Own words and taken words');
  });

  it('makes two passages from two sources one text with both sources in their order', () => {
    const before = old();
    const first = before.addSource({
      sort: 'web',
      url: 'https://one.example',
      title: '',
      read: '',
    });
    const second = before.addSource({
      sort: 'web',
      url: 'https://two.example',
      title: '',
      read: '',
    });
    const id = note(before);
    before.addText(id, 'From the first.', before.addPassage(first, 'From the first.'));
    before.addText(id, 'From the second.', before.addPassage(second, 'From the second.'));
    const nb = opened(before);
    expect(fields(nb, id)).toEqual({
      ...PLAIN,
      name: BASE,
      kind: 'text',
      sources: [first, second],
    });
    expect(nb.fragment(id)!.toString()).toBe(untaken(before.fragment(id)!.toString()));
    expect(wordsAfter(nb, id)).toEqual(wordsBefore(before, id));
  });

  it('gives a passage without a source no source, and keeps its first reading', () => {
    const before = old();
    const id = note(before);
    before.addText(id, 'Pasted from somewhere.', before.addPassage(null, 'Pasted from somewhere.'));
    const nb = opened(before);
    expect(fields(nb, id)).toEqual({
      ...PLAIN,
      name: BASE,
      kind: 'text',
      first: 'Pasted from somewhere.',
    });
  });

  it('makes a note of one figure an image snippet of its picture with the file’s source, and no text', () => {
    const before = old();
    const file = before.addSource({ sort: 'file', name: 'owl.jpg', time: '2026-11-01T10:00:00Z' });
    before.holdFile(OWL, file);
    const id = note(before);
    before.addFigure(id, { ...OWL, alt: 'A little owl on a branch' });
    const nb = opened(before);
    expect(fields(nb, id)).toEqual({
      ...PLAIN,
      name: BASE,
      kind: 'image',
      image: { ...OWL, alt: 'A little owl on a branch' },
      sources: [file],
      picture: { hash: OWL.hash, extension: 'jpg' },
    });
    const n = nb.ySnippets.get(id)!;
    expect(n.has('body')).toBe(false);
    expect(n.get('image')).toEqual({ ...OWL, alt: 'A little owl on a branch' });
    expect(nb.fragment(id)).toBeNull();
    expect(nb.snippet(id)!.holds.pictures).toBe(true);
    expect(nb.summary().files).toEqual([OWL.hash]);
  });

  it('puts what was said under a figure into what is known of the image snippet', () => {
    const before = old();
    before.holdFile(OWL, null);
    const id = note(before);
    before.addFigure(id, OWL);
    captioned(before, id, 'Athene  noctua, the little owl');
    const nb = opened(before);
    expect(fields(nb, id)).toEqual({
      ...PLAIN,
      name: BASE,
      kind: 'image',
      image: OWL,
      about: { caption: 'Athene noctua, the little owl' },
      picture: { hash: OWL.hash, extension: 'jpg' },
    });
    expect(wordsAfter(nb, id)).toEqual(wordsBefore(before, id));
  });

  it('makes a note of a figure and words a stack with its id, where it lay, of a text and an image', () => {
    const before = old();
    const box = before.addBox('Book');
    const file = before.addSource({ sort: 'file', name: 'owl.jpg' });
    before.holdFile(OWL, file);
    const id = note(before, {
      box,
      at: { x: 40, y: 60 },
      width: 320,
      tags: ['owl', 'bird'],
      seen: false,
    });
    before.addText(id, 'An owl at dusk.');
    before.addFigure(id, OWL);
    before.setHeight(id, 300);
    before.went(id, { what: 'figure', project: 'p1', name: 'A project' });
    const other = note(before, { name: 'Other' });
    before.addLink(id, other);
    const went = before.snippet(id)!.went;
    const nb = opened(before);

    expect(nb.snippets.has(id)).toBe(false);
    expect(nb.ySnippets.has(id)).toBe(false);
    expect(nb.stacks.get(id)).toEqual({
      id,
      name: BASE,
      made: MADE,
      box,
      at: { x: 40, y: 60 },
      width: 320,
      folded: false,
      in: null,
      snippets: [`${id}-1`, `${id}-2`],
      stacks: [],
      count: 2,
      went,
    });
    const lying = { box, in: id, tags: ['bird', 'owl'], seen: false };
    expect(fields(nb, `${id}-1`)).toEqual({
      ...PLAIN,
      ...lying,
      name: `${BASE} 1`,
      kind: 'text',
    });
    expect(fields(nb, `${id}-2`)).toEqual({
      ...PLAIN,
      ...lying,
      name: `${BASE} 2`,
      kind: 'image',
      image: OWL,
      sources: [file],
      picture: { hash: OWL.hash, extension: 'jpg' },
    });
    expect(nb.fragment(`${id}-1`)!.toString()).toBe(
      (before.fragment(id)!.get(0) as Y.XmlElement).toString(),
    );
    // Its link ends at the stack.
    expect(nb.links).toEqual([expect.objectContaining({ from: id, to: other })]);
    expect(wordsAfter(nb, id)).toEqual(wordsBefore(before, id));
    expect(nb.summary().files).toEqual([OWL.hash]);
  });

  it('puts a file only into the files waiting for Files, and the note goes', () => {
    const before = old();
    const file = before.addSource({ sort: 'file', name: 'thesis.pdf' });
    before.holdFile(PDF, file);
    const id = note(before);
    before.addFile(id, PDF);
    const nb = opened(before);
    expect(nb.snippets.has(id)).toBe(false);
    expect(nb.stacks.has(id)).toBe(false);
    expect(nb.toFiles).toEqual([{ ...PDF, source: file }]);
    // Held while it waits, so that the store keeps it.
    expect(nb.summary().files).toEqual([PDF.hash]);
    expect(nb.files.get(PDF.hash)).toMatchObject({ source: file });
  });

  it('keeps the words of a note of a file and words as a text, the file waiting for Files', () => {
    const before = old();
    before.holdFile(PDF, null);
    const id = note(before);
    before.addText(id, 'About the thesis.');
    before.addFile(id, PDF);
    const nb = opened(before);
    expect(fields(nb, id)).toEqual({ ...PLAIN, name: BASE, kind: 'text' });
    expect(nb.fragment(id)!.toString()).not.toContain('<file');
    expect(nb.fragment(id)!.toString()).toBe(untaken(before.fragment(id)!.toString()));
    expect(nb.toFiles).toEqual([{ ...PDF, source: null }]);
    expect(nb.summary().files).toEqual([PDF.hash]);
  });

  it('makes a note of a figure, words and a file a stack of the two, the file waiting for Files', () => {
    const before = old();
    before.holdFile(OWL, null);
    before.holdFile(PDF, null);
    const id = note(before, { name: 'Field trip' });
    before.addFigure(id, OWL);
    before.addText(id, 'Seen by the barn.');
    before.addFile(id, PDF);
    before.addText(id, 'And again at night.');
    const nb = opened(before);
    expect(nb.stacks.get(id)).toMatchObject({
      name: 'Field trip',
      snippets: [`${id}-1`, `${id}-2`],
    });
    expect(fields(nb, `${id}-1`)).toMatchObject({
      name: 'Field trip 1',
      kind: 'image',
      image: OWL,
    });
    expect(fields(nb, `${id}-2`)).toMatchObject({ name: 'Field trip 2', kind: 'text' });
    // The words on both sides of the file are one text; the file is no part of it.
    const text = nb.fragment(`${id}-2`)!.toString();
    expect(text).toContain('Seen by the barn.');
    expect(text).toContain('And again at night.');
    expect(text).not.toContain('<file');
    expect(nb.toFiles.map((f) => f.hash)).toEqual([PDF.hash]);
    expect(wordsAfter(nb, id)).toEqual(wordsBefore(before, id));
    expect(nb.summary().files).toEqual([OWL.hash, PDF.hash].sort());
  });

  it('makes two figures a stack of two images, each with its own source and caption', () => {
    const before = old();
    const one = before.addSource({ sort: 'file', name: 'owl.jpg' });
    const two = before.addSource({ sort: 'file', name: 'plate.png' });
    before.holdFile(OWL, one);
    before.holdFile(PLATE, two);
    const id = note(before);
    before.addFigure(id, OWL);
    captioned(before, id, 'The owl');
    before.addFigure(id, PLATE);
    const nb = opened(before);
    expect(fields(nb, `${id}-1`)).toMatchObject({
      kind: 'image',
      image: OWL,
      sources: [one],
      about: { caption: 'The owl' },
    });
    expect(fields(nb, `${id}-2`)).toMatchObject({
      kind: 'image',
      image: PLATE,
      sources: [two],
      about: {},
    });
  });

  it('gives a passage’s first reading to the one snippet of a stack that holds all of it, and not where two do', () => {
    const before = old();
    const page = before.addSource({ sort: 'web', url: 'https://example.org', title: '', read: '' });
    const whole = before.addPassage(page, 'All of it.');
    const split = before.addPassage(page, 'Half.\nThe other half.');
    before.holdFile(OWL, null);
    const id = note(before);
    before.addText(id, 'All of it.', whole);
    before.addFigure(id, OWL);
    before.addText(id, 'Half.', split);
    before.addFigure(id, OWL);
    before.addText(id, 'The other half.', split);
    const nb = opened(before);
    expect(nb.stacks.get(id)!.snippets).toHaveLength(5);
    expect(nb.snippet(`${id}-1`)!.first).toBe('All of it.');
    expect(nb.snippet(`${id}-3`)!.first).toBeNull();
    expect(nb.snippet(`${id}-5`)!.first).toBeNull();
    expect(nb.snippet(`${id}-3`)!.sources).toEqual([page]);
  });

  it('keeps everything of a note of one kind: its place, width, height, tags, links, what became of it and that it was not seen', () => {
    const before = old();
    const box = before.addBox('Shelf');
    const id = note(before, { box, at: { x: 5, y: 7 }, width: 400, tags: ['kept'], seen: false });
    before.addText(id, 'Words.');
    before.setHeight(id, 200);
    before.went(id, { what: 'text', project: 'p2' });
    const other = note(before, { name: 'Other' });
    before.addLink(other, id);
    const nb = opened(before);
    expect(fields(nb, id)).toEqual({
      ...PLAIN,
      name: BASE,
      kind: 'text',
      box,
      at: { x: 5, y: 7 },
      width: 400,
      height: 200,
      tags: ['kept'],
      went: before.snippet(id)!.went,
      seen: false,
    });
    expect(nb.links).toEqual([expect.objectContaining({ from: other, to: id })]);
  });

  it('makes a note in a stack a stack in that stack at its place, or a snippet that stays there', () => {
    const before = old();
    before.holdFile(OWL, null);
    const several = note(before, { name: 'Several' });
    before.addText(several, 'Words.');
    before.addFigure(several, OWL);
    const one = note(before, { name: 'One' });
    before.addText(one, 'Only words.');
    const outer = before.stack([one, several])!;
    before.renameStack(outer, 'Outer');
    const order = before.ySnippets.get(several)!.get('order');
    const nb = opened(before);
    expect(nb.stacks.get(outer)).toMatchObject({
      name: 'Outer',
      snippets: [one],
      stacks: [several],
      count: 3,
    });
    expect(nb.stacks.get(several)).toMatchObject({ in: outer, at: null, count: 2 });
    expect(nb.yStacks.get(several)!.get('order')).toBe(order);
    expect(nb.snippet(one)).toMatchObject({ kind: 'text', in: outer });
    expect(nb.snippet(`${several}-1`)).toMatchObject({ in: several });
  });

  it('loses no word of any note, and the snippets it makes are the notes there were', () => {
    const before = old();
    const page = before.addSource({ sort: 'web', url: 'https://example.org', title: '', read: '' });
    before.holdFile(OWL, null);
    before.holdFile(PDF, null);
    const ids: string[] = [];
    const make = (fill: (id: string) => void) => {
      const id = note(before);
      fill(id);
      ids.push(id);
    };
    make(() => {});
    make((id) => before.addText(id, 'Own.'));
    make((id) => before.addText(id, 'Taken.', before.addPassage(page, 'Taken.')));
    make((id) => {
      before.addText(id, 'Own and ');
      takenWithin(before, id, 'taken', before.addPassage(page, 'taken'));
    });
    make((id) => before.addFigure(id, OWL));
    make((id) => {
      before.addFigure(id, OWL);
      captioned(before, id, 'Under it');
    });
    make((id) => {
      before.addText(id, 'Before.');
      before.addFigure(id, OWL);
      before.addText(id, 'After.');
    });
    make((id) => before.addFile(id, PDF));
    make((id) => {
      before.addText(id, 'With a file.');
      before.addFile(id, PDF);
    });
    const nb = opened(before);
    for (const id of ids) expect(wordsAfter(nb, id), id).toEqual(wordsBefore(before, id));
    expect(oldNotes(nb.ySnippets)).toEqual([]);
    expect([...nb.snippets.values()].every((s) => s.name)).toBe(true);
    // Eight notes left something; the one of before, figure, after is a stack of three.
    expect(nb.snippets.size).toBe(7 + 3);
    expect(nb.stacks.size).toBe(1);
  });
});

describe('the rule of reading, run again and apart', () => {
  /** A notebook of the old shape with a note of each kind of outcome. */
  function many() {
    const before = old();
    const page = before.addSource({ sort: 'web', url: 'https://example.org', title: '', read: '' });
    before.holdFile(OWL, null);
    before.holdFile(PDF, null);
    const text = note(before);
    before.addText(text, 'Taken.', before.addPassage(page, 'Taken.'));
    const image = note(before);
    before.addFigure(image, OWL);
    const stack = note(before, { tags: ['t'] });
    before.addText(stack, 'Words.');
    before.addFigure(stack, OWL);
    const files = note(before);
    before.addFile(files, PDF);
    return { before, text, image, stack, files };
  }

  it('changes nothing the second time', () => {
    const { before } = many();
    const once = opened(before);
    const again = new Notebook();
    const origins: unknown[] = [];
    again.doc.on('update', (_u: Uint8Array, origin: unknown) => origins.push(origin));
    again.load(Y.encodeStateAsUpdate(once.doc), []);
    expect(origins.every((o) => o === LOAD)).toBe(true);
    expect(formOf(again.doc)).toBe(formOf(once.doc));
    expect(again.doc.toJSON()).toEqual(once.doc.toJSON());
    // Asked of what is reshaped, the rule finds nothing of the old shape.
    for (const [, value] of again.ySnippets) expect(isOldShape(value)).toBe(false);
  });

  it('makes the same on two devices that do it apart, which come together as one', () => {
    const { before, text, image, stack, files } = many();
    const a = opened(before);
    const b = opened(before);
    expect(a.doc.clientID).not.toBe(b.doc.clientID);
    Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc, Y.encodeStateVector(b.doc)), 'remote');
    Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc, Y.encodeStateVector(a.doc)), 'remote');
    expect(a.doc.toJSON()).toEqual(b.doc.toJSON());
    const ids = [...a.snippets.keys()].sort();
    expect(ids).toEqual([text, image, `${stack}-1`, `${stack}-2`].sort());
    expect([...b.snippets.keys()].sort()).toEqual(ids);
    expect([...a.stacks.keys()]).toEqual([stack]);
    expect(a.snippets.has(files)).toBe(false);
    // Nothing twice: the texts are as one device made them.
    const alone = opened(before);
    for (const id of [text, `${stack}-1`])
      expect(a.fragment(id)!.toString()).toBe(alone.fragment(id)!.toString());
    expect(a.toFiles.map((f) => f.hash)).toEqual([PDF.hash]);
    expect(fields(a, `${stack}-1`)).toEqual(fields(alone, `${stack}-1`));
    expect(fields(b, image)).toEqual(fields(alone, image));
  });

  it('brings a note of the old shape that arrives after loading to the new, in a change that is written', async () => {
    const append = vi.fn(async () => {});
    const nb = new Notebook({ append, saveState: async () => {} });
    nb.load(null, []);
    const elsewhere = old();
    elsewhere.holdFile(OWL, null);
    const id = note(elsewhere);
    elsewhere.addText(id, 'From a device not yet updated.');
    elsewhere.addFigure(id, OWL);
    nb.applyFromWindow(Y.encodeStateAsUpdate(elsewhere.doc));
    expect(nb.stacks.get(id)!.snippets).toEqual([`${id}-1`, `${id}-2`]);
    expect(nb.snippet(`${id}-1`)!.kind).toBe('text');
    expect(nb.snippet(id)).toBeUndefined();
    expect(formOf(nb.doc)).toBe(SNIPPETS_FORM);
    await nb.flush();
    expect(append).toHaveBeenCalled();
    // And from a round that comes otherwise than through a window.
    const later = note(elsewhere);
    elsewhere.addText(later, 'Later.');
    Y.applyUpdate(nb.doc, Y.encodeStateAsUpdate(elsewhere.doc), 'remote');
    expect(nb.snippet(later)!.kind).toBe('text');
    expect(nb.ySnippets.get(later)!.get('kind')).toBe('text');
  });

  it('reshapes in two changes, the form first, and never again for its own change', () => {
    const nb = opened(old());
    const kinds: string[] = [];
    nb.doc.on('afterTransaction', (tr: Y.Transaction) => {
      kinds.push(tr.origin === 'record' ? 'record' : tr.local ? 'local' : 'remote');
    });
    const forms: number[] = [];
    nb.doc.on('update', (u: Uint8Array) => forms.push(formInUpdate(u)));
    const elsewhere = old();
    elsewhere.addText(note(elsewhere), 'One.');
    Y.applyUpdate(nb.doc, Y.encodeStateAsUpdate(elsewhere.doc), 'remote');
    expect(kinds).toEqual(['remote', 'local', 'record']);
    expect(forms[1]).toBe(SNIPPETS_FORM);
    expect(forms[2]).toBe(0);
    // A second: the form is said already.
    kinds.length = 0;
    elsewhere.addText(note(elsewhere), 'Two.');
    Y.applyUpdate(nb.doc, Y.encodeStateAsUpdate(elsewhere.doc), 'remote');
    expect(kinds).toEqual(['remote', 'record']);
  });

  it('is not undone', () => {
    const before = old();
    before.holdFile(OWL, null);
    const id = note(before);
    before.addText(id, 'Words.');
    before.addFigure(id, OWL);
    const nb = opened(before);
    expect(nb.canUndo).toBe(false);
    const mine = nb.addTextSnippet({ name: 'Mine' });
    nb.checkpoint();
    const elsewhere = old();
    const arrived = note(elsewhere);
    elsewhere.addText(arrived, 'Arrived.');
    Y.applyUpdate(nb.doc, Y.encodeStateAsUpdate(elsewhere.doc), 'remote');
    expect(nb.snippet(arrived)!.kind).toBe('text');
    nb.undo();
    expect(nb.snippet(mine)).toBeUndefined();
    expect(nb.canUndo).toBe(false);
    expect(nb.stacks.has(id)).toBe(true);
    expect(nb.ySnippets.get(arrived)!.get('kind')).toBe('text');
    expect(oldNotes(nb.ySnippets)).toEqual([]);
  });

  it('leaves the form as it was where there is nothing of the old shape', () => {
    expect(formOf(opened(old()).doc)).toBe(1);
    const before = old();
    note(before);
    expect(formOf(opened(before).doc)).toBe(SNIPPETS_FORM);
  });

  it('leaves a note of the old shape made in this window by the makers of the old shape until it is loaded again', () => {
    const nb = opened(old());
    const id = nb.addSnippet();
    nb.addText(id, 'Made here.');
    expect(isOldShape(nb.ySnippets.get(id))).toBe(true);
    expect(opened(nb).snippet(id)!.kind).toBe('text');
    expect(isOldShape(opened(nb).ySnippets.get(id))).toBe(false);
  });

  it('reads what a note becomes without changing anything', () => {
    const before = old();
    before.holdFile(OWL, null);
    const id = note(before);
    before.addText(id, 'Words.');
    before.addFigure(id, OWL);
    const state = Y.encodeStateVector(before.doc);
    const reshaping = reshapingOf(id, before.ySnippets.get(id)!, {
      snippets: before.ySnippets,
      stacks: before.yStacks,
      passages: before.yPassages as Y.Map<unknown>,
      files: before.yFiles as Y.Map<unknown>,
      toFiles: before.yToFiles,
    });
    expect(reshaping).toMatchObject({ as: 'stack', name: BASE });
    expect(Y.encodeStateVector(before.doc)).toEqual(state);
  });
});

describe('a device in a home of synchronization', () => {
  /** A round of the synchronization that has not yet reached the server, and what lets it. */
  function aRound() {
    let reach!: () => void;
    const reached = new Promise<void>((resolve) => (reach = resolve));
    return { synchronized: () => reached, reach };
  }

  it('reads the notes of the old shape as they are, and reshapes them once a round has reached the server', async () => {
    const before = old();
    const id = note(before);
    before.addText(id, 'Words.');
    const round = aRound();
    const keepBefore = vi.fn(async () => {});
    const nb = opened(before, { synchronized: round.synchronized, keepBefore });
    await nb.reshaped;
    expect(isOldShape(nb.ySnippets.get(id))).toBe(true);
    expect(nb.snippet(id)!.words).toContain('words.');
    expect(formOf(nb.doc)).toBe(1);
    expect(keepBefore).not.toHaveBeenCalled();
    round.reach();
    await nb.afterRound;
    expect(keepBefore).toHaveBeenCalledTimes(1);
    expect(nb.ySnippets.get(id)!.get('kind')).toBe('text');
    expect(nb.snippet(id)!.name).toBe(BASE);
  });

  it('reshapes at once where there is nothing to wait for', () => {
    const before = old();
    const id = note(before);
    const nb = opened(before, { synchronized: () => null });
    expect(nb.ySnippets.get(id)!.get('kind')).toBe('text');
  });

  it('reshapes what arrives through a round at once, while what it read waits', () => {
    const before = old();
    const id = note(before);
    const nb = opened(before, { synchronized: aRound().synchronized });
    const elsewhere = old();
    const arrived = note(elsewhere);
    Y.applyUpdate(nb.doc, Y.encodeStateAsUpdate(elsewhere.doc), 'remote');
    expect(nb.ySnippets.get(arrived)!.get('kind')).toBe('text');
    expect(isOldShape(nb.ySnippets.get(id))).toBe(true);
  });

  it('keeps what another device wrote into a snippet it reshaped, which reaches this one before it reshapes', async () => {
    const before = old();
    before.holdFile(OWL, null);
    const id = note(before);
    before.addText(id, 'Words.');
    before.addFigure(id, OWL);
    // Device A reshaped first, and the writer wrote into the text it made.
    const a = opened(before);
    a.addText(`${id}-1`, 'Written on A after.');
    a.setName(`${id}-2`, 'The owl');
    // Device B, behind, waits for its round, which brings A's changes.
    const round = aRound();
    const b = opened(before, { synchronized: round.synchronized });
    expect(isOldShape(b.ySnippets.get(id))).toBe(true);
    b.applyFromWindow(Y.encodeStateAsUpdate(a.doc, Y.encodeStateVector(b.doc)));
    round.reach();
    await b.afterRound;
    Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc, Y.encodeStateVector(a.doc)), 'remote');
    for (const nb of [a, b]) {
      expect(nb.fragment(`${id}-1`)!.toString()).toContain('Written on A after.');
      expect(nb.snippet(`${id}-2`)!.name).toBe('The owl');
      expect(nb.stacks.get(id)!.snippets).toEqual([`${id}-1`, `${id}-2`]);
    }
    // B reshaped nothing itself: it had it all from A, the form with it.
    expect(formOf(b.doc)).toBe(SNIPPETS_FORM);
    expect(formOf(a.doc)).toBe(SNIPPETS_FORM);
    expect(b.doc.toJSON()).toEqual(a.doc.toJSON());
  });

  it('reshapes nothing after the notebook is closed, should the round reach the server then', async () => {
    const before = old();
    const id = note(before);
    const round = aRound();
    const nb = opened(before, { synchronized: round.synchronized });
    const kinds: unknown[] = [];
    nb.doc.on('afterTransaction', (tr: Y.Transaction) => kinds.push(tr.origin));
    await nb.close();
    round.reach();
    await nb.afterRound;
    expect(nb.closed).toBe(true);
    expect(kinds).not.toContain('record');
    expect(id).toBeTruthy();
  });
});

describe('the name of a note that says no time', () => {
  it('is the earliest time known of anything of it, and none where nothing says one', () => {
    const before = old();
    const page = before.addSource({ sort: 'web', url: 'https://example.org', title: '', read: '' });
    const id = note(before);
    before.addText(id, 'Taken.', before.addPassage(page, 'Taken.'));
    before.went(id, { what: 'text' });
    const bare = note(before);
    before.addText(bare, 'Nothing says when.');
    before.doc.transact(() => {
      before.ySnippets.get(id)!.delete('made');
      before.ySnippets.get(bare)!.delete('made');
      const passage = [...before.yPassages.keys()][0];
      before.yPassages.set(passage, {
        ...before.yPassages.get(passage)!,
        taken: '2026-01-02T03:04:05Z',
      });
    });
    const nb = opened(before);
    expect(nb.snippet(id)!.name).toBe(nameFor('2026-01-02T03:04:05Z'));
    expect(nb.snippet(bare)!.name).toBe('');
    expect(nb.ySnippets.get(bare)!.get('kind')).toBe('text');
  });
});

describe('the folder kept from before', () => {
  it('is asked for before anything is reshaped, and the notes are reshaped once it is kept', async () => {
    const before = old();
    const id = note(before);
    before.addText(id, 'Words.');
    let kept!: () => void;
    const keepBefore = vi.fn(() => new Promise<void>((resolve) => (kept = resolve)));
    const nb = opened(before, { keepBefore });
    await vi.waitFor(() => expect(keepBefore).toHaveBeenCalledTimes(1));
    expect(isOldShape(nb.ySnippets.get(id))).toBe(true);
    expect(formOf(nb.doc)).toBe(1);
    expect(nb.snippet(id)!.words).toContain('words.');
    kept();
    await nb.reshaped;
    expect(nb.ySnippets.get(id)!.get('kind')).toBe('text');
    expect(nb.snippet(id)!.name).toBe(BASE);
    expect(formOf(nb.doc)).toBe(SNIPPETS_FORM);
    // Once kept, what arrives is reshaped at once, and nothing is asked again.
    const elsewhere = old();
    const arrived = note(elsewhere);
    Y.applyUpdate(nb.doc, Y.encodeStateAsUpdate(elsewhere.doc), 'remote');
    expect(nb.snippet(arrived)!.kind).toBe('text');
    expect(keepBefore).toHaveBeenCalledTimes(1);
  });

  it('reshapes nothing where it could not be kept, and is asked again when a note of the old shape arrives', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const before = old();
    const id = note(before);
    before.addText(id, 'Words.');
    const keepBefore = vi.fn(async (): Promise<void> => {
      throw new Error('disk full');
    });
    const nb = opened(before, { keepBefore });
    await nb.reshaped;
    expect(error).toHaveBeenCalled();
    expect(isOldShape(nb.ySnippets.get(id))).toBe(true);
    expect(formOf(nb.doc)).toBe(1);
    expect(nb.snippet(id)!.words).toContain('words.');
    // Kept the next time: what waited and what arrived are reshaped together.
    keepBefore.mockImplementationOnce(async () => {});
    const elsewhere = old();
    const arrived = note(elsewhere);
    Y.applyUpdate(nb.doc, Y.encodeStateAsUpdate(elsewhere.doc), 'remote');
    await vi.waitFor(() => expect(nb.ySnippets.get(arrived)!.get('kind')).toBe('text'));
    expect(nb.ySnippets.get(id)!.get('kind')).toBe('text');
    expect(keepBefore).toHaveBeenCalledTimes(2);
  });

  it('is not asked for where there is nothing of the old shape', () => {
    const keepBefore = vi.fn(async () => {});
    const before = old();
    before.addTextSnippet();
    opened(before, { keepBefore });
    expect(keepBefore).not.toHaveBeenCalled();
  });
});
