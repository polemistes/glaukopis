import { afterEach, describe, expect, it } from 'vitest';
import { languages, load } from '$lib/i18n';
import { Project } from '$lib/project/model/project.svelte';
import { cleanType } from '$lib/project/model/changing/held-types';
import { PROJECT } from '$lib/project/model/types';
import { comesTo, comesToWords } from './comes-to';

function novel(divisions: unknown[]) {
  const p = new Project(null);
  p.begin('The sea');
  const type = cleanType({ id: 'novel', name: 'Novel' })!;
  p.holdType(PROJECT, { type, design: { divisions } as never });
  return p;
}
const BOTH = [{ name: 'part', said: true }, 'chapter'];
const told = {
  divisions: { a: 'chapter', b: 'chapter', c: 'Canto' },
  divided: ['part', 'chapter'],
};

describe('how many of each division a document comes to', () => {
  afterEach(() => {
    languages.current = 'en';
  });

  it('is as the core has told, from the outermost in, with those there are none of', () => {
    expect(comesTo(novel(BOTH), PROJECT, told)).toEqual([
      { name: 'part', word: 'Part', count: 0 },
      { name: 'chapter', word: 'Chapter', count: 2 },
    ]);
  });

  it('is nothing of a document that is divided into nothing, and waits while another type is told of', () => {
    expect(comesTo(novel([]), PROJECT, told)).toEqual([]);
    expect(comesTo(novel([...BOTH, 'section']), PROJECT, told)).toBeUndefined();
    expect(comesTo(novel(BOTH), PROJECT, { divisions: {} })).toBeUndefined();
  });

  it('is said in plain words, and by the word of the document where it has a language or a word of its own', async () => {
    const say = (name: string, word: string, count: number, language?: string) =>
      comesToWords({ name, word, count }, language).replace(/[\u2068\u2069]/g, '');
    expect([0, 1, 12].map((n) => say('chapter', 'Chapter', n, 'en-GB'))).toEqual([
      'No chapters',
      '1 chapter',
      '12 chapters',
    ]);
    expect(say('part', 'Part', 0)).toBe('No parts');
    expect(say('Canto', 'Canto', 3)).toBe('Canto: 3');
    expect(say('chapter', 'Kapittel', 12, 'nb')).toBe('Kapittel: 12');
    await load('nb');
    languages.current = 'nb';
    expect(say('chapter', 'Kapittel', 12, 'nb-NO')).toBe('12 kapitler');
    expect(say('chapter', 'Chapter', 12)).toBe('Chapter: 12');
  });
});
