import { describe, expect, it } from 'vitest';
import type { MapThing, PageMap } from '$lib/api/pages';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';
import {
  drawBox,
  drawnBy,
  drawnIn,
  holdElsewhere,
  keptBy,
  letBoxGo,
  letDrawnGo,
  namedBy,
  pathFor,
  placeSaid,
  sayOfDrawn,
} from './drawn-boxes';

/** A document of three elements, the second with one under it. */
function document() {
  const project = new Project(null);
  project.begin('The North');
  const add = (over: string, title: string) =>
    project.addChild(over, { title, body: `What ${title} says, in a few words.` })!;
  const [a, b, c] = ['The aurora', 'The bear', 'The log'].map((title) => add(PROJECT, title));
  const under = add(b, 'Its tracks');
  return { project, a, b, c, under };
}

const text = (element: string, block: number | 'name', y: number, from = 0): MapThing => ({
  kind: 'text',
  place: { element, steps: [block === 'name' ? 'name' : { block }] },
  style: 'text',
  x: 50,
  y,
  width: 300,
  height: 12,
  lines: [{ x: 50, y, base: y + 9, width: 300, height: 12, words: [[50, 40, from, from + 5]] }],
});

/** A page at the right with a text in one box, from the first letter of what stands first. */
const page = (things: MapThing[], more: Partial<PageMap> = {}): PageMap => ({
  number: 1,
  stamp: 1,
  left: false,
  design: 'text',
  margins: { inner: 50, outer: 40, top: 60, foot: 70 },
  ...(things[0]?.place.element
    ? { from: { element: things[0].place.element, steps: things[0].place.steps, at: 0 } }
    : {}),
  boxes: [{ name: 'text', carries: 'text', x: 50, y: 60, width: 300, height: 500, things }],
  ...more,
});

describe('where a box is said to stand', () => {
  const rect = { x: 80, y: 100, width: 120, height: 90 };

  it('is from the margins, the inner being that at the spine', () => {
    const right = page([]);
    expect(placeSaid(right, { width: 400 }, rect)).toEqual({
      inner: 30,
      top: 40,
      width: 120,
      height: 90,
    });
    // At the left the spine is at the right of the page.
    expect(placeSaid({ ...right, left: true }, { width: 400 }, rect).inner).toBe(150);
    // In a margin it is below nought.
    expect(placeSaid(right, { width: 400 }, { ...rect, x: 10, y: 20 })).toMatchObject({
      inner: -40,
      top: -40,
    });
  });

  it('is from the edges of a page that has no margins to tell', () => {
    const { margins: _, ...empty } = page([]);
    expect(placeSaid(empty, { width: 400 }, rect)).toEqual({
      from: 'page',
      inner: 80,
      top: 100,
      width: 120,
      height: 90,
    });
  });
});

describe('what a box that is drawn is kept by', () => {
  it('is the letter in the middle of the text of its page, where it names nothing', () => {
    const { project, a } = document();
    const map = page([text(a, 2, 60, 14), text(a, 3, 80, 5), text(a, 4, 100)]);
    expect(keptBy(project, PROJECT, map, 'nothing')).toEqual({
      element: a,
      from: { steps: [{ block: 3 }], at: 5 },
    });
    expect(keptBy(project, PROJECT, map, undefined).element).toBe(a);
  });

  it('is what it names, where that begins on the page', () => {
    const { project, a, b } = document();
    const map = page([text(a, 4, 60), text(b, 'name', 80), text(b, 0, 100)]);
    expect(keptBy(project, PROJECT, map, { element: b })).toEqual({ element: b });
    // One that has no name begins with its first paragraph.
    expect(keptBy(project, PROJECT, page([text(b, 0, 60)]), { element: b })).toEqual({
      element: b,
    });
  });

  it('is a letter of the page where what it names stands elsewhere, or only goes on here', () => {
    const { project, a, b, c } = document();
    const elsewhere = page([text(a, 4, 60), text(a, 5, 80)]);
    expect(keptBy(project, PROJECT, elsewhere, { element: c })).toMatchObject({
      element: a,
      from: { steps: [{ block: 5 }] },
    });
    const goesOn = page([text(b, 3, 60), text(c, 'name', 80)]);
    expect(keptBy(project, PROJECT, goesOn, { element: b })).toEqual({
      element: c,
      from: { steps: ['name'], at: 0 },
    });
  });

  it('is never a letter of what it names, nor of what stands under that', () => {
    const { project, b, c, under } = document();
    const map = page([text(b, 3, 60), text(under, 'name', 80), text(c, 0, 100, 7)]);
    expect(keptBy(project, PROJECT, map, { element: b })).toEqual({
      element: c,
      from: { steps: [{ block: 0 }], at: 7 },
    });
    // With nothing else on the page it goes with what it names.
    const alone = page([text(b, 3, 60), text(under, 0, 80)]);
    expect(keptBy(project, PROJECT, alone, { element: b })).toEqual({ element: b });
  });

  it('is where a picture stands that it names, and the document on a page with nothing on it', () => {
    const { project, a, c } = document();
    const map = page([text(a, 4, 60)]);
    const home = { element: c, steps: [{ block: 2 }] };
    expect(keptBy(project, PROJECT, map, { figure: 'f1' }, home)).toEqual({ element: c });
    expect(keptBy(project, PROJECT, map, { figure: 'f1' })).toMatchObject({ element: a });
    expect(keptBy(project, PROJECT, page([]), 'nothing')).toEqual({ element: PROJECT });
  });
});

