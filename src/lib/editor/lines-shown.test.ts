import { expect, it } from 'vitest';
import { designShown } from '$lib/api/contract.generated';
import { POINT_KINDS } from '$lib/project/model/families';
import { signOf } from '$lib/project/model/points';
import { linesShown, PLAIN_GAPS } from './lines-shown';

it('lines are set in, and what is beside them stands, as the core tells of the plain design until the design has been told', () => {
  const { kinds, ...lines } = linesShown(designShown);
  expect(linesShown(undefined)).toEqual(lines);
  expect(designShown.verse).toMatchObject(PLAIN_GAPS);
  // So with what stands before the points of lists.
  for (const [sort, deep] of [0, 1, 2, 3].flatMap((n) => [
    ['sign', n] as const,
    ['number', n] as const,
  ])) {
    const kind = POINT_KINDS[sort];
    const point = { kind, sort, deep, n: 4 };
    expect(signOf(point, kinds), `${sort} ${deep}`).toBe(signOf(point));
    expect(kinds?.[kind].signs?.length).toBeGreaterThan(1);
  }
});
