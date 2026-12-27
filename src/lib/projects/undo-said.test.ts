import { afterEach, describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { toasts } from '$lib/ui/toast.svelte';
import { sayDone } from './undo-said';

afterEach(() => {
  for (const { id } of [...toasts.list]) toasts.dismiss(id);
});

describe('what was done, said with a button that undoes it', () => {
  function said() {
    const p = new Project(null);
    p.begin('Wrath');
    const [one, two] = ['One', 'Two'].map((title) => p.addChild(PROJECT, { title })!);
    p.checkpoint();
    p.setTitle(two, 'Changed before');
    p.checkpoint();
    p.remove([one]);
    sayDone(p, { kind: 'info', message: 'One is gone' });
    return { p, one, two, undo: toasts.list.at(-1)!.action!.run };
  }

  it('is undone by it, and the message goes', () => {
    const { p, one, two, undo } = said();
    expect(toasts.list).toHaveLength(1);
    undo();
    expect([!!p.node(one), p.node(two)!.title]).toEqual([true, 'Changed before']);
    expect(toasts.list).toEqual([]);
    // Pressed twice, it takes nothing more back.
    undo();
    expect(p.node(two)!.title).toBe('Changed before');
  });

  it('is not said any more once it is undone in another way, or once something else is done', () => {
    const first = said();
    first.p.undo();
    expect(toasts.list).toEqual([]);
    first.undo();
    expect(first.p.node(first.two)!.title).toBe('Changed before');

    const second = said();
    second.p.setTitle(second.two, 'Changed after');
    expect(toasts.list).toEqual([]);
    second.undo();
    expect(second.p.node(second.two)!.title).toBe('Changed after');
  });
});
