import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { APART, CARD_WIDTH } from '$lib/surfaces/model/layout';
import { FIRST_BOX } from '../model/boxes';
import { Notebook } from '../model/notebook.svelte';
import { intoElements } from '../model/to-elements';
import { SnippetTree } from './snippets.svelte';

const HASH = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);

/** A tree with nothing in it but its top. */
function fresh(): SnippetTree {
  const p = new Project(null);
  p.begin('Snippets');
  return new SnippetTree(p);
}

/** A notebook of two boxes, the second receiving: texts, an image, a stack of two, a stack in it, a link, a file read. */
function sample() {
  const nb = new Notebook(null);
  const web = nb.addSource({
    sort: 'web',
    url: 'https://example.org',
    title: 'A page',
    read: '2026-11-01T10:00:00Z',
  });
  const text = nb.addTextSnippet({
    name: 'A text',
    made: '2026-11-01T10:00:00.000Z',
    tags: ['sea', 'harbour'],
    at: { x: 100, y: 40 },
    width: 300,
    sources: [web],
    about: { way: 'selection', device: 'Laptop' },
    first: 'The words as they were.',
  });
  nb.addText(text, 'The words as they are now.');
  const image = nb.addImageSnippet(
    { hash: HASH, extension: 'jpg', name: 'scan.jpg', alt: 'A scan' },
    { name: 'An image', made: '2026-11-02T10:00:00.000Z', at: { x: 10, y: 40 }, seen: false },
  );
  nb.holdFile({ hash: HASH, name: 'scan.jpg', extension: 'jpg', text: 'Harbour master' }, web);
  const one = nb.addTextSnippet({ name: 'One', made: '2026-11-03T10:00:00.000Z' });
  const two = nb.addTextSnippet({ name: 'Two', made: '2026-11-04T10:00:00.000Z' });
  const three = nb.addTextSnippet({ name: 'Three', made: '2026-11-04T11:00:00.000Z' });
  const inner = nb.stack([three])!;
  const stack = nb.stack([one, two])!;
  nb.putInStack([inner], stack);
  const box = nb.addBox('Second');
  nb.receiveIn(box);
  const other = nb.addTextSnippet({ name: 'Elsewhere', box, made: '2026-11-05T10:00:00.000Z' });
  nb.addLink(text, stack);
  return { nb, web, text, image, one, two, three, inner, stack, box, other };
}

/** The notebook made a tree, and read as one. */
function treeOf(nb: Notebook): SnippetTree {
  const p = new Project(null);
  intoElements(nb, p, 'Snippets');
  return new SnippetTree(p);
}

/** What the page reads of a snippet, but the pieces, which are read from another document. */
function readOf(s: ReturnType<Notebook['snippet']>) {
  if (!s) return s;
  const { pieces: _pieces, went: _went, ...rest } = s;
  return { ...rest, image: s.image ? { ...s.image } : null };
}

