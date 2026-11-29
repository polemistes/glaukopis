import { describe, expect, it } from 'vitest';
import { writeBody } from './blocks';
import { Project } from './project.svelte';
import { paragraph } from './text';
import { PROJECT } from './types';

/** A book of two chapters, the first of three sections. */
function book() {
  const p = new Project(null);
  p.begin('A book');
  const one = p.addChild(PROJECT, { title: 'One' })!;
  const two = p.addChild(PROJECT, { title: 'Two' })!;
  const s1 = p.addChild(one, { title: 'S1' })!;
  const s2 = p.addChild(one, { title: 'S2' })!;
  const s3 = p.addChild(one, { title: 'S3' })!;
  p.undoManager.clear();
  return { p, one, two, s1, s2, s3 };
}

const under = (p: Project, id: string) => p.tree().children.get(id) ?? [];

describe('the surface of an element', () => {
  it('keeps where what stands on it lies, apart from the diagram', () => {
    const { p, one, two } = book();
    p.placeOnSurface(PROJECT, { [one]: { x: 10.4, y: 20 } });
    expect(p.node(PROJECT)!.surface).toEqual({ [one]: { x: 10, y: 20 } });
    expect(p.node(one)!.pos).toBeNull();
    p.placeOnSurface(PROJECT, { [one]: null, [two]: { x: 5, y: 5 } });
    expect(p.node(PROJECT)!.surface).toEqual({ [two]: { x: 5, y: 5 } });
  });

  it('within a column, moving changes the order', () => {
    const { p, one, s1, s3 } = book();
    p.moveOnSurface(PROJECT, [s3], { kind: 'column', parent: one, index: 0 });
    expect(under(p, one)).toEqual([s3, s1, expect.any(String)]);
  });

  it('to another column, the element goes under that one; undone, it is back', () => {
    const { p, one, two, s2 } = book();
    p.moveOnSurface(PROJECT, [s2], { kind: 'column', parent: two, index: 0 });
    expect(under(p, two)).toEqual([s2]);
    expect(under(p, one)).not.toContain(s2);
    p.undoManager.undo();
    expect(under(p, one)).toContain(s2);
    expect(under(p, two)).toEqual([]);
  });

  it('out onto the surface, it goes directly under the element in view, where it was let go', () => {
    const { p, one, s1 } = book();
    p.moveOnSurface(PROJECT, [s1], { kind: 'ground', point: { x: 300, y: 40 } });
    expect(p.tree().parent.get(s1)).toBe(PROJECT);
    expect(p.node(PROJECT)!.surface[s1]).toEqual({ x: 300, y: 40 });
    expect(under(p, one)).not.toContain(s1);
    // One step of undo takes both back.
    p.undoManager.undo();
    expect(p.tree().parent.get(s1)).toBe(one);
    expect(p.node(PROJECT)!.surface[s1]).toBeUndefined();
  });

  it('where a card lies on the surface changes no order', () => {
    const { p, one, two } = book();
    p.moveOnSurface(PROJECT, [two], { kind: 'ground', point: { x: -400, y: 0 } });
    expect(under(p, PROJECT)).toEqual([one, two]);
  });

  it('in the row of what has not been placed, the order', () => {
    const { p, one, two } = book();
    const three = p.addChild(PROJECT, { title: 'Three' })!;
    p.placeOnSurface(PROJECT, { [two]: { x: 0, y: 0 } });
    // The row is One, Three; Three put before One.
    p.moveOnSurface(PROJECT, [three], { kind: 'row', index: 0 });
    expect(under(p, PROJECT)).toEqual([three, one, two]);
    // A placed card put back into the row stands there again.
    p.moveOnSurface(PROJECT, [two], { kind: 'row', index: 2 });
    expect(p.node(PROJECT)!.surface[two]).toBeUndefined();
  });

  it('gathers what is chosen under a new element, where the first stood, in the order given', () => {
    const { p, one, two } = book();
    p.placeOnSurface(PROJECT, { [one]: { x: 50, y: 60 } });
    const made = p.gatherOnSurface(PROJECT, [one, two])!;
    expect(under(p, PROJECT)).toEqual([made]);
    expect(under(p, made)).toEqual([one, two]);
    expect(p.node(PROJECT)!.surface).toEqual({ [made]: { x: 50, y: 60 } });
    p.undoManager.undo();
    expect(under(p, PROJECT)).toEqual([one, two]);
    // Read the other way round on the surface, they are gathered the other way round.
    const again = p.gatherOnSurface(PROJECT, [two, one])!;
    expect(under(p, again)).toEqual([two, one]);
  });

  it('takes apart an element without text of its own, and not one with', () => {
    const { p, one, s1, s2, s3 } = book();
    p.placeOnSurface(PROJECT, { [one]: { x: 7, y: 8 } });
    expect(p.takeApartOnSurface(PROJECT, one)).toEqual([s1, s2, s3]);
    expect(under(p, PROJECT).slice(0, 3)).toEqual([s1, s2, s3]);
    expect(p.node(one)).toBeUndefined();
    expect(p.node(PROJECT)!.surface).toEqual({ [s1]: { x: 7, y: 8 } });
    const { p: q, one: o } = book();
    q.transact(() =>
      writeBody(q.fragment(o, 'body')!, [paragraph([{ kind: 'text', text: 'Words.', marks: {} }])]),
    );
    expect(q.takeApartOnSurface(PROJECT, o)).toEqual([]);
    expect(q.node(o)).toBeDefined();
  });

  it('a copy keeps where what is under it lies, by the ids of the copies', () => {
    const { p, one, s1 } = book();
    p.placeOnSurface(one, { [s1]: { x: 1, y: 2 } });
    const [copy] = p.copy([one], PROJECT);
    const [first] = under(p, copy);
    expect(p.node(copy)!.surface).toEqual({ [first]: { x: 1, y: 2 } });
  });
});
