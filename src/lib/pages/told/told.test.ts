import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap, PageOf, Trouble } from '$lib/api/pages';
import type { Adjusted } from '$lib/project/model/changing/designs';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { lineOf } from '../fixtures';
import { adjustedArea, troubleArea, WIDE, wordsAt } from './areas';
import { linesIn, pictureSaid, shrinkFor, toTheNext } from './mending';
import { lettersAt, shortened, told } from './said';
import { keyOf, leftOver, mendsOf, pictureMend, toldOf, wordsOf, type Told } from './troubles';

/** A document of two elements, the first with a paragraph of words. */
function document() {
  const project = new Project(null);
  project.begin('Pride and Prejudice');
  const add = (title: string, body: string) => project.addChild(PROJECT, { title, body })!;
  const a = add('Chapter one', 'likely that he may fall in love with one of them, and therefore');
  const b = add('The tides', 'Twice a day the sea rises.');
  return { project, a, b, about: { project, called: {}, pages: [] } };
}

const adjusted = (more: Partial<Adjusted> & Pick<Adjusted, 'on' | 'said'>): Adjusted => ({
  id: 'x',
  element: 'a',
  ...more,
});

describe('what was adjusted by hand, in words', () => {
  it('is what it was made at, the words that stand there, and what was said', () => {
    const { project, a, about } = document();
    const at = (n: number) => ({ steps: [{ block: 0 }], at: n });
    const line = adjusted({
      element: a,
      on: 'line',
      from: at(0),
      to: at(40),
      said: { spaces: { over: 0.2 } },
      asked: {
        words: 'likely that he may fall in love with one of',
        width: 300,
        font: 'Literata',
        size: 10,
      },
    });
    expect(told(about, line)).toEqual({
      what: 'Line',
      words: 'likely that he may fall in…',
      said: 'Looser',
    });
    expect(told(about, { ...line, said: { spaces: { under: 0.1 } } }).said).toBe('Tighter');
    // A space that was fixed: what a space is, is its width.
    const space = adjusted({ element: a, on: 'space', from: at(6), said: { width: 1.9 } });
    expect(told(about, space)).toEqual({
      what: 'Space',
      words: 'likely that',
      said: 'Fixed at 1.9 pt',
    });
    // Words are read in the text where nothing was asked in surroundings.
    const words = adjusted({
      element: a,
      on: 'words',
      from: at(0),
      to: at(11),
      said: { size: 12 },
    });
    expect(told(about, words)).toEqual({ what: 'Word', words: 'likely that', said: 'Size: 12 pt' });
    expect(told(about, { ...words, said: { size: { by: 1 } } }).said).toBe('Size: more');
    expect(told(about, { ...words, said: { size: 12, font: 'Alpha' } }).said).toBe('Size, Font');
    // The name of an element is a heading, called by its name.
    const name = adjusted({
      element: a,
      on: 'paragraph',
      from: { steps: ['name'], at: 0 },
      said: { begins: 'page' },
    });
    expect(told(about, name)).toMatchObject({ what: 'Heading', words: 'Chapter one' });
    // A page, and a box that was drawn, by what it contains.
    expect(
      told(about, adjusted({ element: a, on: 'page', from: at(0), said: { top: 30 } })),
    ).toMatchObject({
      what: 'Page',
      words: null,
      said: 'Top margin: 10.6 mm',
    });
    const box = adjusted({
      element: a,
      on: 'box',
      box: 'b1',
      drawn: true,
      said: { carries: { element: a } },
    });
    expect(told(about, box)).toEqual({
      what: 'Box',
      words: 'Chapter one',
      said: 'Drawn on this page',
    });
    // Of one of a design, on which of its pages it is, and what it has here alone.
    const here = (said: Record<string, unknown>) =>
      told(about, adjusted({ element: a, on: 'box', box: 'head', from: at(0), said })).said;
    expect(['begins', 'ends', 'stops', 'out'].map((here_) => here({ here: here_ }))).toEqual([
      'Begins here',
      'Ends here',
      'Not from here on',
      'Not on this page',
    ]);
    expect(here({ here: 'begins', carries: 'nothing', textOrder: 2 })).toBe(
      'Begins here, Contains, Order of the text',
    );
    // A value is told as its row in the panel has it, and one that is shown there and not written by the name alone.
    const values = {
      stands: 'end',
      shrink: 0.6,
      turn: 30,
      even: false,
      away: null,
      onFacing: 'left',
    };
    expect(Object.entries(values).map(([name, value]) => here({ [name]: value }))).toEqual([
      ...['Vertical alignment: At the foot', 'Shrink to fit, down to: 60 %', 'Rotation: 30°'],
      ...['Balance columns: Off', 'Distance: Over the text', 'On facing pages: Left page only'],
    ]);
    const shown = { ground: '@accent', shape: 'round', textStyle: 'quote', borderSides: 'top' };
    expect(Object.entries(shown).map(([name, value]) => here({ [name]: value }))).toEqual([
      ...['Background: Accent', 'Shape', 'Text style', 'Sides'],
    ]);
    // The columns of a page are those of its text; and of a table one is told which part of it.
    const of = (on: 'page' | 'table', said: Record<string, unknown>) =>
      told(about, adjusted({ element: a, on, from: at(0), said })).said;
    expect(of('page', { 'boxes/text/columns': 2 })).toBe('Columns: 2');
    expect(of('table', { 'cell-1-2:weight': 700 })).toBe('Cell, Weight: Bold');
    expect(of('table', { 'column-2:columnWidth': 30, 'row-1:ground': '#cccccc' })).toBe(
      'Column 2, Column width, Row 1, Background',
    );
    // A picture placed on a page is told as that, whatever letter keeps its box.
    const placed = {
      ...box,
      from: { steps: ['name' as const], at: 0 },
      said: { carries: { figure: 'f1' } },
    };
    expect(told(about, placed)).toEqual({
      what: 'Image',
      words: null,
      said: 'Placed on this page',
    });
    expect(lettersAt(project, a, at(7), at(14))).toBe('that he');
  });

  it('says a value as its row has it, and of a table which part of it that is of', () => {
    const { a, about } = document();
    const from = { steps: [{ block: 0 }], at: 0 };
    const said = (on: Adjusted['on'], one: Record<string, unknown>) =>
      told(about, adjusted({ element: a, on, from, said: one })).said;
    expect(
      [
        { border: '@text' },
        { colour: '#c0392b80' },
        { ground: null },
        { align: 'start' },
        { withNext: false },
        { weight: 600 },
        { language: 'nb' },
        { font: '@heading' },
        { tracking: 0.05 },
        { begins: 'page' },
        // Said in parts of the size of the letters, which is not known here.
        { shortestLast: 1.2 },
      ].map((one) => said('paragraph', one)),
    ).toEqual([
      'Border: Text',
      'Colour: #c0392b 50 %',
      'Background: None',
      'Alignment: Left',
      'Keep with next: Off',
      'Weight: Semibold',
      'Language: Norwegian Bokmål',
      'Font: Headings',
      'Space between letters: 5 %',
      'Begins: On a new page',
      'Shortest last line',
    ]);
    expect(said('table', { 'cell-2-3:ground': '#ffffff' })).toBe('Cell, Background: White');
    expect(said('table', { 'row-2:weight': 700 })).toBe('Row 2, Weight: Bold');
    expect(said('table', { 'column-1:columnWidth': { by: 5 } })).toBe(
      'Column 1, Column width: more',
    );
  });

  it('is shortened at a space where it is long', () => {
    expect(shortened('a few words')).toBe('a few words');
    expect(shortened('likely that he may fall in love with one of them')).toBe(
      'likely that he may fall in…',
    );
  });
});

