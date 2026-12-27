import { describe, expect, it } from 'vitest';
import { PROJECT } from '$lib/project/model/types';
import { FIRST_BOX } from '../model/boxes';
import { treeKeptNowhere } from './snippets.svelte';

const HASH = 'a'.repeat(64);

describe('the tree in which things are taken in', () => {
  it('makes a snippet in the first box, named by its time, and an image snippet whose text is its picture', () => {
    const tree = treeKeptNowhere();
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
    const tree = treeKeptNowhere();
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
    const tree = treeKeptNowhere();
    const a = tree.addTextSnippet({ name: 'A', at: { x: 100, y: 200 } });
    const b = tree.addTextSnippet({ name: 'B' });
    const stack = tree.stack([a, b])!;
    expect(tree.stacks.get(stack)).toMatchObject({ at: { x: 100, y: 200 }, snippets: [a, b] });
    expect(tree.snippet(a)?.at).toBeNull();
  });
});
