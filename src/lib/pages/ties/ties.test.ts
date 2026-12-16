import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { told } from '../told/said';
import type { Way } from '../ways';
import { clipped, ends, lineOf } from './drawing';
import {
  halvesNow,
  isWhole,
  sayHolds,
  tie,
  tiesAt,
  tiesIn,
  tiesOf,
  tieWith,
  unheldOf,
  untie,
  wordOf,
  type Word,
} from './ties';

/** A speech and its translation, each an element of its own. */
function document() {
  const project = new Project(null);
  project.begin('The speech');
  const add = (title: string, body: string) => project.addChild(PROJECT, { title, body })!;
  const a = add('The speech', 'νῦν ἐγὼ πρῶτον ἐπὶ δικαστήριον ἀναβέβηκα');
  const b = add('The translation', 'the first time I have come before the court, although');
  return { project, a, b };
}

const at = (n: number) => ({ steps: [{ block: 0 }], at: n });
const word = (element: string, from: number, to: number): Word => ({
  element,
  from: at(from),
  to: at(to),
});
const ties = (project: Project, ...elements: string[]) =>
  tiesOf(elements.flatMap((id) => project.adjustmentsOf(id)));

describe('a tie made by hand', () => {
  it('is two halves, one in each element, which say the same tie and the other element', () => {
    const { project, a, b } = document();
    const id = tie(project, word(a, 19, 30), word(b, 38, 43));
    expect(id).toBeTruthy();
    const [one] = project.adjustmentsOf(a);
    const [other] = project.adjustmentsOf(b);
    expect(one).toMatchObject({ on: 'tie', from: at(19), to: at(30), said: { tie: id, with: b } });
    expect(other).toMatchObject({
      on: 'tie',
      from: at(38),
      to: at(43),
      said: { tie: id, with: a },
    });
    const [made] = ties(project, a, b);
    expect(made).toMatchObject({ id, holds: 'facing' });
    expect(isWhole(made)).toBe(true);
  });

  it('does not hold where the pages say of either half that it does not, with why', () => {
    const { project, a, b } = document();
    tie(project, word(a, 19, 30), word(b, 38, 43));
    const [made] = ties(project, a, b);
    expect(unheldOf(made, new Map())).toBe(null);
    expect(unheldOf(made, new Map([[made.halves[1].id, 'box' as const]]))).toBe('box');
    expect(unheldOf(made, new Map([['another', 'ties' as const]]))).toBe(null);
  });

  it('ties nothing within one element', () => {
    const { project, a } = document();
    expect(tie(project, word(a, 0, 3), word(a, 19, 30))).toBeNull();
    expect(project.adjustmentsOf(a)).toEqual([]);
  });

  it('is said to hold on the same page in both halves, and back', () => {
    const { project, a, b } = document();
    tie(project, word(a, 19, 30), word(b, 38, 43));
    sayHolds(project, ties(project, a, b)[0], 'same');
    const [now] = ties(project, a, b);
    expect(now.holds).toBe('same');
    expect(halvesNow(project, now).every((half) => half.said.pages === 'same')).toBe(true);
    sayHolds(project, now, 'facing');
    const [back] = ties(project, a, b);
    expect(back.holds).toBe('facing');
    expect(halvesNow(project, back).some((half) => 'pages' in half.said)).toBe(false);
  });

  it('is let go whole, by either half', () => {
    const { project, a, b } = document();
    tie(project, word(a, 19, 30), word(b, 38, 43));
    const [half] = project.adjustmentsOf(b);
    untie(project, tieWith(project, half));
    expect(project.adjustmentsOf(a)).toEqual([]);
    expect(project.adjustmentsOf(b)).toEqual([]);
  });

  it('whose other half is gone ties nothing', () => {
    const { project, a, b } = document();
    tie(project, word(a, 19, 30), word(b, 38, 43));
    const [other] = project.adjustmentsOf(b);
    project.letAdjustmentGo(b, other.id);
    const [left] = ties(project, a, b);
    expect(left.halves).toHaveLength(1);
    expect(isWhole(left)).toBe(false);
  });

  it('is found by a word it is at, and by the elements it is in', () => {
    const { project, a, b } = document();
    tie(project, word(a, 19, 30), word(b, 38, 43));
    const all = ties(project, a, b);
    expect(tiesAt(all, word(a, 22, 25))).toHaveLength(1);
    expect(tiesAt(all, word(a, 0, 3))).toHaveLength(0);
    expect(tiesAt(all, word(b, 38, 43))).toHaveLength(1);
    expect(tiesIn(all, new Set([b]))).toHaveLength(1);
    expect(tiesIn(all, new Set(['other']))).toHaveLength(0);
  });

  it('is listed by its two words, its own first, and where they stand', () => {
    const { project, a, b } = document();
    tie(project, word(a, 19, 30), word(b, 38, 43));
    const [half] = project.adjustmentsOf(b);
    expect(told({ project, called: {} }, half)).toEqual({
      what: 'Tie',
      words: 'court – δικαστήριον',
      said: 'On pages that face each other',
    });
    sayHolds(project, tieWith(project, half), 'same');
    const [now] = project.adjustmentsOf(a);
    expect(told({ project, called: {} }, now).said).toBe('On the same page');
  });
});