/** A page of a text box and a box drawn with a picture in it, at the foot. */
function page(): PageMap {
  const text = (
    steps: MapThing['place']['steps'],
    y: number,
    lines: number,
    from = 0,
  ): MapThing => ({
    kind: 'text',
    place: { element: 'a', steps },
    style: 'text',
    x: 50,
    y,
    width: 300,
    height: lines * 12,
    lines: Array.from({ length: lines }, (_, i) => lineOf(50, y + i * 12, from + i * 36, 6)),
  });
  const running: MapBox = {
    name: 'text',
    carries: 'text',
    x: 50,
    y: 50,
    width: 300,
    height: 300,
    things: [text([{ block: 0 }], 50, 5), text([{ block: 1 }], 120, 3), text(['name'], 170, 1)],
  };
  const picture: MapBox = {
    name: 'b1',
    carries: 'figure',
    said: 'f1',
    drawn: true,
    x: 50,
    y: 260,
    width: 300,
    height: 90,
    things: [
      {
        kind: 'picture',
        place: { element: 'a', steps: [{ block: 3 }] },
        style: 'figure',
        x: 50,
        y: 260,
        width: 300,
        height: 80,
      },
    ],
  };
  const full: MapBox = {
    name: 'small',
    carries: 'element',
    said: 'c',
    drawn: true,
    x: 360,
    y: 50,
    width: 80,
    height: 30,
    things: [text([{ block: 0 }], 50, 6)].map((thing) => ({
      ...thing,
      place: { element: 'c', steps: [{ block: 0 }] },
    })),
  };
  return {
    number: 3,
    stamp: 1,
    left: false,
    margins: { inner: 50, outer: 50, top: 50, foot: 30 },
    boxes: [running, picture, full],
  };
}
const SIZE = { width: 400, height: 400 };

