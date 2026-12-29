import { describe, expect, it } from 'vitest';
import { nameTold } from './design-names';

const types = import.meta.glob<object>('/resources/templates/*.json', {
  import: 'default',
  eager: true,
});

/** The names that a type gives its colours and its fonts, in its design and in every choice of it. */
function namesIn(value: unknown): string[] {
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, of]) =>
    ['colours', 'fonts'].includes(key) && of && !Array.isArray(of)
      ? Object.keys(of as object)
      : namesIn(of),
  );
}

describe('the names of colours and fonts', () => {
  it('are words of the window for all that the document types bring', () => {
    const names = [...new Set(Object.values(types).flatMap(namesIn))];
    expect(names).toEqual(expect.arrayContaining(['accent', 'ink', 'sans']));
    expect(names.filter((name) => nameTold(name) === name)).toEqual([]);
  });

  it('are as the writer gave them where they are of their own', () => {
    expect(nameTold('sea-green')).toBe('sea-green');
  });
});
