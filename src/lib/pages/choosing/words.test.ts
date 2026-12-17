import { describe, expect, it } from 'vitest';

/** The types that come with Glaukopis, as their files have them. */
const types = import.meta.glob('/resources/templates/*.json', {
  import: 'default',
  eager: true,
}) as Record<string, { id: string; choices?: { id: string; options: { id: string }[] }[] }>;

/** The words of the choices of types, by language. */
const words = import.meta.glob('/locales/*/type.ftl', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const names = (tag: string): Set<string> => {
  const text = words[`/locales/${tag}/type.ftl`] ?? '';
  return new Set(
    text
      .split('\n')
      .filter((line) => /^[a-z]/.test(line) && line.includes('='))
      .map((line) => line.slice(0, line.indexOf('=')).trim()),
  );
};

describe('the choices that the types name for themselves', () => {
  it('have their words, and those of every option, in English and in Bokmål', () => {
    const named = Object.values(types).filter((t) => t.choices?.length);
    expect(named.map((t) => t.id).sort()).toEqual([
      'article',
      'book',
      'book-cover',
      'leaflet',
      'letter',
      'magazine',
      'manuscript',
      'non-fiction',
      'novel',
      'novel-manuscript',
      'paper',
      'picture-book',
      'play',
      'poems',
      'poster',
      'presentation',
      'report',
      'screenplay',
      'short-story',
      'textbook',
      'thesis',
    ]);
    for (const tag of ['en', 'nb']) {
      const there = names(tag);
      for (const type of named)
        for (const choice of type.choices ?? []) {
          expect(there.has(`type-choice-${choice.id}`), `${tag}: ${type.id} ${choice.id}`).toBe(
            true,
          );
          for (const option of choice.options)
            expect(
              there.has(`type-choice-${choice.id}-${option.id}`),
              `${tag}: ${type.id} ${choice.id} ${option.id}`,
            ).toBe(true);
        }
    }
  });
});
