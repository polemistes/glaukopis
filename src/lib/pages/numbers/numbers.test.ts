import { describe, expect, it } from 'vitest';
import { numbersOf, written } from './numbers';

describe('the numbers of pages', () => {
  it('are written by an example as the core writes them: the last number is the one', () => {
    expect([written('1', 7), written('i', 7), written('I', 14), written('a', 28)]).toEqual([
      '7',
      'vii',
      'XIV',
      'bb',
    ]);
    expect(written('A-1', 7)).toBe('A-7');
    expect(written('– 1 –', 3)).toBe('– 3 –');
  });

  it('are what is said of them, and nothing else', () => {
    expect(numbersOf({ shown: false, written: ' ', from: 3, holds: 'in' })).toEqual({
      shown: false,
      from: 3,
    });
  });
});
