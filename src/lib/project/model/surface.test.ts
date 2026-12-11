import { describe, expect, it } from 'vitest';
import { Project } from './project.svelte';
import { PROJECT } from './types';

/** A surface as a document: two things under its top, the first holding one. */
function surface() {
  const p = new Project(null);
  p.begin('A surface');
  const one = p.addChild(PROJECT, { title: 'One' })!;
  const inside = p.addChild(one, { title: 'Inside' })!;
  const two = p.addChild(PROJECT, { title: 'Two' })!;
  p.undoManager.clear();
  return { p, one, inside, two };
}

describe('where things lie on a surface', () => {
  it('is one map kept with the top, of whole pixels, and a place is taken away by none', () => {
    const { p, one, two } = surface();
    p.placeOnSurface(PROJECT, { [one]: { x: 10.4, y: 20 } });
    expect(p.node(PROJECT)!.surface).toEqual({ [one]: { x: 10, y: 20 } });
    p.placeOnSurface(PROJECT, { [one]: null, [two]: { x: 5, y: 5 } });
    expect(p.node(PROJECT)!.surface).toEqual({ [two]: { x: 5, y: 5 } });
    p.placeOnSurface(PROJECT, { [two]: null });
    expect(p.yNodes.get(PROJECT)!.has('surface')).toBe(false);
  });

  it('holds only what stands under the top, and forgets what stands there no more', () => {
    const { p, one, two } = surface();
    p.placeOnSurface(PROJECT, { [one]: { x: 1, y: 2 }, nowhere: { x: 9, y: 9 } });
    expect(p.node(PROJECT)!.surface).toEqual({ [one]: { x: 1, y: 2 } });
    p.remove([one]);
    p.placeOnSurface(PROJECT, { [two]: { x: 3, y: 4 } });
    expect(p.node(PROJECT)!.surface).toEqual({ [two]: { x: 3, y: 4 } });
  });

  it('is undone as any change', () => {
    const { p, one } = surface();
    p.checkpoint();
    p.placeOnSurface(PROJECT, { [one]: { x: 10, y: 20 } });
    p.undo();
    expect(p.node(PROJECT)!.surface).toEqual({});
  });
});

describe('the size of a card collapsed', () => {
  it('is kept with its element, each measure by itself, and the usual is nothing kept', () => {
    const { p, one } = surface();
    p.setCardSize(one, 'width', 300.6);
    expect(p.node(one)!.card).toEqual({ width: 301, height: null });
    p.setCardSize(one, 'height', 200);
    expect(p.node(one)!.card).toEqual({ width: 301, height: 200 });
    p.setCardSize(one, 'width', null);
    p.setCardSize(one, 'height', null);
    expect(p.yNodes.get(one)!.has('card')).toBe(false);
  });
});
