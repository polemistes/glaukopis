import { describe, expect, it, vi } from 'vitest';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { treeKeptNowhere } from './tree/snippets.svelte';
import {
  canJoin,
  canStack,
  deletedMessage,
  oneStack,
  selectedMenu,
  surfaceReadOrder,
  type Actions,
} from './selected-menu';

// As on Linux, where any files are copied, and not one picture alone.
vi.mock('$lib/util/paste', async (original) => ({
  ...(await original<typeof import('$lib/util/paste')>()),
  pastesThroughGtk: true,
}));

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
    takeOut: (ids) => done.push(`take out ${ids.join(' ')}`),
    rename: (id) => done.push(`rename ${id}`),
    moveTo: (ids, box) => done.push(`move ${ids.join(' ')} to ${box}`),
    remove: (ids) => done.push(`delete ${ids.join(' ')}`),
    makeReference: (id) => done.push(`reference ${id}`),
  };
  return { done, act };
}

describe('the menu of what is selected', () => {
  it('offers Stack for two or more, or one stack; Join for snippets and no stack; Take apart and Rename on one stack', () => {
    const nb = treeKeptNowhere();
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
    // An image is joined as any element with nothing under it is.
    expect(canJoin(nb, [text, image])).toBe(true);
    expect(oneStack(nb, [stack])).toBe(stack);
    expect(oneStack(nb, [stack, a])).toBeNull();
  });

  it('offers Make a reference for one snippet with a source that is no reference yet', () => {
    const nb = treeKeptNowhere();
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
    const nb = treeKeptNowhere();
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

  it('offers Take out of the stack for what of the selected is in a stack, and for nothing else', () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet({ name: 'A' });
    const b = nb.addSnippet({ name: 'B' });
    nb.stack([b]);
    const { done, act } = acting();
    expect(offered(selectedMenu(nb, [a], act))).not.toContain('Take out of the stack');
    const item = selectedMenu(nb, [a, b], act).find(
      (i) => 'label' in i && i.label === 'Take out of the stack',
    ) as { action: () => void };
    item.action();
    expect(done).toEqual([`take out ${b}`]);
  });

  it('offers Remove from surface on the surface, for what of the selected lies there, and nowhere else', () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet({ name: 'A', at: { x: 0, y: 0 } });
    const b = nb.addSnippet({ name: 'B' });
    const { act, done } = acting();
    const onSurface = { ...act, unplace: (ids: string[]) => done.push(`unplace ${ids.join(' ')}`) };
    const items = selectedMenu(nb, [a, b], onSurface);
    const item = items.find((i) => 'label' in i && i.label === 'Remove from surface');
    expect(item && 'action' in item).toBe(true);
    if (item && 'action' in item) item.action();
    expect(done).toEqual([`unplace ${a}`]);
    expect(offered(selectedMenu(nb, [b], onSurface))).not.toContain('Remove from surface');
    expect(offered(selectedMenu(nb, [a], act))).not.toContain('Remove from surface');
  });

  it('takes the images of what is selected out of Glaukopis, at every depth of a stack', () => {
    const nb = treeKeptNowhere();
    const one = nb.addImageSnippet({ hash: 'a'.repeat(64), extension: 'png', name: 'owl.png' });
    const two = nb.addImageSnippet({ hash: 'b'.repeat(64), extension: 'jpg', name: 'owl.jpg' });
    const text = nb.addTextSnippet({ name: 'Words' });
    const stack = nb.stack([nb.stack([two])!, text])!;
    const { act } = acting();
    const single = offered(selectedMenu(nb, [one], act));
    expect(single).toContain('Open in another program');
    expect(single).toContain('Show in the file manager');
    expect(single.indexOf('Open in another program')).toBeLessThan(single.indexOf('Move to'));
    // Copied, on Linux, as files: the one image, or the two of a stack and a snippet.
    expect(single).toContain('Copy the image');
    const both = offered(selectedMenu(nb, [one, stack], act));
    expect(both).toContain('Copy the 2 images');
    expect(both).not.toContain('Open in another program');
    expect(offered(selectedMenu(nb, [text], act))).not.toContain('Show in the file manager');
  });

  it('offers Edit for one image snippet, and for no other selection', () => {
    const nb = treeKeptNowhere();
    const image = nb.addImageSnippet({ hash: 'a'.repeat(64), extension: 'png', name: 'owl.png' });
    const other = nb.addImageSnippet({ hash: 'b'.repeat(64), extension: 'jpg', name: 'owl.jpg' });
    const drawing = nb.addImageSnippet({ hash: 'c'.repeat(64), extension: 'svg', name: 'owl.svg' });
    const text = nb.addTextSnippet({ name: 'Words' });
    const stack = nb.stack([
      nb.addImageSnippet({ hash: 'd'.repeat(64), extension: 'png', name: 'd.png' }),
    ])!;
    const { act } = acting();
    const items = (ids: string[]) => offered(selectedMenu(nb, ids, act));
    expect(items([image])).toContain('Edit');
    expect(items([image]).indexOf('Edit')).toBeLessThan(items([image]).indexOf('Read the text'));
    expect(items([image, other])).not.toContain('Edit');
    expect(items([drawing])).not.toContain('Edit');
    expect(items([text])).not.toContain('Edit');
    expect(items([stack])).not.toContain('Edit');
  });

  it('offers Split the pages… for one stack that holds images, and for nothing else: no picture, no pictures selected', () => {
    const nb = treeKeptNowhere();
    const image = nb.addImageSnippet({ hash: 'a'.repeat(64), extension: 'png', name: 'owl.png' });
    const other = nb.addImageSnippet({ hash: 'b'.repeat(64), extension: 'jpg', name: 'owl.jpg' });
    const drawing = nb.addImageSnippet({ hash: 'c'.repeat(64), extension: 'svg', name: 'owl.svg' });
    const text = nb.addTextSnippet({ name: 'Words' });
    const stack = nb.stack([
      nb.addImageSnippet({ hash: 'd'.repeat(64), extension: 'png', name: 'd.png' }),
      text,
    ])!;
    const words = nb.stack([nb.addTextSnippet({ name: 'More words' })])!;
    const { act } = acting();
    const items = (ids: string[]) => offered(selectedMenu(nb, ids, act));
    expect(items([stack])).toContain('Split the pages…');
    expect(items([image])).not.toContain('Split the pages…');
    expect(items([image, other])).not.toContain('Split the pages…');
    expect(items([image, text])).not.toContain('Split the pages…');
    expect(items([stack, words])).not.toContain('Split the pages…');
    expect(items([drawing])).not.toContain('Split the pages…');
    expect(items([text])).not.toContain('Split the pages…');
    expect(items([words])).not.toContain('Split the pages…');
    // It stands among what is made of the images, before they are taken out of Glaukopis.
    const menu = items([stack]);
    expect(menu.indexOf('Split the pages…')).toBeLessThan(menu.indexOf('Move to'));
    expect(menu.indexOf('Split the pages…')).toBeGreaterThan(menu.indexOf('Make a PDF'));
  });

  it('offers Make a PDF for a stack where any snippet in it makes a page: an image, or a text with words', () => {
    const nb = treeKeptNowhere();
    const written = nb.addTextSnippet({ name: 'Written' });
    nb.addText(written, 'Words to set');
    const empty = nb.addTextSnippet({ name: 'Empty' });
    const images = nb.stack([
      nb.addImageSnippet({ hash: 'a'.repeat(64), extension: 'png', name: 'a.png' }),
    ])!;
    const texts = nb.stack([written, empty])!;
    const nothing = nb.stack([nb.addTextSnippet({ name: 'Blank' })])!;
    const { act } = acting();
    const items = (ids: string[]) => offered(selectedMenu(nb, ids, act));
    expect(items([images])).toContain('Make a PDF');
    expect(items([texts])).toContain('Make a PDF');
    // Of texts alone there is nothing to read.
    expect(items([texts])).not.toContain('Read the text');
    expect(items([nothing])).not.toContain('Make a PDF');
  });

  it('says what was deleted: snippets, stacks, or both', () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet({ name: 'A' });
    const stack = nb.stack([nb.addSnippet({ name: 'B' })])!;
    expect(deletedMessage(nb, [a])).toBe('Snippet deleted');
    expect(deletedMessage(nb, [stack])).toBe('Stack deleted');
    expect(deletedMessage(nb, [a, stack])).toBe('2 snippets and stacks deleted');
  });

  it('reads a surface for a stack made there: from the top down, a stack with what it holds, then the edge', () => {
    const nb = treeKeptNowhere();
    const top = nb.addSnippet({ name: 'Top', at: { x: 0, y: 0 } });
    const low = nb.addSnippet({ name: 'Low', at: { x: 0, y: 500 } });
    const inner = nb.addSnippet({ name: 'Inner', at: { x: 400, y: 0 } });
    const stack = nb.stack([inner])!;
    const edge = nb.addSnippet({ name: 'Edge' });
    expect(surfaceReadOrder(nb)).toEqual([top, stack, inner, low, edge]);
  });
});
