import { describe, expect, it } from 'vitest';
import { treeKeptNowhere } from '$lib/notebook/tree/snippets.svelte';
import { FIRST_BOX } from '$lib/notebook/model/boxes';
import { stackName } from '$lib/notebook/page.svelte';
import { NEWEST_FIRST, sortOrder } from '$lib/notebook/list-rows';
import {
  folderKey,
  looseIn,
  snippetKey,
  snippetsRows,
  snippetsThing,
  stackKey,
} from './snippets-rows';

const collator = new Intl.Collator('en', { numeric: true });
const compare = (a: string, b: string) => collator.compare(a, b);
const order = { name: stackName, compare, snippets: sortOrder(NEWEST_FIRST) };

describe('the rows of Snippets in the list at the left', () => {
  it('are the folders in their order, each with how many snippets it holds, those in its stacks too', () => {
    const nb = treeKeptNowhere();
    const homer = nb.addBox('Homer');
    const plato = nb.addBox('Plato');
    nb.addSnippet();
    const a = nb.addSnippet({ box: homer });
    nb.addSnippet({ box: homer });
    nb.stack([a]);
    const rows = snippetsRows(nb, new Set(), order);
    expect(
      rows.map((r) => (r.kind === 'folder' ? [r.folder.id, r.count, r.holds, r.open] : r.key)),
    ).toEqual([
      [FIRST_BOX, 1, true, false],
      [homer, 2, true, false],
      [plato, 0, false, false],
    ]);
  });

  it('show under each folder unfolded its loose stacks by name, numbers as numbers, and then its loose snippets in the order of the list', () => {
    const nb = treeKeptNowhere();
    const homer = nb.addBox('Homer');
    const ten = nb.stack([nb.addSnippet({ box: homer })])!;
    nb.renameStack(ten, 'Book 10');
    const two = nb.stack([nb.addSnippet({ box: homer })])!;
    nb.renameStack(two, 'Book 2');
    const inner = nb.stack([nb.addSnippet({ box: homer })])!;
    nb.putInStack([inner], two);
    const old = nb.addSnippet({ box: homer, made: '2020-01-01T00:00:00.000Z', name: 'B old' });
    const young = nb.addSnippet({ box: homer, made: '2025-01-01T00:00:00.000Z', name: 'A young' });
    const rows = snippetsRows(nb, new Set([homer]), order);
    expect(rows.map((r) => r.key)).toEqual([
      folderKey(FIRST_BOX),
      folderKey(homer),
      stackKey(two),
      stackKey(ten),
      snippetKey(young),
      snippetKey(old),
    ]);
    // What lies loose in the folder is the same, in the same order, whether its rows are shown or not.
    expect(looseIn(nb, homer, order)).toEqual([two, ten, young, old]);
    expect(looseIn(nb, FIRST_BOX, order)).toEqual([]);
    expect(rows.find((r) => r.key === folderKey(homer))).toMatchObject({ open: true });
    expect(rows.find((r) => r.key === stackKey(two))).toMatchObject({
      depth: 2,
      parent: folderKey(homer),
      holds: true,
      open: false,
    });
    const byName = snippetsRows(nb, new Set([homer]), {
      ...order,
      snippets: sortOrder({ by: 'name', descending: false }),
    });
    expect(byName.slice(-2).map((r) => r.key)).toEqual([snippetKey(young), snippetKey(old)]);
  });

  it('show under a stack unfolded what it holds, its snippets and then its stacks, a step deeper at every depth', () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet();
    const b = nb.addSnippet();
    const c = nb.addSnippet();
    const inner = nb.stack([c])!;
    const outer = nb.stack([a, b])!;
    nb.putInStack([inner], outer);
    const folded = snippetsRows(nb, new Set([FIRST_BOX, inner]), order);
    expect(folded.map((r) => r.key)).toEqual([folderKey(FIRST_BOX), stackKey(outer)]);
    const rows = snippetsRows(nb, new Set([FIRST_BOX, outer, inner]), order);
    expect(rows.map((r) => [r.key, r.kind === 'folder' ? 1 : r.depth])).toEqual([
      [folderKey(FIRST_BOX), 1],
      [stackKey(outer), 2],
      [snippetKey(a), 3],
      [snippetKey(b), 3],
      [stackKey(inner), 3],
      [snippetKey(c), 4],
    ]);
    expect(rows.find((r) => r.key === snippetKey(c))).toMatchObject({ parent: stackKey(inner) });
  });

  it('say of each snippet and stack whether it lies on the surface itself', () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet();
    const b = nb.addSnippet();
    const stack = nb.stack([b])!;
    nb.place([
      { id: a, at: { x: 0, y: 0 } },
      { id: b, at: { x: 300, y: 0 } },
    ]);
    const rows = snippetsRows(nb, new Set([FIRST_BOX, stack]), order);
    const lies = Object.fromEntries(
      rows.flatMap((r) => (r.kind === 'folder' ? [] : [[r.key, r.lies]])),
    );
    expect(lies).toEqual({
      [stackKey(stack)]: false,
      [snippetKey(b)]: true,
      [snippetKey(a)]: true,
    });
  });

  it('are named by keys the list tells from its own', () => {
    expect(snippetsThing('s:snippets')).toEqual({ kind: 'snippets' });
    expect(snippetsThing('sf:b1')).toEqual({ kind: 'folder', id: 'b1' });
    expect(snippetsThing('ss:s1')).toEqual({ kind: 'stack', id: 's1' });
    expect(snippetsThing('sn:n1')).toEqual({ kind: 'snippet', id: 'n1' });
    expect(snippetsThing('f:b1')).toBeNull();
    expect(snippetsThing('p:sf')).toBeNull();
  });
});
