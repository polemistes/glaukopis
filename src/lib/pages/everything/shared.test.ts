import { describe, expect, it } from 'vitest';
import type { Dial } from '../adjusting';
import type { Group } from './groups';
import { sharedBy, withPart } from './shared';

const dial = (id: string, value: unknown, more: Partial<Dial> = {}) =>
  ({ id, value, here: [id], paths: [id], ...more }) as Dial;
const group = (id: string, dials: Dial[], told = id): Group => ({ id, name: id, dials, told });

describe('what several boxes have together', () => {
  it('is what each of them has, in the order of the first, and nothing where they are not alike', () => {
    const text = [
      group('', [dial('boxWidth', 100), dial('columns', 2)]),
      group('places', [dial('fromTop', 10), dial('turn', 0)]),
      group('columns', [dial('columns', 2), dial('widths', [2, 1])]),
    ];
    const line = [
      group('', [dial('border', '#000000'), dial('boxWidth', 100)]),
      group('places', [dial('turn', 0), dial('fromTop', 30)]),
    ];
    const [first, places, ...more] = sharedBy([text, line]);
    // A line has no columns.
    expect(more).toEqual([]);
    expect(first.dials).toEqual([dial('boxWidth', 100)]);
    expect(places.dials.map(({ id, value, mixed }) => [id, value, mixed])).toEqual([
      ['fromTop', null, true],
      ['turn', 0, undefined],
    ]);
    // What a closed group says it is set to is not of all of them.
    expect([first.told, places.told]).toEqual(['', '']);
    expect(sharedBy([text, text]).map(({ told }) => told)).toEqual(['', 'places', 'columns']);
    expect(sharedBy([])).toEqual([]);
  });

  it('is nothing that is of a box on all its pages, or of a text in all its boxes, or nothing to one of them', () => {
    const has = (more: Partial<Dial>) =>
      sharedBy([[group('', [dial('one', 1, more)])], [group('', [dial('one', 1)])]]).length;
    expect(has({})).toBe(1);
    expect([has({ here: [] }), has({ ofAll: true }), has({ ofText: ['one'] })]).toEqual([0, 0, 0]);
    expect(has({ off: true })).toBe(0);
  });

  it('has the widths of columns only where there are as many in each', () => {
    const of = (columns: number, widths: number[]) => [
      group('columns', [dial('columns', columns), dial('widths', widths)]),
    ];
    const ids = (all: Group[][]) => sharedBy(all).flatMap(({ dials }) => dials.map(({ id }) => id));
    expect(ids([of(2, [2, 1]), of(2, [])])).toEqual(['columns', 'widths']);
    expect(ids([of(2, []), of(3, [])])).toEqual(['columns']);
  });

  it('is said of a line by the part that was given, and as each has it for the rest', () => {
    const edge = dial('borderAtTop', { width: 1, colour: '#111111', named: null }, { of: 'edge' });
    expect(withPart(edge, { width: 3 })).toEqual({ width: 3, colour: '#111111', named: null });
    expect(withPart(dial('fromTop', 4), 9)).toBe(9);
  });
});
