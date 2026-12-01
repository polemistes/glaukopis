import { describe, expect, it } from 'vitest';
import { treeKeptNowhere } from '$lib/notebook/tree/snippets.svelte';
import { FIRST_BOX } from '$lib/notebook/model/boxes';
import { stackName } from '$lib/notebook/page.svelte';
import { folderKey, snippetsRows, snippetsThing, stackKey, topStack } from './snippets-rows';

const collator = new Intl.Collator('en', { numeric: true });
const compare = (a: string, b: string) => collator.compare(a, b);

describe('the rows of Snippets in the list at the left', () => {
  it('are the folders in their order, each with how many snippets it holds, those in its stacks too', () => {
    const nb = treeKeptNowhere();
    const homer = nb.addBox('Homer');
    const plato = nb.addBox('Plato');
    nb.addSnippet();
    const a = nb.addSnippet({ box: homer });
    nb.addSnippet({ box: homer });
    nb.stack([a]);
    const rows = snippetsRows(nb, new Set([homer]), stackName, compare);
    expect(
      rows.map((r) => (r.kind === 'folder' ? [r.folder.id, r.count, r.holds] : r.key)),
    ).toEqual([
      [FIRST_BOX, 1, false],
      [homer, 2, true],
      [plato, 0, false],
    ]);
  });

  it('show under each folder not folded its loose stacks by name, numbers as numbers, not those in a stack', () => {
    const nb = treeKeptNowhere();
    const homer = nb.addBox('Homer');
    const ten = nb.stack([nb.addSnippet({ box: homer })])!;
    nb.renameStack(ten, 'Book 10');
    const two = nb.stack([nb.addSnippet({ box: homer })])!;
    nb.renameStack(two, 'Book 2');
    const inner = nb.stack([nb.addSnippet({ box: homer })])!;
    nb.putInStack([inner], two);
    const rows = snippetsRows(nb, new Set(), stackName, compare);
    expect(rows.map((r) => r.key)).toEqual([
      folderKey(FIRST_BOX),
      folderKey(homer),
      stackKey(two),
      stackKey(ten),
    ]);
    expect(rows.find((r) => r.key === folderKey(homer))).toMatchObject({ open: true });
    expect(topStack(nb.stacks, inner)).toBe(two);
    expect(topStack(nb.stacks, null)).toBeNull();
  });

  it('are named by keys the list tells from its own', () => {
    expect(snippetsThing('s:snippets')).toEqual({ kind: 'snippets' });
    expect(snippetsThing('sf:b1')).toEqual({ kind: 'folder', id: 'b1' });
    expect(snippetsThing('ss:s1')).toEqual({ kind: 'stack', id: 's1' });
    expect(snippetsThing('f:b1')).toBeNull();
    expect(snippetsThing('p:sf')).toBeNull();
  });
});
