import { describe, expect, it } from 'vitest';
import { selectionAfter, selectionHow } from './selecting';

const none = { shiftKey: false, ctrlKey: false, metaKey: false };
const shift = { ...none, shiftKey: true };
const ctrl = { ...none, ctrlKey: true };

describe('what is selected once one is pressed', () => {
  const order = ['a', 'b', 'c', 'd', 'e', 'f'];

  it('is the one pressed alone, whatever was selected', () => {
    expect(selectionAfter(['a', 'c'], order, 'e', 'c', 'one')).toEqual(['e']);
    expect(selectionAfter([], order, 'e', null, 'one')).toEqual(['e']);
  });

  it('adds the one pressed, or takes it away where it is selected, and keeps the order they were selected in', () => {
    expect(selectionAfter(['d', 'a'], order, 'c', 'a', 'toggle')).toEqual(['d', 'a', 'c']);
    expect(selectionAfter(['d', 'a', 'c'], order, 'a', 'c', 'toggle')).toEqual(['d', 'c']);
    expect(selectionAfter(['b'], order, 'b', 'b', 'toggle')).toEqual([]);
  });

  it('is every one from the one pressed last to this, in the order they stand, ending with this', () => {
    expect(selectionAfter(['b'], order, 'e', 'b', 'range')).toEqual(['b', 'c', 'd', 'e']);
    expect(selectionAfter(['e'], order, 'b', 'e', 'range')).toEqual(['e', 'd', 'c', 'b']);
    expect(selectionAfter(['c'], order, 'c', 'c', 'range')).toEqual(['c']);
  });

  it('takes a range in place of what was selected, whether it was one or many', () => {
    expect(selectionAfter(['a', 'f'], order, 'd', 'c', 'range')).toEqual(['c', 'd']);
  });

  it('takes among things of two kinds alike, in the order given, and by the order of a list that is only part of it', () => {
    const mixed = ['stack1', 'x', 'stack2', 'y'];
    expect(selectionAfter(['stack1'], mixed, 'stack2', 'stack1', 'range')).toEqual([
      'stack1',
      'x',
      'stack2',
    ]);
    // What stands in no list that is shown is not in a range.
    expect(selectionAfter(['b'], ['a', 'c', 'd'], 'd', 'b', 'range')).toEqual(['d']);
  });

  it('is the one pressed alone where a range cannot be taken: nothing pressed last, or not in the order', () => {
    expect(selectionAfter([], order, 'd', null, 'range')).toEqual(['d']);
    expect(selectionAfter(['z'], order, 'd', 'z', 'range')).toEqual(['d']);
    expect(selectionAfter(['a'], order, 'zz', 'a', 'range')).toEqual(['zz']);
  });

  it('is told by the keys held: Shift a range, Ctrl or Cmd one added or taken away, none one alone', () => {
    expect(selectionHow(none)).toBe('one');
    expect(selectionHow(shift)).toBe('range');
    expect(selectionHow(ctrl)).toBe('toggle');
    expect(selectionHow({ ...none, metaKey: true })).toBe('toggle');
    expect(selectionHow({ ...shift, ctrlKey: true })).toBe('range');
  });
});