describe('where what is told of stands on a page', () => {
  it('is the lines, the words, the space, the paragraphs, the picture, the box or the page that was adjusted', () => {
    const map = page();
    const at = (block: number, n: number) => ({ steps: [{ block }], at: n });
    const area = (more: Partial<Adjusted> & Pick<Adjusted, 'on'>) =>
      adjustedArea(map, SIZE, adjusted({ said: {}, ...more }));
    // The second line of the first paragraph begins at the 36th letter.
    expect(area({ on: 'line', from: at(0, 36), to: at(0, 71) })).toEqual({
      x: 50,
      y: 62,
      width: 290,
      height: 12,
    });
    expect(area({ on: 'words', from: at(0, 0), to: at(0, 11) })).toEqual({
      x: 50,
      y: 50,
      width: 90,
      height: 12,
    });
    expect(area({ on: 'space', from: at(0, 5) })).toEqual({ x: 90, y: 50, width: 10, height: 12 });
    expect(area({ on: 'paragraph', from: at(0, 0), to: at(1, 0) })).toEqual({
      x: 50,
      y: 50,
      width: 300,
      height: 106,
    });
    expect(area({ on: 'picture', from: at(3, 0) })).toMatchObject({ y: 260, height: 80 });
    expect(area({ on: 'box', box: 'b1' })).toMatchObject({ y: 260, height: 90 });
    expect(area({ on: 'page', from: at(0, 0) })).toEqual({ x: 0, y: 0, ...SIZE });
    expect(area({ on: 'words', element: 'gone', from: at(0, 0), to: at(0, 4) })).toBeNull();
  });

  it('is the box that is full, and the heading or the lines that are left alone', () => {
    const map = page();
    const over: Trouble = {
      kind: 'over',
      page: 3,
      box: 'small',
      contains: 'c',
      lines: 12,
      others: 0,
      wide: false,
    };
    expect(troubleArea(map, over)).toMatchObject({ x: 360, y: 50, width: 80, height: 30 });
    const broken = (
      rule: 'heading' | 'foot' | 'head' | 'end',
      steps: MapThing['place']['steps'],
    ): Trouble => ({
      kind: 'broken',
      page: 3,
      rule,
      place: { element: 'a', steps },
      room: 24,
    });
    expect(troubleArea(map, broken('heading', ['name']))).toMatchObject({ y: 170, height: 12 });
    // Of a paragraph of five lines, those at the foot, and those at the head.
    expect(troubleArea(map, broken('foot', [{ block: 0 }]))).toMatchObject({ y: 74, height: 36 });
    expect(troubleArea(map, broken('head', [{ block: 0 }]))).toMatchObject({ y: 50, height: 36 });
    // Too few lines alone on a last page: those at the head, as of a paragraph that has too few there.
    expect(troubleArea(map, broken('end', [{ block: 0 }]))).toMatchObject({ y: 50, height: 36 });
    // What stands past the foot of the page: all of it that is there.
    const past: Trouble = {
      kind: 'past',
      page: 3,
      thing: 'text',
      place: { element: 'a', steps: [{ block: 0 }] },
    };
    expect(troubleArea(map, past)).toMatchObject({ y: 50, height: 60 });
    // The paragraph that an image over the fold reaches.
    const covered: Trouble = { kind: 'covered', page: 3, by: 4, place: past.place };
    expect(troubleArea(map, covered)).toMatchObject({ y: 50, height: 60 });
  });
});