describe('the word that a way leads to', () => {
  const thing = {
    kind: 'text' as const,
    style: 'body',
    place: { element: 'a', steps: [{ block: 2 }] },
  };
  const way = (more: Partial<Way>): Way => ({
    page: 3,
    box: { name: 'text', nth: 0 },
    thing,
    ...more,
  });

  it('is the letters of a word in a text of the writer', () => {
    const word = { from: 4, to: 9, nth: 0 };
    expect(wordOf(way({ line: { from: 0, to: 40, nth: 0 }, word }))).toEqual({
      element: 'a',
      from: { steps: [{ block: 2 }], at: 4 },
      to: { steps: [{ block: 2 }], at: 9 },
    });
  });

  it('is none of a line, a space, a note that a citation made, or what the program made', () => {
    const line = { from: 0, to: 40, nth: 0 };
    expect(wordOf(way({ line }))).toBeNull();
    expect(wordOf(way({ line, space: { from: 9, to: 10, nth: 0 } }))).toBeNull();
    const word = { from: 4, to: 9, nth: 0 };
    expect(wordOf(way({ line, word, thing: { ...thing, kind: 'note', cited: 3 } }))).toBeNull();
    const made = { ...thing, place: { element: 'a', steps: [{ made: 'contents' }] } };
    expect(wordOf(way({ line, word, thing: made as never }))).toBeNull();
    expect(wordOf(null)).toBeNull();
  });
});

describe('the line of a tie', () => {
  const view = { x: 0, y: 0, width: 1000, height: 800 };

  it('leaves each word at the side that faces the other', () => {
    const left = { x: 100, y: 500, width: 60, height: 12 };
    const right = { x: 600, y: 300, width: 40, height: 12 };
    expect(ends(left, right)).toEqual([
      [160, 506],
      [600, 306],
    ]);
    expect(ends(right, left)).toEqual([
      [600, 306],
      [160, 506],
    ]);
    // One over the other: from the foot of the upper to the top of the lower.
    const under = { x: 110, y: 700, width: 30, height: 12 };
    expect(ends(left, under)).toEqual([
      [130, 512],
      [125, 700],
    ]);
  });

  it('is bowed between two words in view, with its mark on it', () => {
    const line = lineOf(
      { x: 100, y: 500, width: 60, height: 12 },
      { x: 600, y: 300, width: 40, height: 12 },
      view,
    )!;
    expect(line.path).toMatch(/^M 160 506 Q /);
    expect(line.cut).toBe(false);
    expect(line.mark[0]).toBeGreaterThan(160);
    expect(line.mark[0]).toBeLessThan(600);
  });

  it('goes to the edge of the view that the other word is beyond, its mark in the middle of what is seen', () => {
    const line = lineOf(
      { x: 100, y: 700, width: 60, height: 12 },
      { x: 110, y: 2000, width: 40, height: 12 },
      view,
    )!;
    expect(line.cut).toBe(true);
    const [, , y] = line.path.split(' ').map(Number).slice(-3);
    expect(line.path.startsWith('M ')).toBe(true);
    expect(y).toBeCloseTo(800);
    expect(line.mark[1]).toBeGreaterThan(712);
    expect(line.mark[1]).toBeLessThan(800);
  });

  it('is nowhere where none of it is in view', () => {
    expect(
      lineOf(
        { x: 100, y: 2000, width: 10, height: 10 },
        { x: 300, y: 3000, width: 10, height: 10 },
        view,
      ),
    ).toBeNull();
    expect(clipped([0, -10], [100, -20], view)).toBeNull();
    expect(clipped([10, 10], [20, 20], view)).toEqual([
      [10, 10],
      [20, 20],
    ]);
  });
});
