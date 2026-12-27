import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap } from '$lib/api/pages';
import type { Template } from '$lib/api/templates';
import { newForBox } from '$lib/document/boxes';
import { PROJECT } from '$lib/project/model/types';
import { Project } from '$lib/project/model/project.svelte';
import {
  carriedOf,
  carryBox,
  drawBox,
  drawnBy,
  drawnIn,
  holdElsewhere,
  inFront,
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

  it('is a letter beside it where what it names is not printed in the text, and none that is on every page', () => {
    const { project, a } = document();
    const owl = newForBox(project, PROJECT, { name: 'An owl' });
    const title = newForBox(project, PROJECT, { name: 'Title' });
    const naming = { element: owl };
    const head = {
      ...page([text(title, 0, 20)]).boxes[0],
      name: 'head',
      carries: 'element' as const,
    };
    const boxes = (...more: MapBox[]): PageMap => ({
      ...page([]),
      boxes: [{ ...head, path: 'pages/text/boxes/head' }, ...more],
    });
    const own = { ...head, name: 'b1', drawn: true, things: [text(owl, 0, 60)] };
    const beside = { ...head, name: 'side', things: [text(a, 0, 200, 9)] };
    // It begins here, and stands in no text whose page it could go with.
    expect(keptBy(project, PROJECT, boxes(own, beside), naming).element).toBe(a);
    project.sayDesign(PROJECT, { 'pages/text/boxes/head': { same: true } });
    expect(keptBy(project, PROJECT, boxes(own), naming)).toEqual({ element: PROJECT });
    expect(keptBy(project, PROJECT, boxes(own, beside), naming).element).toBe(a);
    // Of a left page, of which the design says only what is otherwise there, the page tells it.
    const left = { ...head, path: 'pages/text/left/boxes/head', same: true };
    const map = { ...page([]), left: true, boxes: [left, own] };
    expect(keptBy(project, PROJECT, map, naming)).toEqual({ element: PROJECT });
  });

  it('is no letter of a text that is there only in a box that was drawn, which is gone where that has no room', () => {
    const { project, a, b } = document();
    const map = page([text(a, 0, 60)]);
    const [box] = map.boxes;
    const drawn = {
      ...map,
      boxes: [{ ...box, carries: 'element' as const, said: a, drawn: true }],
    };
    expect(keptBy(project, PROJECT, drawn, 'nothing')).toEqual({ element: PROJECT });
    // One that a design has beside it is not of that page alone.
    const beside = { ...box, name: 'side', carries: 'element' as const, things: [text(b, 0, 90)] };
    const both = { ...drawn, boxes: [...drawn.boxes, beside] };
    expect(keptBy(project, PROJECT, both, 'nothing')).toMatchObject({ element: b });
  });

  it('is no letter of the running text in a box that was drawn, which goes on elsewhere once that contains something else', () => {
    const { project, a, b } = document();
    const map = page([text(a, 0, 60, 3)]);
    const drawn = {
      ...map.boxes[0],
      name: 'b1',
      drawn: true,
      things: [text(b, 1, 60), text(b, 2, 80), text(b, 3, 100)],
    };
    const both = { ...map, boxes: [...map.boxes, drawn] };
    expect(keptBy(project, PROJECT, both, 'nothing')).toEqual({
      element: a,
      from: { steps: [{ block: 0 }], at: 3 },
    });
    // Where no other box has the text it is all there is to go by.
    expect(keptBy(project, PROJECT, { ...both, boxes: [drawn] }, 'nothing')).toMatchObject({
      element: b,
      from: { steps: [{ block: 2 }] },
    });
  });

  it('is no letter of what the program made, as the lines of a title page, which nothing can be kept by', () => {
    const { project, a, b } = document();
    const made: MapThing = { ...text(a, 0, 60), place: { element: a, steps: [{ made: 0 }] } };
    expect(keptBy(project, PROJECT, page([made]), 'nothing')).toEqual({ element: PROJECT });
    expect(keptBy(project, PROJECT, page([made, text(b, 2, 90, 4)]), 'nothing')).toEqual({
      element: b,
      from: { steps: [{ block: 2 }], at: 4 },
    });
  });

  it('is no letter of a note at the foot, which is no place in the text, also where most of the page is notes', () => {
    const { project, a, b } = document();
    const note = (style: string, y: number): MapThing => ({
      ...text(b, 0, y),
      kind: 'note',
      style,
      place: { element: b, steps: [{ block: 0 }, { note: 4 }] },
    });
    const foot = page([text(a, 2, 60, 9), note('note', 90), note('note', 110), note('note', 130)]);
    const letter = { element: a, from: { steps: [{ block: 2 }], at: 9 } };
    expect(keptBy(project, PROJECT, foot, 'nothing')).toEqual(letter);
    // One at the end stands in the text, and may be all that a page has.
    expect(keptBy(project, PROJECT, page([note('endnote', 90)]), 'nothing')).toMatchObject({
      element: b,
      from: { steps: [{ block: 0 }, { note: 4 }] },
    });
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
  const said = {
    carries: 'nothing' as const,
    inner: 30,
    top: 40,
    width: 120,
    height: 90,
    order: 1,
  };

  it('comes in front of every box of its page, unless it says where it comes', () => {
    const { project, a } = document();
    const map = page([text(a, 0, 60)]);
    map.boxes.push(
      {
        name: 'picture',
        carries: 'element',
        order: 2,
        x: 0,
        y: 0,
        width: 600,
        height: 400,
        things: [],
      },
      {
        name: 'wave',
        carries: 'nothing',
        order: -2,
        x: 0,
        y: 700,
        width: 600,
        height: 9,
        things: [],
      },
    );
    const { order: _, ...unsaid } = said;
    expect(drawnBy(project, drawBox(project, PROJECT, map, unsaid)!)!.said.order).toBe(3);
    expect(
      drawnBy(project, drawBox(project, PROJECT, map, { ...unsaid, order: -1 })!)!.said.order,
    ).toBe(-1);
    // Where nothing is said, a box is at nought, as is the running text.
    expect(inFront(page([text(a, 0, 60)]))).toBe(1);
    expect(inFront({ ...map, boxes: [{ ...map.boxes[0], order: 99 }] })).toBe(99);
  });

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
      order: 1,
    });
    letDrawnGo(project, drawnBy(project, name)!);
    expect(drawnIn(project)).toHaveLength(0);
  });

  it('is said in the design when it is to hold elsewhere, each thing by its path', () => {
    const { project, a } = document();
    const map = page([text(a, 0, 60)]);
    const name = drawBox(project, PROJECT, map, { ...said, style: { size: 8, 'a/b': 1 } })!;
    const path = `pages/opening/boxes/${name}`;
    holdElsewhere(project, PROJECT, { drawn: drawnBy(project, name)! }, PROJECT, path);
    expect(drawnIn(project)).toHaveLength(0);
    expect(project.designSaid(PROJECT)).toEqual({
      [`${path}/carries`]: 'nothing',
      [`${path}/inner`]: 30,
      [`${path}/top`]: 40,
      [`${path}/width`]: 120,
      [`${path}/height`]: 90,
      [`${path}/order`]: 1,
      [`${path}/style/size`]: 8,
      [`${path}/style/a~1b`]: 1,
    });
    // Taken away, nothing of it is said; a box of the type's own is said to be gone.
    letBoxGo(project, PROJECT, path);
    expect(project.designSaid(PROJECT)).toEqual({});
    letBoxGo(project, PROJECT, 'pages/text/boxes/number');
    expect(project.designSaid(PROJECT)).toEqual({ 'pages/text/boxes/number': null });
    // Also where something was said of that first.
    const design = { pages: { text: { boxes: { head: { top: 3 } } } } };
    project.holdType(PROJECT, { type: { id: 'x' } as Template, design }, true);
    project.sayDesign(PROJECT, { 'pages/text/boxes/head/top': 9 });
    letBoxGo(project, PROJECT, 'pages/text/boxes/head');
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/text/boxes/number': null,
      'pages/text/boxes/head': null,
    });
  });

  it('is said to be gone where it is there without a word, as the box of the running text, also when something was said of it', () => {
    const { project, b } = document();
    const [text, side] = ['pages/text/boxes/text', 'pages/opening/boxes/side'];
    project.sayDesign(PROJECT, { [`${text}/columns`]: 5, [`${text}/gap`]: 12 });
    letBoxGo(project, PROJECT, text);
    expect(project.designSaid(PROJECT)).toEqual({ [text]: null });
    // So is one of the design that the design of its pages is based on, and one of the document within an element.
    project.sayDesign(PROJECT, { [text]: undefined, 'pages/text/boxes/side': { top: 3 } });
    project.sayDesign(PROJECT, { [`${side}/top`]: 9 });
    letBoxGo(project, PROJECT, side);
    expect(project.designSaid(PROJECT)).toEqual({
      'pages/text/boxes/side': { top: 3 },
      [side]: null,
    });
    project.sayWithin(b, { 'pages/text/boxes/side/top': 9 });
    letBoxGo(project, PROJECT, 'pages/text/boxes/side', b);
    expect(project.withinSaid(b)).toEqual({ 'pages/text/boxes/side': null });
  });

  it('goes from both sides of the spine where something of it is otherwise at the left', () => {
    const { project } = document();
    const [both, left] = ['pages/text/boxes/mark', 'pages/text/left/boxes/mark'];
    for (const path of [both, left]) {
      project.sayDesign(PROJECT, {
        [both]: { carries: 'nothing', inner: 3 },
        [`${left}/inner`]: 9,
      });
      letBoxGo(project, PROJECT, path);
      expect(project.designSaid(PROJECT)).toEqual({});
    }
    // So also one of the type, which has it hold another text there.
    const head = { carries: { element: 'chapter' }, top: -26 };
    const design = {
      pages: {
        text: { boxes: { head }, left: { boxes: { head: { carries: { element: 'title' } } } } },
      },
    };
    project.holdType(PROJECT, { type: { id: 'x' } as Template, design }, true);
    for (const side of ['', 'left/']) {
      const path = `pages/text/${side}boxes/head`;
      letBoxGo(project, PROJECT, path);
      const gone = { 'pages/text/boxes/head': null, 'pages/text/left/boxes/head': null };
      expect(project.designSaid(PROJECT)).toEqual(gone);
      project.sayDesign(PROJECT, {
        [Object.keys(gone)[0]]: undefined,
        [Object.keys(gone)[1]]: undefined,
      });
    }
  });

  it('goes from the pages of every element where it goes from all pages, with nothing left of it there', () => {
    const { project, b, c } = document();
    const path = 'pages/text/boxes/head';
    const other = { 'pages/text/boxes/header/top': 4 };
    project.sayWithin(b, { [`${path}/carries`]: 'nothing', [`${path}/top`]: 4, ...other });
    project.sayWithin(c, { [path]: null });
    letBoxGo(project, PROJECT, path);
    expect(project.withinSaid(b)).toEqual(other);
    expect(project.withinSaid(c)).toEqual({});
    // From those of one element it goes there alone.
    project.sayDesign(PROJECT, { [path]: { top: 3 } });
    project.sayWithin(c, { [`${path}/top`]: 5 });
    letBoxGo(project, PROJECT, path, b);
    expect(project.designSaid(PROJECT)).toEqual({ [path]: { top: 3 } });
    expect(project.withinSaid(b)).toEqual({ ...other, [path]: null });
    expect(project.withinSaid(c)).toEqual({ [`${path}/top`]: 5 });
  });

  it('is said there too where a page laid by hand has it alone, whose own design then says nothing of it', () => {
    const { project } = document();
    const box = { name: 'b1', carries: 'nothing' as const, path: 'pages/own/boxes/b1' };
    const map = page([], { own: true, design: 'own' });
    const move = () =>
      holdElsewhere(
        project,
        PROJECT,
        carriedOf(project, PROJECT, map, box)!,
        PROJECT,
        'pages/text/boxes/b1',
      );
    const there = { 'pages/text/boxes/b1/carries': 'nothing', 'pages/text/boxes/b1/top': 4 };
    project.sayDesign(PROJECT, { 'pages/own/boxes/b1': { carries: 'nothing' } });
    project.sayDesign(PROJECT, { 'pages/own/boxes/b1/top': 4 });
    move();
    expect(project.designSaid(PROJECT)).toEqual(there);
    // Said with all of that page, as one whose boxes were copied, it has there what the others have.
    const own = { based: 'text', boxes: { b1: { carries: 'nothing', top: 4 } } };
    project.sayDesign(PROJECT, { 'pages/own': own });
    move();
    expect(project.designSaid(PROJECT)).toEqual({
      ...there,
      'pages/own': own,
      'pages/own/boxes/b1': {},
    });
  });

  it('is said for the pages of a design by the name of that', () => {
    expect(pathFor('pages/opening/boxes/b1', 'text')).toBe('pages/text/boxes/b1');
    expect(pathFor('pages/opening/boxes/b1')).toBe('pages/text/boxes/b1');
    expect(pathFor('pages/text/boxes/b1', 'a/b')).toBe('pages/a~1b/boxes/b1');
  });
});

