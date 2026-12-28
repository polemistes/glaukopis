import { describe, expect, it } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import { nameOf, namesOf } from './names';
import { namesIn as namesAmong, patternKept, patternShown } from './patterns';

const chapter: Numbering = { id: 'c', name: 'Chapter', numbers: 'places' };
const lines: Numbering = { id: 'l', numbers: 'lines' };
const more: Numbering = { id: 'm', numbers: 'lines' };

describe('what a numbering is called', () => {
  it('is its name, or what it numbers', () => {
    expect([chapter, lines].map(nameOf)).toEqual(['Chapter', 'Lines']);
  });

  it('is told apart from others with the same name', () => {
    const third: Numbering = { id: 't', name: 'lines (2)', numbers: 'places' };
    expect([...namesOf([lines, third, more, chapter])]).toEqual([
      ['l', 'Lines'],
      ['t', 'lines (2)'],
      ['m', 'Lines (3)'],
      ['c', 'Chapter'],
    ]);
  });
});

describe('the text of a number', () => {
  const kept = '%% %{c}:%n';
  const namesIn = (pattern: string, others: Numbering[], all = others) =>
    namesAmong(pattern, others, namesOf(all));

  it('is shown with the names of others, and kept with their ids', () => {
    const names = namesIn(kept, [chapter, lines]);
    expect(patternShown(kept, names)).toBe('%% %{Chapter}:%n');
    expect(patternKept('%% %{chapter }:%n', names)).toBe(kept);
    expect(patternKept('%{Lines}, %n', names)).toBe('%{l}, %n');
  });

  it('follows where another is called something else', () => {
    const names = namesIn(kept, [{ ...chapter, name: 'Book {I}' }]);
    // A bracket would end the name.
    expect(patternShown(kept, names)).toBe('%% %{Book (I)}:%n');
    expect(patternKept('%{Book (I)}', names)).toBe('%{c}');
  });

  it('names two of the same name each by its own', () => {
    const names = namesIn('%{m}', [lines, more]);
    expect(patternShown('%{m}', names)).toBe('%{Lines (2)}');
    expect(patternKept('%{Lines}%{Lines (2)}', names)).toBe('%{l}%{m}');
    // Also where the first of them is the one whose text it is.
    expect(patternShown('%{m}', namesIn('%{m}', [more], [lines, more]))).toBe('%{Lines (2)}');
  });

  it('keeps one that is gone as it is, and is not kept with a name that is that of none', () => {
    const names = namesIn('%{gone}, %n', [lines]);
    expect(patternShown('%{gone}, %n', names)).toBe('%{?}, %n');
    expect(patternKept('%{?} %n', names)).toBe('%{gone} %n');
    expect(patternKept('%{Verse} %n', names)).toBeNull();
    // What is no name is as it was typed.
    expect(patternKept('100%, %{ %n', names)).toBe('100%, %{ %n');
  });
});
