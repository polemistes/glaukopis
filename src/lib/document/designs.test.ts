import { describe, expect, it } from 'vitest';
import { format as manuscript } from '$lib/api/contract.generated';
import type { Template } from '$lib/api/templates';
import type { HeldType } from '$lib/project/model/changing/held-types';
import { leanDocument } from '$lib/project/model/document';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { designAt } from './designs';

const type = (id: string, size: number): HeldType => ({
  type: { id, name: id } as Template,
  format: structuredClone(manuscript),
  design: { styles: { text: { size } } },
});

/** A project whose top holds a type, with a part in it and a chapter in that. */
function book() {
  const p = new Project(null);
  p.begin('The sea');
  p.setDocument(PROJECT, { template: 'book' });
  p.holdType(PROJECT, type('book', 10), true);
  const part = p.addChild(PROJECT, { title: 'Part One', body: '' })!;
  const tides = p.addChild(part, { title: 'The tides', body: 'Twice a day the sea rises.' })!;
  const other = p.addChild(PROJECT, { title: 'Part Two', body: 'The end' })!;
  return { p, part, tides, other };
}
const asked = (p: Project, at: string) => designAt(p, at, leanDocument(p, at));
const size = (n: number | { by: number }) => ({ 'styles/text/size': n });

describe('how the pages of a document are asked for', () => {
  it('is the design it holds, with nothing more where nobody has said anything', () => {
    const { p, tides } = book();
    expect(asked(p, PROJECT)).toEqual({ design: { styles: { text: { size: 10 } } } });
    expect(asked(p, tides)).toEqual(asked(p, PROJECT));
  });

  it('is what is said for all of it, from the element that holds the design in to the document', () => {
    const { p, part, tides } = book();
    p.sayDesign(PROJECT, size(11));
    p.sayDesign(part, size({ by: 1 }));
    p.sayDesign(tides, size({ by: -0.5 }));
    expect(asked(p, tides).changes).toEqual([size(11), size({ by: 1 }), size({ by: -0.5 })]);
    // Of the whole, what is said in an element holds in that alone.
    expect(asked(p, PROJECT)).toMatchObject({
      changes: [size(11)],
      within: { [part]: size({ by: 1 }), [tides]: size({ by: -0.5 }) },
    });
    expect(asked(p, part).within).toEqual({ [tides]: size({ by: -0.5 }) });
  });

  it('has nothing of what an element says of a design of its own, and is then made by that', () => {
    const { p, tides } = book();
    p.setDocument(tides, { template: 'article' });
    p.holdType(tides, type('article', 8), true);
    p.sayDesign(tides, size(9));
    expect(asked(p, PROJECT).within).toBeUndefined();
    expect(asked(p, tides)).toEqual({
      design: { styles: { text: { size: 8 } } },
      changes: [size(9)],
    });
  });

  it('has what is adjusted at one place in any element of it, also one that stands for another', () => {
    const { p, part, tides, other } = book();
    const from = { steps: [{ block: 0 }], at: 0 };
    const id = p.adjust(tides, { on: 'paragraph', from, said: { size: 12 } });
    const there = { id, element: tides, on: 'paragraph', from, said: { size: 12 } };
    expect(asked(p, PROJECT).adjusted).toEqual([there]);
    expect(asked(p, part).adjusted).toEqual([there]);
    expect(asked(p, other).adjusted).toBeUndefined();
    const clone = p.addChild(other, { title: '', body: '' })!;
    p.transact(() => p.yNodes.get(clone)!.set('include', tides));
    expect(asked(p, other).adjusted).toEqual([there]);
  });

  it('is read at once where few of very many elements say anything', () => {
    const { p, tides } = book();
    p.transact(() => {
      for (let i = 0; i < 2000; i++) p.addChild(PROJECT, { title: `Part ${i}`, body: '' });
    });
    p.sayDesign(tides, size(9));
    const document = leanDocument(p, PROJECT);
    const began = performance.now();
    for (let i = 0; i < 20; i++) designAt(p, PROJECT, document);
    // A twentieth of it, in a machine that has other things to do besides.
    expect((performance.now() - began) / 20).toBeLessThan(20);
    expect(p.elementsOfPages()).toEqual([tides]);
    p.undo();
    expect(p.elementsOfPages()).toEqual([]);
  });
});
