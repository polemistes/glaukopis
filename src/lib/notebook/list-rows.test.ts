import { describe, expect, it } from 'vitest';
import { listRows } from './list-rows';
import { treeKeptNowhere } from './tree/snippets.svelte';

describe('the rows of the list of snippets', () => {
  it('stand the loose snippets and the stacks of the box together, newest first, an open stack followed by what it holds', () => {
    const nb = treeKeptNowhere();
    const box = nb.addBox('Other');
    const a = nb.addSnippet({ name: 'A', made: '2026-01-01T00:00:00Z' });
    const b = nb.addSnippet({ name: 'B', made: '2026-01-02T00:00:00Z' });
    const c = nb.addSnippet({ name: 'C', made: '2026-01-03T00:00:00Z' });
    const loose = nb.addSnippet({ name: 'Loose', made: '2026-01-04T00:00:00Z' });
    nb.addSnippet({ name: 'Elsewhere', box, made: '2026-01-05T00:00:00Z' });
    const inner = nb.stack([c])!;
    const outer = nb.stack([a, b, inner])!;
    const shown = nb.find('', { box: 'first' });
    const closed = listRows(nb, shown, { flat: false, box: 'first', open: new Set() });
    expect(closed.map((r) => r.id)).toEqual([outer, loose]);
    const open = listRows(nb, shown, { flat: false, box: 'first', open: new Set([outer, inner]) });
    expect(open.map((r) => [r.id, r.depth])).toEqual([
      [outer, 0],
      [a, 1],
      [b, 1],
      [inner, 1],
      [c, 2],
      [loose, 0],
    ]);
    // Flat: every snippet shown, with the stack it lies in.
    const flat = listRows(nb, shown, { flat: true, box: 'first', open: new Set() });
    expect(flat.every((r) => r.kind === 'snippet')).toBe(true);
    const inStack = (id: string) => {
      const row = flat.find((r) => r.id === id);
      return row?.kind === 'snippet' ? row.inStack : undefined;
    };
    expect(inStack(c)?.id).toBe(inner);
    expect(inStack(loose)).toBeNull();
  });

  it('sorted by name stand the snippets and stacks at the top by name, the numbers in names as numbers, what a stack holds in its order', () => {
    const nb = treeKeptNowhere();
    const ten = nb.addTextSnippet({ name: 'Owl 10', made: '2026-01-01T00:00:00Z' });
    const nine = nb.addTextSnippet({ name: 'Owl 9', made: '2026-01-02T00:00:00Z' });
    const z = nb.addTextSnippet({ name: 'Zeus', made: '2026-01-03T00:00:00Z' });
    const a = nb.addTextSnippet({ name: 'Athena', made: '2026-01-04T00:00:00Z' });
    const stack = nb.stack([z, a])!;
    nb.renameStack(stack, 'Gods');
    const shown = nb.find('');
    const rows = listRows(nb, shown, {
      flat: false,
      box: null,
      open: new Set([stack]),
      sort: { by: 'name', descending: false },
    });
    expect(rows.map((r) => r.id)).toEqual([stack, z, a, nine, ten]);
    const byName = { by: 'name', descending: false } as const;
    const flat = listRows(nb, shown, { flat: true, box: null, open: new Set(), sort: byName });
    expect(flat.map((r) => r.id)).toEqual([a, nine, ten, z]);
    const back = { by: 'name', descending: true } as const;
    const zToA = listRows(nb, shown, { flat: true, box: null, open: new Set(), sort: back });
    expect(zToA.map((r) => r.id)).toEqual([z, ten, nine, a]);
  });

  it('sorted the oldest first stand the snippets and stacks at the top in the order they were collected', () => {
    const nb = treeKeptNowhere();
    const first = nb.addTextSnippet({ name: 'B', made: '2026-01-01T00:00:00Z' });
    const second = nb.addTextSnippet({ name: 'A', made: '2026-01-02T00:00:00Z' });
    const third = nb.addTextSnippet({ name: 'C', made: '2026-01-03T00:00:00Z' });
    const shown = nb.find('');
    const oldest = { by: 'made', descending: false } as const;
    const rows = listRows(nb, shown, { flat: false, box: null, open: new Set(), sort: oldest });
    expect(rows.map((r) => r.id)).toEqual([first, second, third]);
    const flat = listRows(nb, shown, { flat: true, box: null, open: new Set(), sort: oldest });
    expect(flat.map((r) => r.id)).toEqual([first, second, third]);
    const newest = listRows(nb, shown, { flat: true, box: null, open: new Set() });
    expect(newest.map((r) => r.id)).toEqual([third, second, first]);
  });
});
