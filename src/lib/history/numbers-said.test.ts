import { expect, it } from 'vitest';
import { lineSaid, placeSaid } from './numbers-said';

it('what was said by hand of a number is told in words, in each numbering of a line', () => {
  expect(placeSaid(null)).toBe('');
  expect(placeSaid({ number: '17a', position: 'outer' })).toBe('17a, outer margin');
  expect(
    lineSaid({ L: { number: '312', shown: false }, M: { again: true }, N: { joined: true } }),
  ).toBe('312, not shown; begins again; part of the one before');
});