describe('what is told beside a place, and the ways that mend it', () => {
  const heading: Told = {
    kind: 'broken',
    page: 3,
    rule: 'heading',
    place: { element: 'a', steps: ['name'] },
    room: 24,
  };
  const full: Told = {
    kind: 'over',
    page: 3,
    box: 'small',
    contains: 'c',
    lines: 12,
    others: 0,
    wide: false,
  };

  it('is in words, by what it is of', () => {
    const { a, about } = document();
    expect(wordsOf(about, { ...heading, place: { element: a, steps: ['name'] } })).toBe(
      'The heading “Chapter one” now stands alone, with its text on the next page.',
    );
    const end = { ...heading, rule: 'end' as const, place: { element: a, steps: [{ block: 0 }] } };
    expect(wordsOf(about, end)).toBe(
      'Too few lines stand alone on this page, the last before a new page.',
    );
    expect(wordsOf(about, { ...full, contains: a })).toBe(
      'This box is full. 12 lines of “Chapter one” are left over and not printed.',
    );
    expect(wordsOf(about, { ...full, contains: undefined, lines: 1 })).toBe(
      'This box is full. One line is left over and not printed.',
    );
    expect(wordsOf(about, { ...full, lines: 0, others: 1 })).toBe(
      'This box is full: an image or a table in it has no room and is not printed.',
    );
    expect(wordsOf(about, { ...full, lines: 0, wide: true })).toBe(
      'This box is full: a word in it is wider than its line.',
    );
    const past: Told = { kind: 'past', page: 3, thing: 'table', place: heading.place };
    expect(wordsOf(about, past)).toBe(
      'This table has no room on any page, and stands past the foot of the page.',
    );
    expect(wordsOf(about, { ...past, turned: true })).toBe(
      'The head and the first row of this table, turned on its side, are higher than the page is wide, and stand past its side.',
    );
    // It is told, and left as it is: nothing mends it from its mark.
    expect(mendsOf(past, page(), SIZE)).toEqual(['leave']);
    // The page of an image over the fold is said by its number as it is printed.
    const covered: Told = { kind: 'covered', page: 3, by: 4, place: heading.place };
    const pages = [1, 2, 3, 4].map((n) => ({ label: `${n + 8}` }) as PageOf);
    expect(wordsOf({ ...about, pages }, covered)).toBe(
      'The image on page 12 reaches over the fold onto this text.',
    );
    expect(mendsOf(covered, page(), SIZE)).toEqual(['leave']);
    expect(toldOf([covered])).toEqual([covered]);
    expect(keyOf(past)).not.toBe(keyOf({ ...heading, page: 3 }));
  });

  it('is only what is told beside its place, each told from the others', () => {
    const all: Trouble[] = [
      full,
      { kind: 'said', words: 'A remark.' },
      heading,
      { ...heading, page: 4 },
    ];
    expect(toldOf(all)).toEqual([full, heading, { ...heading, page: 4 }]);
    expect(new Set(toldOf(all).map(keyOf)).size).toBe(3);
  });

  it('offers the ways that would mend it, and leaving it last', () => {
    const map = page();
    expect(mendsOf(full, map, SIZE)).toEqual(['larger', 'smaller-text', 'leave']);
    // The picture at the foot has no room under it to go lower, and is high enough to be smaller.
    expect(mendsOf(heading, map, SIZE)).toEqual(['heading-too', 'picture-smaller', 'leave']);
    // A heading that begins its page already would not be mended by beginning the next.
    const first = {
      ...map,
      boxes: [
        { ...map.boxes[0], things: [...map.boxes[0].things].reverse() },
        ...map.boxes.slice(1),
      ],
    };
    expect(mendsOf(heading, first, SIZE)).toEqual(['picture-smaller', 'leave']);
    expect(pictureMend(map, SIZE, 10)).toBe('picture-lower');
    expect(pictureMend(map, SIZE, 60)).toBe(null);
    expect(mendsOf({ ...heading, rule: 'foot' }, map, SIZE)[0]).toBe('line-too');
    expect(mendsOf({ ...heading, rule: 'later', room: undefined }, map, SIZE)).toEqual(['leave']);
    expect(mendsOf({ ...heading, rule: 'end', room: undefined }, map, SIZE)).toEqual(['leave']);
  });

  it('says of a box how much of its text is left over, which can go on in another', () => {
    const other: Trouble = { ...full, lines: undefined, others: 1 };
    expect(leftOver([heading, full], full.page, full.box!)).toBe(`${full.lines} lines left over`);
    expect(leftOver([other], full.page, full.box!)).toBe('1 image or table left over');
    expect(leftOver([full], full.page + 1, full.box!)).toBeNull();
    // A word that is too wide goes on nowhere.
    expect(leftOver([{ ...full, wide: true }], full.page, full.box!)).toBeNull();
  });

  it('says what each way does', () => {
    const map = page();
    const small = map.boxes[2];
    // Two of its six lines stand within it.
    expect(linesIn(small)).toBe(2);
    expect(shrinkFor(2, 10)).toBe(0.35);
    expect(shrinkFor(0, 10)).toBe(0.2);
    expect(pictureSaid(map, 10, 'picture-lower')).toEqual({ box: 'b1', said: { top: 220 } });
    expect(pictureSaid(map, 20, 'picture-smaller')).toEqual({
      box: 'b1',
      said: { top: 230, width: 225, height: 70 },
    });
    expect(toTheNext({ element: 'a', steps: ['name'] })).toEqual({
      element: 'a',
      adjustment: { on: 'paragraph', from: { steps: ['name'], at: 0 }, said: { begins: 'page' } },
    });
  });
});

describe('the words that are told beside a place', () => {
  it('stand where there is room for them: at the right, at the left, or under it', () => {
    const at = (width: number, x: number) =>
      wordsAt({ lefts: [50], tops: [20], width }, 0, { x, y: 100, width: 150, height: 14 }, 1);
    expect(at(900, 100)).toEqual({ left: 50 + 100 + 150 + 26, top: 120 });
    expect(at(620, 300)).toEqual({ left: 350 - 26 - WIDE, top: 120 });
    // With a narrow view about it they are not cut off at its side.
    expect(at(560, 200)).toEqual({ left: 250, top: 120 + 14 + 6 });
    expect(at(500, 200)).toEqual({ left: 500 - WIDE, top: 120 + 14 + 6 });
  });
});
