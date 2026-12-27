import { describe, expect, it } from 'vitest';
import {
  canPaste,
  clipboard,
  cutElements,
  pasteElements,
  pastesUnderItself,
} from './clipboard.svelte';
import { closedHere, openHere } from '$lib/projects/elsewhere';
import { Project } from './model/project.svelte';
import { PROJECT } from './model/types';

describe('elements cut', () => {
  it('stay where they are until pasted, are then moved as one step, and are pasted once', () => {
    const p = new Project(null);
    p.begin('Iliad');
    const one = p.addChild(PROJECT, { title: 'One' })!;
    const two = p.addChild(PROJECT, { title: 'Two' })!;
    const a = p.addChild(one, { title: 'Achilles' })!;
    const a1 = p.addChild(a, { title: 'Peleus' })!;
    p.undoManager.clear();

    expect(cutElements(p, [a])).toBe(1);
    expect(clipboard.held).toMatchObject({ cut: true, ids: [a] });
    expect(p.tree().parent.get(a)).toBe(one);
    expect(canPaste(p)).toBe(true);

    p.checkpoint();
    const moved = pasteElements(p, { under: two });
    p.checkpoint();
    expect(moved).toEqual([a]);
    expect(p.tree().parent.get(a)).toBe(two);
    expect(p.tree().parent.get(a1)).toBe(a);
    expect(p.tree().children.get(two)).toEqual([a]);
    expect(clipboard.held).toBeNull();
    expect(p.copyOf(a)).toBeFalsy();

    // One undo takes it back where it was.
    p.undo();
    expect(p.tree().children.get(one)).toEqual([a]);
  });

  it('go to another project as they are when they are pasted, with what was written in them since', () => {
    const from = new Project(null);
    from.begin('Iliad');
    const chapter = from.addChild(PROJECT, { title: 'Achilles', body: 'Sing' })!;
    const to = new Project(null);
    to.begin('Odyssey');
    openHere('iliad', from);
    openHere('odyssey', to);
    cutElements(from, [chapter]);
    from.setTitle(chapter, 'Achilles, son of Peleus');
    from.addChild(chapter, { title: 'Thetis' });
    const [made] = pasteElements(to, { under: PROJECT });
    expect(to.node(made)?.title).toBe('Achilles, son of Peleus');
    expect((to.tree().children.get(made) ?? []).map((id) => to.node(id)?.title)).toEqual([
      'Thetis',
    ]);
    expect(from.node(chapter)).toBeUndefined();
    closedHere('iliad');
    closedHere('odyssey');
  });

  it('are pasted without those that were deleted since they were cut', () => {
    const p = new Project(null);
    p.begin('Iliad');
    const [one, a, b] = ['One', 'Achilles', 'Briseis'].map((title) =>
      p.addChild(PROJECT, { title })!,
    );
    cutElements(p, [a, b]);
    p.remove([a]);
    expect(pasteElements(p, { under: one })).toEqual([b]);
    expect(p.tree().children.get(PROJECT)).toEqual([one]);
    expect(p.tree().children.get(one)).toEqual([b]);
  });

  it('are pasted where they are asked to go, and not under themselves', () => {
    const p = new Project(null);
    p.begin('Iliad');
    const one = p.addChild(PROJECT, { title: 'One' })!;
    const a = p.addChild(one, { title: 'Achilles' })!;
    const a1 = p.addChild(a, { title: 'Peleus' })!;
    cutElements(p, [a]);
    expect(pastesUnderItself(p, a1)).toBe(true);
    expect(pastesUnderItself(p, a)).toBe(true);
    expect(pastesUnderItself(p, one)).toBe(false);
    expect(pasteElements(p, { under: a1 })).toEqual([]);
    expect(pasteElements(p, { under: a })).toEqual([]);
    // Refused, it is still cut, to be pasted somewhere else.
    expect(clipboard.held).toMatchObject({ cut: true, ids: [a] });
    expect(pasteElements(p, { under: PROJECT, pos: { x: 420, y: 180 } })).toEqual([a]);
    expect(p.tree().children.get(PROJECT)).toEqual([one, a]);
    expect(p.node(a)?.pos).toEqual({ x: 420, y: 180 });
    // The project itself is never cut.
    expect(cutElements(p, [PROJECT])).toBe(0);
    expect(clipboard.held).toBeNull();
  });

  it('stay cut where they are pasted under a clone, which can have nothing under it', () => {
    const p = new Project(null);
    p.begin('Iliad');
    const [a, one, clone] = ['Achilles', 'One', 'Clone'].map((title) =>
      p.addChild(PROJECT, { title })!,
    );
    p.setInclude(clone, one);
    cutElements(p, [a]);
    expect(pasteElements(p, { under: clone })).toEqual([]);
    expect(clipboard.held).toMatchObject({ cut: true, ids: [a] });
    expect(pasteElements(p, { under: one })).toEqual([a]);
  });
});
