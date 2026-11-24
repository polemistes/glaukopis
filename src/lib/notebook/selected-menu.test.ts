import { describe, expect, it } from 'vitest';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { Notebook } from './model/notebook.svelte';
import {
  canJoin,
  canStack,
  deletedMessage,
  oneStack,
  selectedMenu,
  surfaceReadOrder,
  type Actions,
} from './selected-menu';

/** The words of the entries offered, in their order. */
function offered(items: MenuItem[]): string[] {
  return items.flatMap((i) => ('label' in i && i.label ? [i.label] : []));
}

function acting() {
  const done: string[] = [];
  const act: Actions = {
    open: (id) => done.push(`open ${id}`),
    openStack: (id) => done.push(`open stack ${id}`),
    stack: (ids) => done.push(`stack ${ids.join(' ')}`),
    takeApart: (id) => done.push(`take apart ${id}`),
    join: (ids) => done.push(`join ${ids.join(' ')}`),
    rename: (id) => done.push(`rename ${id}`),
    moveTo: (ids, box) => done.push(`move ${ids.join(' ')} to ${box}`),
    remove: (ids) => done.push(`delete ${ids.join(' ')}`),
    makeReference: (id) => done.push(`reference ${id}`),
  };
  return { done, act };
}

describe('the menu of what is selected', () => {
  it('offers Stack for two or more, or one stack; Join for snippets alone; Take apart and Rename on one stack', () => {
    const nb = new Notebook();
    const a = nb.addSnippet({ name: 'A' });
    const b = nb.addSnippet({ name: 'B' });
    const c = nb.addSnippet({ name: 'C' });
    const stack = nb.stack([c])!;
    const { act, done } = acting();
    expect(offered(selectedMenu(nb, [a], act))).toEqual(['Open', 'Move to', 'Delete']);
    expect(offered(selectedMenu(nb, [a, b], act))).toEqual(['Stack', 'Join', 'Move to', 'Delete']);
    expect(offered(selectedMenu(nb, [a, stack], act))).toEqual(['Stack', 'Move to', 'Delete']);
    const ofStack = selectedMenu(nb, [stack], act);
    expect(offered(ofStack)).toEqual([
      'Open',
      'Stack',
      'Take apart',
      'Rename',
      'Move to',
      'Delete',
    ]);
    for (const item of ofStack) if ('action' in item && item.action) item.action();
    expect(done.slice(0, 4)).toEqual([
      `open stack ${stack}`,
      `stack ${stack}`,
      `take apart ${stack}`,
      `rename ${stack}`,
    ]);
    expect(canStack(nb, [a])).toBe(false);
    expect(canJoin(nb, [a, stack])).toBe(false);
    const text = nb.addTextSnippet({ name: 'Text' });
    const other = nb.addTextSnippet({ name: 'Other' });
    const image = nb.addImageSnippet({ hash: 'a'.repeat(64), extension: 'png', name: 'owl.png' });
    expect(canJoin(nb, [text, other])).toBe(true);
    expect(canJoin(nb, [text, image])).toBe(false);
    expect(oneStack(nb, [stack])).toBe(stack);
    expect(oneStack(nb, [stack, a])).toBeNull();
  });

  it('offers Make a reference for one snippet with a source that is no reference yet', () => {
    const nb = new Notebook();
    const web = nb.addSource({ sort: 'web', url: 'https://a.example', title: 'A', read: '' });
    const sourced = nb.addTextSnippet({ name: 'A', sources: [web] });
    const written = nb.addTextSnippet({ name: 'B' });
    const { act, done } = acting();
    const menu = selectedMenu(nb, [sourced], act);
    expect(offered(menu)).toEqual(['Open', 'Make a reference', 'Move to', 'Delete']);
    const item = menu.find((i) => 'label' in i && i.label === 'Make a reference');
    if (item && 'action' in item && item.action) item.action();
    expect(done).toEqual([`reference ${sourced}`]);
    expect(offered(selectedMenu(nb, [written], act))).toEqual(['Open', 'Move to', 'Delete']);
    expect(offered(selectedMenu(nb, [sourced, written], act))).not.toContain('Make a reference');
  });

  it('offers a box to move to where something would move: to it, or out of the stack it lies in', () => {
    const nb = new Notebook();
    nb.addBox('Other');
    const a = nb.addSnippet({ name: 'A' });
    const b = nb.addSnippet({ name: 'B' });
    nb.stack([b]);
    const { act } = acting();
    const boxes = (ids: string[]) => {
      const menu = selectedMenu(nb, ids, act).find((i) => 'kind' in i && i.kind === 'submenu');
      return (menu as { items: { label: string; disabled?: boolean }[] }).items.map(
        (i) => `${i.label}${i.disabled ? ' (here)' : ''}`,
      );
    };
    expect(boxes([a])).toEqual(['Unsorted (here)', 'Other']);
    expect(boxes([b])).toEqual(['Unsorted', 'Other']);
  });

  it('says what was deleted: snippets, stacks, or both', () => {
    const nb = new Notebook();
    const a = nb.addSnippet({ name: 'A' });
    const stack = nb.stack([nb.addSnippet({ name: 'B' })])!;
    expect(deletedMessage(nb, [a])).toBe('Snippet deleted');
    expect(deletedMessage(nb, [stack])).toBe('Stack deleted');
    expect(deletedMessage(nb, [a, stack])).toBe('2 snippets and stacks deleted');
  });

  it('reads a surface for a stack made there: from the top down, a stack with what it holds, then the edge', () => {
    const nb = new Notebook();
    const top = nb.addSnippet({ name: 'Top', at: { x: 0, y: 0 } });
    const low = nb.addSnippet({ name: 'Low', at: { x: 0, y: 500 } });
    const inner = nb.addSnippet({ name: 'Inner', at: { x: 400, y: 0 } });
    const stack = nb.stack([inner])!;
    const edge = nb.addSnippet({ name: 'Edge' });
    expect(surfaceReadOrder(nb, 'first')).toEqual([top, stack, inner, low, edge]);
  });
});
