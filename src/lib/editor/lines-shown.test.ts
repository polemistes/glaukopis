import { expect, it } from 'vitest';
import { designShown } from '$lib/api/contract.generated';
import { signOf } from '$lib/project/model/points';
import { linesShown, PLAIN_GAPS } from './lines-shown';

it('lines are set in, and what is beside them stands, as the core tells of the plain design until the design has been told', () => {
  const { kinds, ...lines } = linesShown(designShown);
  expect(linesShown(undefined)).toEqual(lines);
  expect(designShown.verse).toMatchObject(PLAIN_GAPS);
  // So with what stands before the points of lists.
  for (const [sort, deep] of [0, 1, 2, 3].flatMap((n) => [
    ['item', n] as const,
    ['numbered', n] as const,
  ])) {
    const point = { kind: sort, sort, deep, n: 4 };
    expect(signOf(point, kinds), `${sort} ${deep}`).toBe(signOf(point));
    expect(kinds?.[sort].signs?.length).toBeGreaterThan(1);
  }
});
