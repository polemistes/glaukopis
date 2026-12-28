import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { FIRST_BOX } from '../model/boxes';
import { Notebook } from '../model/notebook.svelte';
import { intoElements } from '../model/to-elements';
import { SnippetTree } from './snippets.svelte';

const HASH = 'a'.repeat(64);

/** A tree with nothing in it but its top. */
function fresh(): SnippetTree {
  const p = new Project(null);
  p.begin('Snippets');
  return new SnippetTree(p);
}

/** A notebook of two boxes, the second receiving: texts, an image, a stack of two, a stack in it, a link, a file read. */
function sample() {
  const nb = new Notebook();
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
  nb.transact(() => nb.yStacks.get(inner)!.set('in', stack));
  const box = nb.addBox('Second');
  nb.transact(() => nb.yBoxes.get(box)!.set('receives', true));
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
    expect(tree.links.length).toBe(1);
    expect(tree.files.get(HASH)?.text).toBe('Harbour master');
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
    expect([...tree.files.keys()]).toEqual([HASH]);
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

  it('makes a stack where the first lay', () => {
    const tree = fresh();
    const a = tree.addTextSnippet({ name: 'A', at: { x: 100, y: 200 } });
    const b = tree.addTextSnippet({ name: 'B' });
    const stack = tree.stack([a, b])!;
    expect(tree.stacks.get(stack)).toMatchObject({ at: { x: 100, y: 200 }, snippets: [a, b] });
    expect(tree.snippet(a)?.at).toBeNull();
  });
});