describe('a box carried to another page', () => {
  const said = {
    carries: 'nothing' as const,
    inner: 30,
    top: 40,
    width: 120,
    height: 90,
    order: 1,
  };
  const to = (map: PageMap) => ({ map, page: { width: 400 } });
  const rect = { x: 100, y: 200, width: 120, height: 90 };

  it('stands where it was let go, from the margins of that page, and goes with the text of that page', () => {
    const { project, a, c } = document();
    const name = drawBox(project, PROJECT, page([text(a, 0, 60)]), { ...said, away: 6 })!;
    const other = page([text(c, 0, 60, 7)], { number: 3 });
    expect(
      carryBox(
        project,
        PROJECT,
        carriedOf(project, PROJECT, page([]), { name, carries: 'nothing', drawn: true })!,
        to(other),
        rect,
      ),
    ).toBe(name);
    const box = drawnBy(project, name)!;
    expect(drawnIn(project)).toHaveLength(1);
    expect([box.element, box.from]).toEqual([c, { steps: [{ block: 0 }], at: 7 }]);
    expect(box.said).toEqual({
      carries: 'nothing',
      away: 6,
      inner: 50,
      top: 140,
      width: 120,
      height: 90,
      order: 1,
    });
    expect(project.adjustedIn(a)).toHaveLength(0);
  });

  it('goes with the text of that page also where it names what was written elsewhere', () => {
    const { project, a, b, c } = document();
    const first = page([text(a, 0, 60), text(b, 'name', 80)]);
    const name = drawBox(project, PROJECT, first, { ...said, carries: { element: b } })!;
    expect(drawnBy(project, name)!.element).toBe(b);
    const carried = carriedOf(project, PROJECT, first, { name, carries: 'element', drawn: true })!;
    carryBox(project, PROJECT, carried, to(page([text(c, 0, 60)], { number: 4 })), rect);
    const box = drawnBy(project, name)!;
    expect([box.element, namedBy(box.said.carries)]).toEqual([c, b]);
    expect(box.from).toBeDefined();
  });

  it('onto a page laid by hand is a box of that page’s design, and no adjustment', () => {
    const { project, a } = document();
    const name = drawBox(project, PROJECT, page([text(a, 0, 60)]), said)!;
    const carried = carriedOf(project, PROJECT, page([]), {
      name,
      carries: 'nothing',
      drawn: true,
    })!;
    carryBox(project, PROJECT, carried, to(page([], { design: 'page-y', own: true })), rect);
    expect(drawnIn(project)).toHaveLength(0);
    expect(project.designSaid(PROJECT)).toEqual({
      [`pages/page-y/boxes/${name}`]: {
        carries: 'nothing',
        inner: 50,
        top: 140,
        width: 120,
        height: 90,
        order: 1,
      },
    });
  });

  it('goes from the design of one page laid by hand to that of another', () => {
    const { project } = document();
    // The box of the main text as any other.
    const main = { [`pages/page-z/boxes/main`]: { ...said, carries: 'text' } };
    project.sayDesign(PROJECT, main);
    const path = 'pages/page-z/boxes/main';
    const first = page([], { design: 'page-z', own: true });
    const text = { name: 'main', carries: 'text' as const, path };
    expect(carriedOf(project, PROJECT, first, text)).toMatchObject({ name: 'main' });
    project.undo();
    const own = page([], { design: 'page-x', own: true });
    const name = drawBox(project, PROJECT, own, said)!;
    project.sayDesign(PROJECT, { [`pages/page-x/boxes/${name}/width`]: 150 });
    const box = { name, carries: 'nothing' as const, path: `pages/page-x/boxes/${name}` };
    const carried = carriedOf(project, PROJECT, own, box)!;
    expect(carried).toEqual({ design: 'page-x', name, said: { ...said, width: 150 } });
    carryBox(project, PROJECT, carried, to(page([], { design: 'page-y', own: true })), {
      ...rect,
      width: 150,
    });
    expect(project.designSaid(PROJECT)).toEqual({
      [`pages/page-y/boxes/${name}`]: {
        carries: 'nothing',
        inner: 50,
        top: 140,
        width: 150,
        height: 90,
        order: 1,
      },
    });
  });

  it('from a page whose boxes were copied, onto one not laid by hand, is said gone there and drawn here', () => {
    const { project, c } = document();
    project.sayDesign(PROJECT, { 'pages/page-x': { own: true, boxes: { b1: said } } });
    const own = page([], { design: 'page-x', own: true });
    const carried = carriedOf(project, PROJECT, own, {
      name: 'b1',
      carries: 'nothing',
      path: 'pages/page-x/boxes/b1',
    })!;
    // A box of that name stands on the other page already: it is given another.
    const other = page([text(c, 0, 60)], { number: 5 });
    other.boxes.push({
      name: 'b1',
      carries: 'nothing',
      x: 0,
      y: 0,
      width: 10,
      height: 10,
      things: [],
    });
    const name = carryBox(project, PROJECT, carried, to(other), rect)!;
    expect(name).not.toBe('b1');
    expect(project.designSaid(PROJECT)['pages/page-x/boxes/b1']).toBeNull();
    expect(drawnBy(project, name)).toMatchObject({
      element: c,
      said: { carries: 'nothing', inner: 50 },
    });
  });

  it('is never one of a design that holds for more pages', () => {
    const { project } = document();
    const own = page([], { design: 'page-x', own: true });
    // Of the design its own is made on, adjusted on this page alone: not this page's own box.
    project.sayDesign(PROJECT, { 'pages/page-x/boxes/aside/width': 90 });
    expect(
      carriedOf(project, PROJECT, own, {
        name: 'aside',
        carries: 'element',
        path: 'pages/page-x/boxes/aside',
      }),
    ).toBeNull();
    expect(
      carriedOf(project, PROJECT, own, {
        name: 'head',
        carries: 'element',
        path: 'pages/text/boxes/head',
      }),
    ).toBeNull();
    expect(
      carriedOf(project, PROJECT, page([]), {
        name: 'text',
        carries: 'text',
        path: 'pages/text/boxes/text',
      }),
    ).toBeNull();
    expect(
      carriedOf(project, PROJECT, page([]), { name: 'gone', carries: 'nothing', drawn: true }),
    ).toBeNull();
  });
});
