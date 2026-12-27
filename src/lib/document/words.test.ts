import { describe, expect, it } from 'vitest';
import said from '../../../tests/named-words.json';
import { inLanguage, namesIn, withNames } from './words';

describe('a word after @', () => {
  // The pages are held to the same (`crates/pages/src/read/counting.rs`).
  it('is one of the document, or stays as it was written', () => {
    for (const [written, language, comesTo] of said) {
      // What is counted is written by the pages alone: here it is as the example has it.
      expect(inLanguage(written, language), `${written} in ${language}`).toBe(comesTo);
      expect(withNames(written, namesIn(written, language))).toBe(comesTo);
    }
  });
});
