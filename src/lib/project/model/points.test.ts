import { expect, it } from 'vitest';
import said from '../../../../tests/points-of-lists.json';
import { KINDS } from '$lib/document/typed';
import { PointsCounted, signOf } from './points';

// The pages are held to the same (`crates/pages/src/read/reading_tests.rs`).
it('the points of a list have the numbers that they have on the pages', () => {
  for (const { of, text, numbers } of said) {
    const points = new PointsCounted(KINDS);
    const counted = text.map(([kind, indent, more]) => {
      const { isNew = false, given = '' } = (more ?? {}) as { isNew?: boolean; given?: string };
      const point = points.next({ kind: kind as string, indent: indent as number, isNew, given });
      return point?.sort === 'number' ? signOf(point).replace(/\.$/, '') : null;
    });
    expect(counted, of).toEqual(numbers);
  }
});

it('a kind of the writer’s own is counted with those of what it is based on', () => {
  const points = new PointsCounted([{ id: 'step', basedOn: 'numbered' }]);
  const next = (kind: string) => signOf(points.next({ kind, indent: 0, isNew: false, given: '' })!);
  expect([next('numbered'), next('step'), next('numbered')]).toEqual(['1.', '2.', '3.']);
});

it('a point has the sign that the design has for its kind, at its depth or the last over that', () => {
  const own = [
    { id: 'step', basedOn: 'numbered' },
    { id: 'star', basedOn: 'item' },
    { id: 'errand', basedOn: 'todo' },
  ];
  const kinds = {
    step: {
      signs: [
        { before: '(', form: 'I', after: ')' },
        { before: '', form: 'a', after: ')' },
      ],
    },
    star: { signs: [{ before: '*' }] },
  };
  const at = (kind: string, indent = 0) => {
    const given = kind === 'step' ? '4' : '';
    const point = new PointsCounted(own).next({ kind, indent, isNew: false, given })!;
    return signOf(point, kinds);
  };
  expect([at('step'), at('step', 1), at('step', 5)]).toEqual(['(IV)', 'd)', 'd)']);
  expect([at('star'), at('star', 3), at('errand')]).toEqual(['*', '*', '']);
  // One that the design is not told of has those of the plain one.
  expect([at('item'), at('item', 1), at('item', 2), at('numbered', 1)]).toEqual([
    '•',
    '–',
    '–',
    'a.',
  ]);
});
