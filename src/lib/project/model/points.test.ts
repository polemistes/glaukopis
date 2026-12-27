import { expect, it } from 'vitest';
import said from '../../../../tests/points-of-lists.json';
import { PointsCounted } from './points';

// The pages are held to the same (`crates/pages/src/read/reading_tests.rs`).
it('the points of a list have the numbers that they have on the pages', () => {
  for (const { of, text, numbers } of said) {
    const points = new PointsCounted();
    const counted = text.map(([kind, indent, more]) => {
      const { isNew = false, given = '' } = (more ?? {}) as { isNew?: boolean; given?: string };
      return points.next({ kind: kind as string, indent: indent as number, isNew, given });
    });
    expect(counted, of).toEqual(numbers);
  }
});

it('a kind of the writer’s own is counted with those of what it is based on', () => {
  const points = new PointsCounted([{ id: 'step', basedOn: 'numbered' }]);
  const next = (kind: string) => points.next({ kind, indent: 0, isNew: false, given: '' });
  expect([next('numbered'), next('step'), next('numbered')]).toEqual(['1', '2', '3']);
});