describe('the tree of Snippets', () => {
  it('reads a converted notebook as the notebook read itself', () => {
    const { nb, box, stack, inner, one, two } = sample();
    const tree = treeOf(nb);
    expect(tree.list.map((s) => s.id)).toEqual(nb.list.map((s) => s.id));
    for (const s of nb.list) expect(readOf(tree.snippet(s.id))).toEqual(readOf(s));
    for (const s of nb.stacks.values()) {
      const t = tree.stacks.get(s.id)!;
      expect({ ...t, went: [] }).toEqual({ ...s, went: [] });
    }
    expect(tree.stacks.get(stack)!.snippets).toEqual([one, two]);
    expect(tree.stacks.get(stack)!.stacks).toEqual([inner]);
    expect(tree.stacks.get(stack)!.count).toBe(3);
    expect(tree.boxes.map((b) => [b.id, b.name])).toEqual(nb.boxes.map((b) => [b.id, b.name]));
    expect(tree.receiving).toBe(box);
    expect(tree.tags).toEqual(nb.tags);
    expect(tree.links.length).toBe(1);
    expect(tree.files.get(HASH)?.text).toBe('Harbour master');
    expect(tree.summary()).toEqual(nb.summary());
  });

  it('makes a snippet in the first box, named by its time, and an image snippet whose text is its picture', () => {
    const tree = fresh();
    const text = tree.addTextSnippet({ made: '2026-11-29T12:00:00.000Z' });
    const image = tree.addImageSnippet({ hash: HASH, extension: 'png', name: 'a.png' });
    expect(tree.project.node(FIRST_BOX)?.parent).toBe(PROJECT);
    expect(tree.snippet(text)).toMatchObject({ box: FIRST_BOX, in: null, kind: 'text' });
    expect(tree.snippet(text)!.name).toMatch(/2026/);
    expect(tree.snippet(image)).toMatchObject({ kind: 'image', image: { hash: HASH } });
    expect(tree.fragment(text)).not.toBeNull();
    expect(tree.summary().files).toEqual([HASH]);
  });

  it('lays what a way in collects as several things into a stack made in the same change, and places and links them there', () => {
    const tree = fresh();
    let ids: string[] = [];
    tree.transact(() => {
      const stack = tree.addStack({ name: 'Page' });
      const a = tree.addTextSnippet({ name: 'A' });
      const b = tree.addTextSnippet({ name: 'B' });
      tree.layInStack(stack, [a, b]);
      const c = tree.addTextSnippet({ name: 'C' });
      tree.place([{ id: c, at: { x: 5, y: 6 } }]);
      tree.addLink(a, c);
      ids = [stack, a, b, c];
    });
    const [stack, a, b, c] = ids;
    expect(tree.stacks.get(stack)).toMatchObject({ name: 'Page', snippets: [a, b], count: 2 });
    expect(tree.snippet(a)?.in).toBe(stack);
    expect(tree.snippet(c)?.at).toEqual({ x: 5, y: 6 });
    expect(tree.links).toHaveLength(1);
  });

  it('makes a stack where the first lay, and takes it apart in lines from there', () => {
    const tree = fresh();
    const a = tree.addTextSnippet({ name: 'A', at: { x: 100, y: 200 } });
    const b = tree.addTextSnippet({ name: 'B' });
    const stack = tree.stack([a, b])!;
    expect(tree.stacks.get(stack)).toMatchObject({ at: { x: 100, y: 200 }, snippets: [a, b] });
    expect(tree.snippet(a)?.at).toBeNull();
    tree.takeApart(stack);
    expect(tree.stacks.has(stack)).toBe(false);
    expect(tree.snippet(a)).toMatchObject({ in: null, at: { x: 100, y: 200 } });
    expect(tree.snippet(b)?.at).toEqual({ x: 100 + CARD_WIDTH + APART, y: 200 });
    tree.undo();
    expect(tree.stacks.get(stack)?.snippets).toEqual([a, b]);
  });

  it('puts into a stack before another, takes out onto the surface, and moves to a box', () => {
    const tree = fresh();
    const a = tree.addTextSnippet({ name: 'A' });
    const b = tree.addTextSnippet({ name: 'B' });
    const c = tree.addTextSnippet({ name: 'C' });
    const stack = tree.stack([a, b])!;
    tree.putInStack([c], stack, b);
    expect(tree.stacks.get(stack)?.snippets).toEqual([a, c, b]);
    tree.takeOut([c], { x: 1, y: 2 });
    expect(tree.snippet(c)).toMatchObject({ in: null, at: { x: 1, y: 2 } });
    const box = tree.addBox('Other');
    tree.moveToBox([stack], box);
    expect(tree.stacks.get(stack)).toMatchObject({ box, in: null, at: null });
    expect(tree.snippet(a)?.box).toBe(box);
  });

  it('moves to a box as a drop on its row does: in one step, lying on the surface no more, also what was in it already', () => {
    const tree = fresh();
    const box = tree.addBox('Other');
    const a = tree.addTextSnippet({ name: 'A', at: { x: 5, y: 5 } });
    const b = tree.addTextSnippet({ name: 'B', box, at: { x: 50, y: 5 } });
    const c = tree.addTextSnippet({ name: 'C', at: { x: 90, y: 5 } });
    tree.moveToBox([a, b], box, { unplace: true });
    expect(tree.snippet(a)).toMatchObject({ box, at: null });
    expect(tree.snippet(b)).toMatchObject({ box, at: null });
    expect(tree.snippet(c)).toMatchObject({ box: FIRST_BOX, at: { x: 90, y: 5 } });
    tree.undo();
    expect(tree.snippet(a)).toMatchObject({ box: FIRST_BOX, at: { x: 5, y: 5 } });
    expect(tree.snippet(b)).toMatchObject({ box, at: { x: 50, y: 5 } });
    // *Move to…* keeps the place.
    tree.moveToBox([a], box);
    expect(tree.snippet(a)).toMatchObject({ box, at: { x: 5, y: 5 } });
  });

  it('gives what a deleted box holds to the first, and keeps the first first', () => {
    const tree = fresh();
    const one = tree.addBox('One');
    const two = tree.addBox('Two');
    tree.moveBox(two, FIRST_BOX);
    expect(tree.boxes.map((b) => b.id)).toEqual([FIRST_BOX, two, one]);
    const a = tree.addTextSnippet({ name: 'A', box: two, at: { x: 3, y: 3 } });
    tree.receiveIn(two);
    expect(tree.receiving).toBe(two);
    tree.deleteBox(two);
    expect(tree.boxes.map((b) => b.id)).toEqual([FIRST_BOX, one]);
    expect(tree.snippet(a)).toMatchObject({ box: FIRST_BOX, at: null });
    expect(tree.receiving).toBe(FIRST_BOX);
  });

  it('keeps tags on elements and counts them', () => {
    const tree = fresh();
    const a = tree.addTextSnippet({ name: 'A', tags: ['sea'] });
    const b = tree.addTextSnippet({ name: 'B' });
    tree.addTag([a, b], 'harbour');
    expect(tree.tags).toEqual([
      { tag: 'harbour', count: 2 },
      { tag: 'sea', count: 1 },
    ]);
    tree.renameTag('harbour', 'sea');
    expect(tree.snippet(b)?.tags).toEqual(['sea']);
    tree.deleteTag('sea');
    expect(tree.tags).toEqual([]);
  });

  it('joins texts into the first, with the sources and the links of all', () => {
    const tree = fresh();
    const s1 = tree.addSource({ sort: 'words', words: 'One' });
    const s2 = tree.addSource({ sort: 'words', words: 'Two' });
    const a = tree.addTextSnippet({ name: 'A', sources: [s1], first: 'x' });
    tree.addText(a, 'First');
    const b = tree.addTextSnippet({ name: 'B', sources: [s2] });
    tree.addText(b, 'Second');
    const c = tree.addTextSnippet({ name: 'C' });
    tree.addLink(b, c);
    expect(tree.join([a, b])).toBe(a);
    expect(tree.snippet(b)).toBeUndefined();
    expect(tree.snippet(a)).toMatchObject({ sources: [s1, s2], first: null });
    // A name of its own, not one of the time, stands before the text it named.
    expect(tree.readsNowPlain(a)).toBe('First\nB\nSecond');
    expect(tree.links.map((l) => [l.from, l.to].sort())).toEqual([[a, c].sort()]);
    // A name of the time it was collected goes.
    const d = tree.addTextSnippet({ made: '2026-11-29T10:00:00Z' });
    tree.addText(d, 'Third');
    tree.join([a, d]);
    expect(tree.readsNowPlain(a)).toBe('First\nB\nSecond\nThird');
  });

  it('shows another image in an image snippet, held with the words read of the first', () => {
    const tree = fresh();
    const id = tree.addImageSnippet({ hash: HASH, extension: 'jpg', name: 'scan.jpg' });
    tree.holdFile({ hash: HASH, name: 'scan.jpg', extension: 'jpg', text: 'read' }, null);
    tree.setImage(id, { hash: OTHER, extension: 'png', name: 'scan.png' });
    expect(tree.snippet(id)?.image?.hash).toBe(OTHER);
    expect(tree.files.get(OTHER)).toMatchObject({ madeFrom: HASH, text: 'read' });
    expect(tree.summary().files).toEqual([HASH, OTHER].sort());
  });

  it('is a stack only while something is under it', () => {
    const tree = fresh();
    const a = tree.addTextSnippet({ name: 'A' });
    const stack = tree.stack([a])!;
    expect(tree.stacks.has(stack)).toBe(true);
    tree.takeOut([a], null);
    expect(tree.stacks.has(stack)).toBe(false);
    expect(tree.snippet(stack)?.kind).toBe('text');
  });
});
