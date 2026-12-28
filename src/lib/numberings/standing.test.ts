import { describe, expect, it } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import { PROJECT } from '$lib/project/model/types';
import { numbersOfTexts } from './counted.svelte';
import { besideText } from './standing';
import { projectOf, verse } from './testing';

const beside = (numberings: Numbering[], annotations: 'left' | 'right' | null = null) => {
  const { p, ids } = projectOf([verse('a', 'b')]);
  p.addNumberings(PROJECT, numberings);
  return besideText(numbersOfTexts(p, PROJECT).texts.get(ids[0]), annotations);
};
const L: Numbering = { id: 'L', numbers: 'lines' };
const S: Numbering = { id: 'S', numbers: 'paragraphs', text: 'Stanza %n' };

describe('the numbers beside a text', () => {
  it('have each a room of their own, one outside the other in the order of the numberings', () => {
    const { style, sides, outmost } = beside([
      L,
      S,
      { ...L, id: 'R', position: 'outer', distance: 20 },
    ]);
    expect([sides, outmost]).toEqual(['left right', 1]);
    expect(style.split('; ')).toEqual([
      '--n0-left: var(--numbers-gap, 0.25cm)',
      '--n1-left: max(var(--numbers-gap, 0.25cm), calc(var(--n0-left) + 3 * var(--number-sign)))',
      '--numbers-left: calc(var(--n1-left) + 8 * var(--number-sign))',
      '--n2-right: 20pt',
      '--numbers-right: calc(var(--n2-right) + 2 * var(--number-sign))',
    ]);
  });

  it('stand in no margin where they stand in the text, but where one that is not printed is pointed at', () => {
    expect(beside([{ ...S, position: 'above' }]).sides).toBe('');
    expect(beside([{ ...L, position: 'text' }]).sides).toBe('left');
    expect(beside([]).sides).toBeUndefined();
    expect(beside([{ ...L, numbers: 'page-lines' }]).sides).toBeUndefined();
  });

  it('have the annotations across from them, where the design does not say', () => {
    const right: Numbering = { ...L, position: 'right' };
    expect(
      [[], [L], [right], [L, { ...right, id: 'R' }]].map((of) => beside(of).annotations),
    ).toEqual(['right', 'right', 'left', 'right']);
    expect(beside([L], 'left').annotations).toBe('left');
  });
});
