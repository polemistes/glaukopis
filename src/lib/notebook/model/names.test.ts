import { describe, expect, it } from 'vitest';
import { nameFor, nameOrder, Names } from './names';

describe('the names of snippets', () => {
  it('is the time to the second in the time of this device, after what names begin with', () => {
    const at = new Date(2026, 10, 24, 14, 32, 7, 950);
    expect(nameFor(at)).toBe('2026-11-24 14:32:07');
    expect(nameFor(at, 'Phone')).toBe('Phone 2026-11-24 14:32:07');
    expect(nameFor(at, '  Book   one ')).toBe('Book one 2026-11-24 14:32:07');
    // Read from the document as text: with its zone a moment, without one a time of this device.
    expect(nameFor(at.toISOString())).toBe('2026-11-24 14:32:07');
    expect(nameFor('2026-11-15T08:03:02')).toBe('2026-11-15 08:03:02');
  });

  it('is only what names begin with for a time that is none', () => {
    expect(nameFor('')).toBe('');
    expect(nameFor('not a time', 'Phone')).toBe('Phone');
  });

  it('numbers a name that is there already, the first free number from two', () => {
    const names = new Names();
    expect(names.free('2026-11-24 14:32:07')).toBe('2026-11-24 14:32:07');
    names.change(null, '2026-11-24 14:32:07');
    expect(names.free('2026-11-24 14:32:07')).toBe('2026-11-24 14:32:07 2');
    names.change(null, '2026-11-24 14:32:07 2');
    names.change(null, '2026-11-24 14:32:07 2');
    expect(names.free('2026-11-24 14:32:07')).toBe('2026-11-24 14:32:07 3');
    // Two had it: one renamed, it is still had.
    names.change('2026-11-24 14:32:07 2', 'Owl');
    expect(names.has('2026-11-24 14:32:07 2')).toBe(true);
    names.change('2026-11-24 14:32:07 2', null);
    expect(names.free('2026-11-24 14:32:07')).toBe('2026-11-24 14:32:07 2');
    expect(names.has('Owl')).toBe(true);
    names.clear();
    expect(names.has('Owl')).toBe(false);
  });

  it('sorts the numbers in names as numbers', () => {
    const list = [
      '2026-11-24 14:32:07 10',
      '2026-11-24 14:32:07 2',
      '2026-11-24 14:32:07',
      '2026-11-24 09:00:00',
      'Page 9',
      'Page 10',
    ];
    expect([...list].sort(nameOrder.compare)).toEqual([
      '2026-11-24 09:00:00',
      '2026-11-24 14:32:07',
      '2026-11-24 14:32:07 2',
      '2026-11-24 14:32:07 10',
      'Page 9',
      'Page 10',
    ]);
  });
});
