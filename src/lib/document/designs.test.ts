import { describe, expect, it } from 'vitest';
import type { Template } from '$lib/api/templates';
import type { HeldType } from '$lib/project/model/changing/held-types';
import { leanDocument } from '$lib/project/model/document';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { newForBox } from './boxes';
import { designAt, designSaidIn, designWithin, sayDesignIn } from './designs';

const type = (id: string, size: number): HeldType => ({
  type: { id, name: id } as Template,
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

  it('is what is said of all its pages, and what holds within its elements apart from that', () => {
    const { p, part, tides } = book();
    sayDesignIn(p, PROJECT, size(11));
    sayDesignIn(p, PROJECT, size({ by: 1 }), part);
    sayDesignIn(p, PROJECT, size({ by: -0.5 }), tides);
    const whole = {
      design: { styles: { text: { size: 10 } } },
      changes: [size(11)],
      within: { [part]: size({ by: 1 }), [tides]: size({ by: -0.5 }) },
    };
    expect(asked(p, PROJECT)).toEqual(whole);
    expect(designSaidIn(p, PROJECT)).toEqual(size(11));
    expect(designSaidIn(p, PROJECT, part)).toEqual(size({ by: 1 }));
    // As it holds within one: of all, and of each that it stands in.
    expect(designWithin(p, PROJECT, tides).changes).toEqual([
      size(11),
      size({ by: 1 }),
      size({ by: -0.5 }),
    ]);
  });

  it('has what holds within an element that a boxed text stands in said within that text, which stands by itself on the pages', () => {
    const { p, part, tides } = book();
    const head = newForBox(p, PROJECT, { name: 'Head' });
    const boxes = p.node(PROJECT)!.newTextsIn!;
    const shown = (id: string) => ({ 'pages/text/boxes/head/carries': { element: id } });
    sayDesignIn(p, PROJECT, shown(head));
    sayDesignIn(p, PROJECT, { ...size(9), 'pages/text/inner': 20 }, boxes);
    expect(asked(p, PROJECT).within).toEqual({ [head]: size(9) });
    sayDesignIn(p, PROJECT, size({ by: 1 }), head);
    expect(asked(p, PROJECT).within).toEqual({ [head]: size(10) });
    // One that is taken from among the text has that by where it stands there.
    sayDesignIn(p, PROJECT, shown(tides));
    sayDesignIn(p, PROJECT, size({ by: 2 }), part);
    sayDesignIn(p, PROJECT, size({ by: 1 }), tides);
    expect(asked(p, PROJECT).within).toEqual({
      [part]: size({ by: 2 }),
      [tides]: size({ by: 1 }),
    });
    // Where what it stands in is only in boxes it has it by itself, as what is there has.
    p.setOnlyInBoxes(part, true);
    expect(asked(p, PROJECT).within).toEqual({ [tides]: size({ by: 3 }) });
  });

  it('has nothing of what a typeset element in it says of its own pages, but for a box that shows it', () => {
    const { p, part, tides } = book();
    p.setDocument(part, { template: 'article' });
    p.holdType(part, type('article', 8), true);
    sayDesignIn(p, part, size(9));
    sayDesignIn(p, part, size({ by: 2 }), tides);
    sayDesignIn(p, PROJECT, size(7), part);
    const own = { design: { styles: { text: { size: 8 } } }, changes: [size(9)] };
    // By itself it is as it says of its own pages, and what holds within it in the book is not of those.
    expect(asked(p, part)).toEqual({ ...own, within: { [tides]: size({ by: 2 }) } });
    // In the book it is as the book is, with what is said within it there.
    expect(asked(p, PROJECT)).toEqual({
      design: { styles: { text: { size: 10 } } },
      within: { [part]: size(7), [tides]: size({ by: 2 }) },
      types: { [part]: own },
    });
    // Its kinds go with its design where they are others than the document's.
    p.sayDesign(PROJECT, { 'kinds/aside/name': 'Aside' });
    expect(asked(p, PROJECT).types).toEqual({ [part]: { ...own, kinds: [] } });
    p.sayDesign(part, { 'kinds/aside/name': 'Aside', 'kinds/aside/printed': false });
    const aside = { id: 'aside', name: 'Aside', family: 'paragraph', basedOn: '', printed: false };
    expect(asked(p, PROJECT).types?.[part].kinds).toEqual([aside]);
  });

  it('has within an element that is typeset itself the kinds that the document has not, and how they look, as its own design says it', () => {
    const { p, part, tides } = book();
    const held = (id: string, design: Record<string, unknown>) => ({
      ...type(id, 8),
      design,
    });
    p.holdType(
      PROJECT,
      held('book', {
        colours: { ink: '#000' },
        kinds: { quote: { name: 'Quotation' } },
        // What it says of a kind that it has not is not said of that of the chapter.
        styles: { text: { size: 10 }, 'verse-sign': { sign: '*' } },
      }),
      true,
    );
    p.setDocument(part, { template: 'poems' });
    p.holdType(
      part,
      held('poems', {
        colours: { ink: '#111', sea: '#00f' },
        kinds: { quote: { name: 'Quote' }, verse: { name: 'Verse', printed: true } },
        styles: {
          text: { size: 8 },
          quote: { size: 7 },
          verse: { colour: '@sea', behind: '@ink' },
          'verse-2': { indentStart: 20 },
        },
      }),
      true,
    );
    p.sayDesign(part, { 'styles/verse/size': 9 });
    sayDesignIn(p, PROJECT, { 'styles/verse/size': 12 }, part);
    const verse = { id: 'verse', name: 'Verse', family: 'paragraph', basedOn: '', printed: true };
    const said = {
      'styles/verse-sign': {},
      'styles/verse': { colour: '@sea', behind: '@ink' },
      'styles/verse/size': 9,
      'styles/verse-2': { indentStart: 20 },
      'colours/sea': '#00f',
    };
    // What the writer said within it is apart from that, and is laid over it.
    const { within, kindsWithin } = asked(p, PROJECT);
    expect(within).toEqual({ [part]: { 'styles/verse/size': 12 } });
    expect(kindsWithin).toEqual({ [part]: { kinds: [verse], said } });
    expect(asked(p, part).kindsWithin).toBeUndefined();
    // What stands in it has that too, and says of itself only what it has besides.
    const poem = p.addChild(tides, { title: 'A poem', body: '' })!;
    p.setDocument(poem, { template: 'poems' });
    p.holdType(poem, held('poems', { kinds: { verse: { name: 'Line' } } }), true);
    const line = { id: 'verse', name: 'Line', family: 'paragraph', basedOn: '' };
    expect(asked(p, PROJECT).kindsWithin?.[poem]).toEqual({
      kinds: [line],
      said: { 'styles/verse-sign': {}, 'styles/verse': {}, 'styles/verse-2': {} },
    });
    // One that only a box shows stands there without what it is in.
    p.sayDesign(PROJECT, { 'pages/text/boxes/small/carries': { element: tides } });
    p.setOnlyInBoxes(part, true);
    expect(asked(p, PROJECT).kindsWithin?.[tides]).toEqual({ kinds: [verse], said });
    // The document has a kind that it says itself.
    p.sayDesign(PROJECT, { 'kinds/verse/name': 'Verse' });
    expect(asked(p, PROJECT).kindsWithin).toBeUndefined();
  });

  it('has what is adjusted at one place in any element of it', () => {
    const { p, part, tides, other } = book();
    const from = { steps: [{ block: 0 }], at: 0 };
    const id = p.adjust(tides, { on: 'paragraph', from, said: { size: 12 } });
    const there = { id, element: tides, on: 'paragraph', from, said: { size: 12 } };
    expect(asked(p, PROJECT).adjusted).toEqual([there]);
    expect(asked(p, part).adjusted).toEqual([there]);
    expect(asked(p, other).adjusted).toBeUndefined();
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