describe('a box that is drawn', () => {
  const said = { carries: 'nothing' as const, inner: 30, top: 40, width: 120, height: 90 };

  it('is one adjustment that says all of it, found by its name', () => {
    const { project, a } = document();
    const name = drawBox(project, PROJECT, page([text(a, 0, 60)]), said)!;
    const box = drawnBy(project, name)!;
    expect(box).toMatchObject({ on: 'box', box: name, drawn: true, element: a, said });
    expect(box.from).toEqual({ steps: [{ block: 0 }], at: 0 });
    expect(drawnIn(project)).toHaveLength(1);
    expect(namedBy(box.said.carries)).toBeNull();
  });

  it('on a page laid by hand is a box of its own design, and no adjustment', () => {
    const { project, a } = document();
    const map = page([text(a, 0, 60)], { design: 'page-x', own: true });
    const name = drawBox(project, PROJECT, map, said)!;
    expect(drawnIn(project)).toHaveLength(0);
    expect(project.designSaid(PROJECT)).toEqual({ [`pages/page-x/boxes/${name}`]: said });
  });

  it('is kept by another when it is given something else to name', () => {
    const { project, a, b } = document();
    const map = page([text(a, 0, 60), text(b, 'name', 80)]);
    const name = drawBox(project, PROJECT, map, said)!;
    sayOfDrawn(project, PROJECT, drawnBy(project, name)!, { carries: { element: b } }, map);
    const box = drawnBy(project, name)!;
    expect([box.element, box.from, namedBy(box.said.carries)]).toEqual([b, undefined, b]);
    expect(box.said).toMatchObject({ inner: 30, width: 120 });
    expect(project.adjustedIn(a)).toHaveLength(0);
    // What is said besides stays where it is kept, and what is said no more is gone.
    sayOfDrawn(project, PROJECT, box, { width: 200, height: undefined });
    expect(drawnBy(project, name)!.said).toEqual({
      carries: { element: b },
      inner: 30,
      top: 40,
      width: 200,
    });
    letDrawnGo(project, drawnBy(project, name)!);
    expect(drawnIn(project)).toHaveLength(0);
  });

  it('is said in the design when it is to hold elsewhere, each thing by its path', () => {
    const { project, a } = document();
    const map = page([text(a, 0, 60)]);
    const name = drawBox(project, PROJECT, map, { ...said, style: { size: 8, 'a/b': 1 } })!;
    const path = `pages/opening/boxes/${name}`;
    holdElsewhere(project, drawnBy(project, name)!, PROJECT, path);
    expect(drawnIn(project)).toHaveLength(0);
    expect(project.designSaid(PROJECT)).toEqual({
      [`${path}/carries`]: 'nothing',
      [`${path}/inner`]: 30,
      [`${path}/top`]: 40,
      [`${path}/width`]: 120,
      [`${path}/height`]: 90,
      [`${path}/style/size`]: 8,
      [`${path}/style/a~1b`]: 1,
    });
    // Taken away, nothing of it is said; a box of the type's own is said to be gone.
    letBoxGo(project, PROJECT, path);
    expect(project.designSaid(PROJECT)).toEqual({});
    letBoxGo(project, PROJECT, 'pages/text/boxes/number');
    expect(project.designSaid(PROJECT)).toEqual({ 'pages/text/boxes/number': null });
  });

  it('is said for the pages of a design by the name of that', () => {
    expect(pathFor('pages/opening/boxes/b1', 'text')).toBe('pages/text/boxes/b1');
    expect(pathFor('pages/opening/boxes/b1')).toBe('pages/text/boxes/b1');
    expect(pathFor('pages/text/boxes/b1', 'a/b')).toBe('pages/a~1b/boxes/b1');
  });
});
