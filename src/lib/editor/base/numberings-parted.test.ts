import { expect, it } from 'vitest';
import type { NumberingsTurned } from '$lib/api/numberings';
import { numberingsParted } from './numberings-parted';

const both: NumberingsTurned = { L: { from: true, after: false }, S: { from: false } };

it('what is said from a paragraph on stays with its first letter, and what is said for after it with its last', () => {
  const [from, after] = [{ L: { from: true }, S: { from: false } }, { L: { after: false } }];
  expect(numberingsParted(both, false, false)).toEqual([from, after]);
  // An empty paragraph is left before it, or comes after it.
  expect(numberingsParted(both, true, false)).toEqual([null, both]);
  expect(numberingsParted(both, false, true)).toEqual([both, null]);
});

it('at a paragraph with no words, or with nothing said, the new one after it has nothing', () => {
  expect(numberingsParted(both, true, true)).toEqual([both, null]);
  expect(numberingsParted(null, false, false)).toEqual([null, null]);
});
