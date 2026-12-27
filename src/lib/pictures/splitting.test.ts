import { describe, expect, it } from 'vitest';
import type { FileView } from '$lib/api/files';
import { treeKeptNowhere } from '$lib/notebook/tree/snippets.svelte';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { halfNames, replaceByHalves } from './splitting';

const WHOLE = 'a'.repeat(64);
const LEFT = 'b'.repeat(64);
const RIGHT = 'c'.repeat(64);

const half = (hash: string, name: string): FileView =>
  ({ hash, name, width: 1000, height: 1600, alt: '' }) as FileView;

const halves = [half(LEFT, 'Book 12 (left).jpg'), half(RIGHT, 'Book 12 (right).jpg')] as const;

/** A notebook with one scan of a double page held and read, an image snippet of it, and a source. */
function withScan(name = 'Page 12') {
  const nb = treeKeptNowhere();
  const source = nb.addSource({ sort: 'file', name: 'Book.pdf', locator: '12' });
  nb.holdFile({ hash: WHOLE, name: 'Book 12.jpg', extension: 'jpg' }, source);
  nb.project.setFileText(WHOLE, 'Words read in both pages');
  const id = nb.addImageSnippet(
    { hash: WHOLE, extension: 'jpg', name: 'Book 12.jpg', alt: 'Two pages' },
    {
      name,
      sources: [source],
      tags: ['iliad'],
      about: { way: 'read', device: 'Desk', pixels: { width: 2000, height: 1600 }, turned: 6 },
    },
  );
  return { nb, id, source };
}

describe('the names of the halves', () => {
  it('are the name with 1 and 2 after it, whichever page is first', () => {
    expect(halfNames('Page 12')).toEqual(['Page 12 1', 'Page 12 2']);
  });
});

describe('a snippet made two', () => {
  it('lies in its place in its stack, the first after the places it held and before what came next', () => {
    const { nb, id } = withScan();
    const before = nb.addImageSnippet({ hash: 'd'.repeat(64), extension: 'jpg', name: 'before' });
    const next = nb.addImageSnippet({ hash: 'e'.repeat(64), extension: 'jpg', name: 'next' });
    const stack = nb.addStack({ name: 'Book' });
    nb.layInStack(stack, [before, id, next]);
    const made = replaceByHalves(nb.project, id, halves)!;
    expect(made).toHaveLength(2);
    expect(nb.stacks.get(stack)!.snippets).toEqual([before, ...made, next]);
    expect(nb.snippets.has(id)).toBe(false);
    expect(made.map((m) => nb.snippet(m)!.name)).toEqual(['Page 12 1', 'Page 12 2']);
    expect(made.map((m) => nb.snippet(m)!.image!.hash)).toEqual([LEFT, RIGHT]);
  });

  it('holds the sources and tags of the whole, and what is known of it but for what was of the whole image', () => {
    const { nb, id, source } = withScan();
    const [first, second] = replaceByHalves(nb.project, id, halves)!;
    for (const made of [first, second]) {
      const snippet = nb.snippet(made)!;
      expect(snippet.sources).toEqual([source]);
      expect(snippet.tags).toEqual(['iliad']);
      expect(snippet.kind).toBe('image');
      expect(snippet.about).toEqual({
        way: 'read',
        device: 'Desk',
        pixels: { width: 1000, height: 1600 },
      });
      expect(snippet.image!.alt).toBe(undefined);
    }
  });

  it('has the files held as made from the whole, with its source, and not the words read in the whole', () => {
    const { nb, id, source } = withScan();
    replaceByHalves(nb.project, id, halves);
    for (const hash of [LEFT, RIGHT]) {
      const held = nb.files.get(hash)!;
      expect([held.madeFrom, held.source, held.text]).toEqual([WHOLE, source, undefined]);
    }
    // The whole stays held, with its words.
    expect(nb.files.get(WHOLE)!.text).toBe('Words read in both pages');
  });

  it('stands where a snippet that lay loose stood, loose as it was, and neither half is given a place of its own', () => {
    const { nb, id } = withScan();
    nb.place([{ id, at: { x: 100, y: 200 } }]);
    const made = replaceByHalves(nb.project, id, halves)!;
    const [first, second] = made.map((m) => nb.snippet(m)!);
    expect(first.in).toBeNull();
    expect(second.in).toBeNull();
    expect(first.at).toBeNull();
    expect(second.at).toBeNull();
  });

  it('leaves what stands under it under the first, as in a document, and undo puts it back', () => {
    const project = new Project(null);
    project.begin('A book');
    const picture = { hash: WHOLE, extension: 'jpg', name: 'Plate.jpg' };
    const id = project.addPicture(picture, { under: PROJECT }, { name: 'Plate' });
    const told = project.addChild(id, { title: 'Description', body: 'Two women.' })!;
    const under = project.addChild(told, { title: 'Of the left' })!;
    const notes = project.addChild(id, { title: 'Notes' })!;
    const [first, second] = replaceByHalves(project, id, halves)!;
    const children = (of: string) => project.tree().children.get(of) ?? [];
    expect(children(PROJECT)).toEqual([first, second]);
    expect([children(first), children(second), children(told)]).toEqual([
      [told, notes],
      [],
      [under],
    ]);
    project.undo();
    expect(children(PROJECT)).toEqual([id]);
    expect(children(id)).toEqual([told, notes]);
  });

  it('is one step of undo, which brings the one snippet back', () => {
    const { nb, id } = withScan();
    const stack = nb.addStack({ name: 'Book' });
    nb.layInStack(stack, [id]);
    nb.checkpoint();
    const made = replaceByHalves(nb.project, id, halves)!;
    expect(nb.snippets.has(id)).toBe(false);
    nb.undo();
    expect(nb.snippets.has(id)).toBe(true);
    expect(made.some((m) => nb.snippets.has(m))).toBe(false);
    expect(nb.stacks.get(stack)!.snippets).toEqual([id]);
    nb.redo();
    expect(nb.snippets.has(id)).toBe(false);
    expect(made.every((m) => nb.snippets.has(m))).toBe(true);
  });

  it('is not made of a text snippet or of one that is not there', () => {
    const { nb } = withScan();
    const text = nb.addTextSnippet({ name: 'Words' });
    expect(replaceByHalves(nb.project, text, halves)).toBeNull();
    expect(replaceByHalves(nb.project, 'gone', halves)).toBeNull();
    expect(nb.snippets.has(text)).toBe(true);
  });
});
