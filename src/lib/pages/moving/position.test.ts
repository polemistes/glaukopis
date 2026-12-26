import { describe, expect, it } from 'vitest';
import type { MapThing, PageMap } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { carryBox, drawBox, drawnBy } from '../drawn-boxes';
import { sideOn, stepsOf, textBeside } from './beside';
import { acrossOf, positionOf, saidAcross, saidAt } from './position';

const page = { width: 400 };
/** A page at the right, whose inner margin is at the left. */
const map = { left: false, margins: { inner: 50, outer: 30, top: 60, foot: 70 } };
const area = { x: 80, y: 100, width: 100, height: 90 };

describe('the position of an image on its page', () => {
  it('is said as the top or the foot of the text, or as where it stands', () => {
    const at = (position: 'top' | 'foot' | 'free') => saidAt(position, map, page, area);
    for (const one of ['top', 'foot', 'free'] as const) expect(positionOf(at(one))).toBe(one);
    expect(at('free')).toEqual({ inner: 30, top: 40, width: 100 });
    expect(at('foot')).toEqual({ foot: 0 });
    // One that is said to be so high, or stands from the edges of the page, is where that puts it.
    expect(positionOf({ top: 0, height: 40 })).toBe('free');
    expect(positionOf({ top: 0, from: 'page' })).toBe('free');
    expect(positionOf({ top: 0, foot: null, from: 'margins' })).toBe('top');
  });

  it('is at the left, in the middle or at the right of the text, on a page at either side', () => {
    const text = page.width - map.margins.inner - map.margins.outer;
    for (const left of [false, true]) {
      const at = { ...map, left };
      const [start, end] = left ? [30, 350] : [50, 370];
      const x = { start, middle: start + (text - 100) / 2, end: end - 100 };
      for (const one of ['start', 'middle', 'end'] as const) {
        const there = { ...area, x: x[one] };
        expect(acrossOf(at, page, there)).toBe(one);
        // What is said for it comes to that place, from the edge that it is said from.
        const { inner, outer } = saidAcross(one, at, page, area) as Record<string, number>;
        const from = left ? [outer, inner] : [inner, outer];
        expect(from[0] === undefined ? end - from[1] - 100 : start + from[0]).toBe(x[one]);
      }
    }
    expect(acrossOf(map, page, area)).toBeNull();
  });
});

describe('the text beside an image', () => {
  const paragraph = (text: string, name = 'body'): Block => ({
    kind: 'paragraph',
    name,
    indent: 0,
    content: [{ kind: 'text', text, marks: {} }],
  });
  const figure: Block = {
    kind: 'figure',
    id: 'f',
    file: 'f',
    extension: 'png',
    name: '',
    alt: '',
    width: 100,
  };
  const project = new Project(null);
  project.begin('The North');
  const element = project.addChild(PROJECT, { title: 'The aurora', body: 'It is seen.' })!;
  project.transact(() =>
    writeBody(project.fragment(element, 'body')!, [
      paragraph('It is seen at night.'),
      figure,
      paragraph('Seen from the ice.', 'caption'),
      paragraph('It is green.'),
    ]),
  );
  const steps = stepsOf(project, element, 'f')!;

  it('is that before it and that after its caption, in the same element', () => {
    expect(steps).toEqual([{ block: 1 }]);
    expect(stepsOf(project, element, 'g')).toBeNull();
    expect(textBeside(project, element, steps)).toEqual({ before: 0, after: 3 });
    expect(textBeside(project, element, [{ block: 0 }]).before).toBeNull();
  });

  it('is of one beside another that before their row and that after what is said of them both', () => {
    const { id: _, ...other } = figure as Extract<Block, { kind: 'figure' }>;
    const row: Block = { kind: 'row', items: [figure, { ...other, id: 'h' }] };
    const beside = project.addChild(PROJECT, { title: 'Two of them' })!;
    writeBody(project.fragment(beside, 'body')!, [
      paragraph('It is seen at night.'),
      row,
      paragraph('Both from the ice.', 'caption'),
      paragraph('It is green.'),
    ]);
    const way = stepsOf(project, beside, 'h')!;
    expect(way).toEqual([{ block: 1 }, { of: 1 }]);
    expect(textBeside(project, beside, way)).toEqual({ before: 0, after: 3 });
  });

  it('says of which of the two a page is that it is carried to', () => {
    const text = (block: number, from = 0): MapThing => ({
      kind: 'text',
      place: { element, steps: [{ block }] },
      style: 'text',
      x: 0,
      y: 0,
      width: 100,
      height: 12,
      lines: [{ x: 0, y: 0, base: 9, width: 100, height: 12, words: [[0, 40, from, from + 5]] }],
    });
    const on = (...things: MapThing[]) =>
      ({ boxes: [{ name: 'text', carries: 'text', things }] }) as unknown as PageMap;
    const side = (map: PageMap, now: 'before' | 'after' = 'before') =>
      sideOn(project, map, element, steps, now);
    expect(side(on(text(3)))).toBe('after');
    expect(side(on(text(0)), 'after')).toBe('before');
    // It stays with the one that it goes with where a page has both.
    expect([side(on(text(0), text(3))), side(on(text(0), text(3)), 'after')]).toEqual([
      'before',
      'after',
    ]);
    // Where the text after it only goes on it is no page of that; nor is one with neither.
    expect([side(on(text(3, 40))), side(on())]).toEqual([null, null]);

    // So its box goes with the one text or the other, where it is dragged to the page of that.
    const home = { element, steps };
    const name = drawBox(
      project,
      PROJECT,
      on(text(0)),
      { carries: { figure: 'f' }, top: 0 },
      home,
    )!;
    const said = () => {
      const { element: of, from, said } = drawnBy(project, name)!;
      return [of, from, said.with];
    };
    expect(said()).toEqual([element, undefined, undefined]);
    const carry = (map: PageMap) =>
      carryBox(project, PROJECT, { drawn: drawnBy(project, name)! }, { map, page }, area);
    carry(on(text(3)));
    expect(said()).toEqual([element, undefined, 'after']);
    carry(on(text(0)));
    expect(said()).toEqual([element, undefined, undefined]);
  });
});
