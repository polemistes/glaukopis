import { describe, expect, it } from 'vitest';
import { listRows } from './list-rows';
import { Notebook } from './model/notebook.svelte';

describe('the rows of the list of snippets', () => {
  it('stand the loose snippets and the stacks of the box together, newest first, an open stack followed by what it holds', () => {
    const nb = new Notebook();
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
});
