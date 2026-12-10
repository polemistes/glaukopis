import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import {
  gather,
  inStep,
  layOnGround,
  putInto,
  removeFromSurface,
  rename,
  setExpanded,
  setSize,
  shiftInside,
} from './arranging';

/** A surface as a document, with things on it by name; what was done to make it is no step of undo. */
function surface(fill: (p: Project) => Record<string, string>) {
  const p = new Project(null);
  p.begin('A surface');
  const ids = fill(p);
  p.undoManager.clear();
  const under = (id: string) => (p.tree().children.get(id) ?? []).map((x) => p.node(x)!.title);
  const places = () => p.node(PROJECT)!.surface;
  return { p, ids, under, places };
}

const three = (p: Project) => {
  const a = p.addChild(PROJECT, { title: 'A' })!;
  const b = p.addChild(PROJECT, { title: 'B' })!;
  const b1 = p.addChild(b, { title: 'B1' })!;
  const b2 = p.addChild(b, { title: 'B2' })!;
  const c = p.addChild(PROJECT, { title: 'C' })!;
  p.placeOnSurface(PROJECT, { [a]: { x: 0, y: 0 }, [b]: { x: 300, y: 0 }, [c]: { x: 600, y: 0 } });
  return { a, b, b1, b2, c };
};

describe('what is changed on a surface of cards', () => {
  it('lays a thing dragged out of another on the ground: it stands under the top from then, last, at its point', () => {
    const s = surface(three);
    expect(layOnGround(s.p, [s.ids.b1], { [s.ids.b1]: { x: 40.4, y: 500 } })).toEqual([s.ids.b1]);
    expect(s.under(PROJECT)).toEqual(['A', 'B', 'C', 'B1']);
    expect(s.under(s.ids.b)).toEqual(['B2']);
    expect(s.places()[s.ids.b1]).toEqual({ x: 40, y: 500 });
    // One step of undo: it is back in what held it, and has no place.
    s.p.undo();
    expect(s.under(s.ids.b)).toEqual(['B1', 'B2']);
    expect(s.places()[s.ids.b1]).toBeUndefined();
  });

  it('moves a card on the ground to where it is let go, over the others', () => {
    const s = surface(three);
    layOnGround(s.p, [s.ids.a], { [s.ids.a]: { x: 10, y: 900 } });
    expect(s.under(PROJECT)).toEqual(['B', 'C', 'A']);
    expect(s.places()[s.ids.a]).toEqual({ x: 10, y: 900 });
    expect(s.places()[s.ids.b]).toEqual({ x: 300, y: 0 });
  });

  it('puts a thing into another at a place among what it holds, and it lies on the ground no more', () => {
    const s = surface(three);
    expect(putInto(s.p, [s.ids.a, s.ids.c], s.ids.b, 1)).toEqual([s.ids.a, s.ids.c]);
    expect(s.under(s.ids.b)).toEqual(['B1', 'A', 'C', 'B2']);
    expect(s.under(PROJECT)).toEqual(['B']);
    expect(Object.keys(s.places())).toEqual([s.ids.b]);
    s.p.undo();
    expect(s.under(PROJECT)).toEqual(['A', 'B', 'C']);
    expect(s.places()[s.ids.a]).toEqual({ x: 0, y: 0 });
  });

  it('puts a thing last where no place is given, and nothing into itself or into what it holds', () => {
    const s = surface(three);
    putInto(s.p, [s.ids.a], s.ids.b, null);
    expect(s.under(s.ids.b)).toEqual(['B1', 'B2', 'A']);
    expect(putInto(s.p, [s.ids.b], s.ids.b1, null)).toEqual([]);
    expect(putInto(s.p, [s.ids.b], s.ids.b, null)).toEqual([]);
    expect(putInto(s.p, [s.ids.c], PROJECT, null)).toEqual([]);
    expect(s.under(PROJECT)).toEqual(['B', 'C']);
  });

  it('orders a card inside another among those beside it', () => {
    const s = surface(three);
    putInto(s.p, [s.ids.b2], s.ids.b, 0);
    expect(s.under(s.ids.b)).toEqual(['B2', 'B1']);
    expect(shiftInside(s.p, s.ids.b2, 1)).toBe(true);
    expect(s.under(s.ids.b)).toEqual(['B1', 'B2']);
    expect(shiftInside(s.p, s.ids.b2, 1)).toBe(false);
    // A card on the ground has no order to be moved in.
    expect(shiftInside(s.p, s.ids.a, 1)).toBe(false);
  });

  it('gathers things under a new element where the first of them stood and lay, in the order given', () => {
    const s = surface(three);
    const made = gather(s.p, [s.ids.c, s.ids.a])!;
    expect(s.under(PROJECT)).toEqual(['B', '']);
    expect(s.under(made)).toEqual(['C', 'A']);
    expect(s.places()).toEqual({ [s.ids.b]: { x: 300, y: 0 }, [made]: { x: 600, y: 0 } });
    s.p.undo();
    expect(s.under(PROJECT)).toEqual(['A', 'B', 'C']);
    expect(s.p.node(made)).toBeUndefined();
    expect(s.places()[s.ids.c]).toEqual({ x: 600, y: 0 });
  });

  it('gathers cards inside another inside it, where the first stood', () => {
    const s = surface(three);
    const made = gather(s.p, [s.ids.b2])!;
    expect(s.under(s.ids.b)).toEqual(['B1', '']);
    expect(s.under(made)).toEqual(['B2']);
    expect(s.places()[made]).toBeUndefined();
  });

  it('takes a thing off the surface with what stands under it, and its place', () => {
    const s = surface(three);
    expect(removeFromSurface(s.p, [s.ids.b, s.ids.b1])).toBe(1);
    expect(s.under(PROJECT)).toEqual(['A', 'C']);
    expect(s.p.node(s.ids.b2)).toBeUndefined();
    expect(s.places()[s.ids.b]).toBeUndefined();
    s.p.undo();
    expect(s.under(s.ids.b)).toEqual(['B1', 'B2']);
    expect(s.places()[s.ids.b]).toEqual({ x: 300, y: 0 });
  });

  it('keeps with a thing whether its card is expanded, and a size for each of collapsed and expanded', () => {
    const s = surface(three);
    const { b } = s.ids;
    expect(s.p.node(b)!.expanded).toEqual({ on: false, width: null, height: null });
    setExpanded(s.p, [b], true);
    expect(s.p.node(b)!.expanded.on).toBe(true);
    setSize(s.p, b, true, { width: 500.4, height: null });
    setSize(s.p, b, false, { width: 200, height: 120 });
    expect(s.p.node(b)!.expanded).toEqual({ on: true, width: 500, height: null });
    expect(s.p.node(b)!.card).toEqual({ width: 200, height: 120 });
    // As the document holds it: nothing that is none.
    expect(s.p.yNodes.get(b)!.get('expanded')).toEqual({ on: true, width: 500 });
    // Collapsed, it keeps the size it had expanded.
    setExpanded(s.p, [b], false);
    expect(s.p.node(b)!.expanded).toEqual({ on: false, width: 500, height: null });
    setSize(s.p, b, true, { width: null, height: null });
    expect(s.p.yNodes.get(b)!.has('expanded')).toBe(false);
    // Each was a step of undo.
    s.p.undo();
    expect(s.p.node(b)!.expanded.width).toBe(500);
  });

  it('lays a card on the ground that is expanded over the others, and leaves one inside where it stands', () => {
    const s = surface(three);
    setExpanded(s.p, [s.ids.a], true);
    expect(s.under(PROJECT)).toEqual(['B', 'C', 'A']);
    setExpanded(s.p, [s.ids.b1], true);
    expect(s.under(s.ids.b)).toEqual(['B1', 'B2']);
    // One step: collapsed again by undo, it lies where it lay among the others.
    s.p.undo();
    s.p.undo();
    expect(s.under(PROJECT)).toEqual(['A', 'B', 'C']);
    expect(s.p.node(s.ids.a)!.expanded.on).toBe(false);
  });

  it('names a thing', () => {
    const s = surface(three);
    rename(s.p, s.ids.a, '  The  owls ');
    expect(s.p.node(s.ids.a)!.title).toBe('The owls');
  });

  it('makes one step of undo of what is done within a step', () => {
    const s = surface(three);
    inStep(s.p, () => {
      const made = s.p.addChild(PROJECT, { title: 'New' })!;
      layOnGround(s.p, [made], { [made]: { x: 5, y: 5 } });
      putInto(s.p, [s.ids.a], made, null);
    });
    expect(s.under(PROJECT)).toEqual(['B', 'C', 'New']);
    s.p.undo();
    expect(s.under(PROJECT)).toEqual(['A', 'B', 'C']);
    expect(s.p.canUndo).toBe(false);
  });
});
