import { describe, expect, it } from 'vitest';
import { writeBody } from './blocks';
import { Project } from './project.svelte';
import { paragraph } from './text';
import { PROJECT } from './types';
import { APART, CARD_HEIGHT, CARD_WIDTH, PILE } from '$lib/surface/layout';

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

  it('within a stack, a drop changes the order', () => {
    const { p, one, s1, s3 } = book();
    p.moveOnSurface(PROJECT, [s3], { kind: 'stack', parent: one, index: 0 });
    expect(under(p, one)).toEqual([s3, s1, expect.any(String)]);
  });

  it('into another stack, the element goes under that one at the place; undone, it is back', () => {
    const { p, one, two, s2 } = book();
    p.addChild(two, { title: 'T1' });
    p.moveOnSurface(PROJECT, [s2], { kind: 'stack', parent: two, index: 1 });
    expect(under(p, two)[1]).toBe(s2);
    expect(under(p, one)).not.toContain(s2);
    p.undoManager.undo();
    expect(under(p, one)).toContain(s2);
    expect(under(p, two)).not.toContain(s2);
  });

  it('a card placed in a stack is taken off the surface it lay on', () => {
    const { p, one, two } = book();
    p.placeOnSurface(PROJECT, { [two]: { x: 5, y: 5 } });
    p.moveOnSurface(PROJECT, [two], { kind: 'stack', parent: one, index: 0 });
    expect(p.node(PROJECT)!.surface[two]).toBeUndefined();
  });

  it('out of a stack onto the ground, it lies there and stays in its stack', () => {
    const { p, one, s1 } = book();
    p.moveOnSurface(PROJECT, [s1], { kind: 'ground', points: { [s1]: { x: 300, y: 40 } } });
    expect(p.tree().parent.get(s1)).toBe(one);
    expect(under(p, one)[0]).toBe(s1);
    expect(p.node(PROJECT)!.surface[s1]).toEqual({ x: 300, y: 40 });
    // One step of undo.
    p.undoManager.undo();
    expect(p.node(PROJECT)!.surface[s1]).toBeUndefined();
  });

  it('dropped back into its own stack, it lies on the surface no more and goes to the line', () => {
    const { p, one, s1, s2, s3 } = book();
    p.placeOnSurface(PROJECT, { [s1]: { x: 300, y: 40 } });
    p.moveOnSurface(PROJECT, [s1], { kind: 'stack', parent: one, index: 3 });
    expect(under(p, one)).toEqual([s2, s3, s1]);
    expect(p.node(PROJECT)!.surface[s1]).toBeUndefined();
  });

  it('several let go together lie as they stood to each other; where a card lies changes no order', () => {
    const { p, one, two } = book();
    p.moveOnSurface(PROJECT, [two, one], {
      kind: 'ground',
      points: { [one]: { x: -400, y: 0 }, [two]: { x: -100, y: 30 } },
    });
    expect(p.node(PROJECT)!.surface).toEqual({
      [one]: { x: -400, y: 0 },
      [two]: { x: -100, y: 30 },
    });
    expect(under(p, PROJECT)).toEqual([one, two]);
  });

  it('on the ground of the element in view, what comes from elsewhere goes under it', () => {
    const { p, one, two, s1 } = book();
    p.moveOnSurface(two, [s1], { kind: 'ground', points: { [s1]: { x: 4, y: 5 } } });
    expect(p.tree().parent.get(s1)).toBe(two);
    expect(p.node(two)!.surface[s1]).toEqual({ x: 4, y: 5 });
    expect(under(p, one)).not.toContain(s1);
  });

  it('on the ground of Snippets, no drop changes the folder or the stack of anything, and no folder moves', () => {
    const p = new Project(null);
    p.begin('Snippets');
    const f = p.addChild(PROJECT, { title: 'F' })!;
    const g = p.addChild(PROJECT, { title: 'G' })!;
    const a = p.addChild(f, { title: 'A' })!;
    const s = p.addChild(g, { title: 'S' })!;
    const b = p.addChild(s, { title: 'B' })!;
    p.undoManager.clear();
    p.moveOnSurface(
      PROJECT,
      [a, b, f],
      {
        kind: 'ground',
        points: { [a]: { x: 40, y: 70 }, [b]: { x: 0, y: 0 }, [f]: { x: 1, y: 1 } },
      },
      true,
    );
    expect(under(p, f)).toEqual([a]);
    expect(under(p, s)).toEqual([b]);
    expect(p.node(PROJECT)!.surface).toEqual({ [a]: { x: 40, y: 70 }, [b]: { x: 0, y: 0 } });
    // Into a stack of another folder: in the stack, and so in that folder.
    p.moveOnSurface(PROJECT, [a], { kind: 'stack', parent: s, index: 0 }, true);
    expect(under(p, s)).toEqual([a, b]);
    expect(p.node(PROJECT)!.surface[a]).toBeUndefined();
  });

  it('onto the pile, its place is taken away and where it is kept is unchanged', () => {
    const { p, one, two, s1 } = book();
    p.placeOnSurface(PROJECT, { [two]: { x: 0, y: 0 }, [s1]: { x: 9, y: 9 } });
    p.moveOnSurface(PROJECT, [two, s1], { kind: 'pile' });
    expect(p.node(PROJECT)!.surface).toEqual({});
    expect(p.tree().parent.get(s1)).toBe(one);
  });

  it('takes one out of its stack, loose after the stack, where it lies kept', () => {
    const { p, one, two, s2 } = book();
    const p1 = p.addChild(s2, { title: 'P1' })!;
    p.placeOnSurface(PROJECT, { [p1]: { x: 3, y: 4 } });
    p.undoManager.clear();
    expect(p.takeOutOfStack(PROJECT, [p1, two])).toEqual([p1]);
    expect(under(p, PROJECT)).toEqual([one, p1, two]);
    expect(p.node(PROJECT)!.surface[p1]).toEqual({ x: 3, y: 4 });
    p.undoManager.undo();
    expect(under(p, s2)).toEqual([p1]);
  });

  it('keeps the place of the pile, which is no element', () => {
    const { p, one } = book();
    p.placeOnSurface(PROJECT, { [PILE]: { x: -50, y: 9 }, [one]: { x: 1, y: 1 } });
    expect(p.node(PROJECT)!.surface[PILE]).toEqual({ x: -50, y: 9 });
    p.placeOnSurface(PROJECT, { [one]: null });
    expect(p.node(PROJECT)!.surface).toEqual({ [PILE]: { x: -50, y: 9 } });
  });

  it('nothing goes under itself or under what is under it', () => {
    const { p, one, s2 } = book();
    expect(p.moveOnSurface(PROJECT, [one], { kind: 'stack', parent: s2, index: 0 })).toEqual([]);
    expect(p.tree().parent.get(one)).toBe(PROJECT);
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

  it('a card dropped on a card: the two under a new element where the card is kept and lay, the card first', () => {
    const p = new Project(null);
    p.begin('Snippets');
    const f = p.addChild(PROJECT, { title: 'F' })!;
    const g = p.addChild(PROJECT, { title: 'G' })!;
    const s = p.addChild(f, { title: 'S' })!;
    const a = p.addChild(s, { title: 'A' })!;
    const b = p.addChild(g, { title: 'B' })!;
    p.placeOnSurface(PROJECT, { [a]: { x: 30, y: 80 }, [b]: { x: 5, y: 5 } });
    p.undoManager.clear();
    const made = p.gatherOnSurface(PROJECT, [a, b], true)!;
    // A stack in the stack the card lies out of, in its folder.
    expect(p.tree().parent.get(made)).toBe(s);
    expect(under(p, made)).toEqual([a, b]);
    expect(p.node(PROJECT)!.surface).toEqual({ [made]: { x: 30, y: 80 } });
    p.undoManager.undo();
    expect(under(p, g)).toEqual([b]);
    expect(p.node(PROJECT)!.surface).toEqual({ [a]: { x: 30, y: 80 }, [b]: { x: 5, y: 5 } });
  });

  it('takes apart an element without text of its own, what it held loose in lines from where it lay, and not one with', () => {
    const { p, one, s1, s2, s3 } = book();
    p.placeOnSurface(PROJECT, { [one]: { x: 7, y: 8 }, [s2]: { x: 900, y: 900 } });
    expect(p.takeApartOnSurface(PROJECT, one)).toEqual([s1, s2, s3]);
    expect(under(p, PROJECT).slice(0, 3)).toEqual([s1, s2, s3]);
    expect(p.node(one)).toBeUndefined();
    // What already lay stays where it lies.
    expect(p.node(PROJECT)!.surface).toEqual({
      [s1]: { x: 7, y: 8 },
      [s2]: { x: 900, y: 900 },
      [s3]: { x: 7 + CARD_WIDTH + APART, y: 8 },
    });
    // One step of undo.
    p.undoManager.undo();
    expect(under(p, one)).toEqual([s1, s2, s3]);
    const { p: q, one: o } = book();
    q.transact(() =>
      writeBody(q.fragment(o, 'body')!, [paragraph([{ kind: 'text', text: 'Words.', marks: {} }])]),
    );
    expect(q.takeApartOnSurface(PROJECT, o)).toEqual([]);
    expect(q.node(o)).toBeDefined();
  });

  it('spreads out what waits in lines under what is placed, in one step of undo', () => {
    const { p, one, two } = book();
    p.placeOnSurface(PROJECT, { [two]: { x: 100, y: 0 } });
    p.undoManager.clear();
    expect(p.spreadOutOnSurface(PROJECT)).toEqual([one]);
    expect(p.node(PROJECT)!.surface[one]).toEqual({ x: 100, y: CARD_HEIGHT + APART });
    p.undoManager.undo();
    expect(p.node(PROJECT)!.surface[one]).toBeUndefined();
  });

  it('spreads out what it is given that has no place, there being no pile: a stack whole, or what a stack holds out of it', () => {
    const { p, one, two, s1, s2, s3 } = book();
    p.placeOnSurface(PROJECT, { [two]: { x: 100, y: 0 }, [s2]: { x: 900, y: 0 } });
    p.undoManager.clear();
    // What it holds, of a stack: what lies already keeps its place.
    expect(p.spreadOutOnSurface(PROJECT, [s1, s2, s3])).toEqual([s1, s3]);
    expect(p.node(PROJECT)!.surface[s1]).toEqual({ x: 100, y: CARD_HEIGHT + APART });
    expect(p.node(PROJECT)!.surface[s2]).toEqual({ x: 900, y: 0 });
    expect(p.tree().parent.get(s1)).toBe(one);
    p.undoManager.undo();
    expect(p.node(PROJECT)!.surface[s1]).toBeUndefined();
    expect(p.spreadOutOnSurface(PROJECT, [one])).toEqual([one]);
  });

  it('a copy keeps where what is under it lies, by the ids of the copies', () => {
    const { p, one, s1 } = book();
    p.placeOnSurface(one, { [s1]: { x: 1, y: 2 } });
    const [copy] = p.copy([one], PROJECT);
    const [first] = under(p, copy);
    expect(p.node(copy)!.surface).toEqual({ [first]: { x: 1, y: 2 } });
  });

  it('keeps a place at any depth under the element, and forgets one that no longer stands under it', () => {
    const { p, one, two, s1 } = book();
    p.placeOnSurface(one, { [s1]: { x: 1, y: 2 } });
    p.placeOnSurface(PROJECT, { [s1]: { x: 5, y: 6 } });
    expect(p.node(PROJECT)!.surface).toEqual({ [s1]: { x: 5, y: 6 } });
    p.move([s1], two);
    p.placeOnSurface(one, { [PILE]: { x: 0, y: 0 } });
    expect(p.node(one)!.surface).toEqual({ [PILE]: { x: 0, y: 0 } });
  });
});
