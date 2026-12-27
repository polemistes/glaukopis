import { describe, expect, it } from 'vitest';
import { sentenceCase } from './sentence-case';

describe('an English title in small letters', () => {
  it('keeps the capital of its first word and of the first after a colon, and what stands in braces', () => {
    expect(
      sentenceCase('The Best of the {Achaeans}: Concepts of the Hero in {Archaic {G}reek} Poetry'),
    ).toBe('The best of the {Achaeans}: Concepts of the hero in {Archaic {G}reek} poetry');
    expect(sentenceCase('“Who Wrote Homer?” An Essay on Twentieth-Century Doubts')).toBe(
      '“Who wrote homer?” An essay on twentieth-century doubts',
    );
  });

  it('leaves what did not get its capital from the title: abbreviations, a capital within a word, I', () => {
    expect(sentenceCase('What I Saw in the USA with McLuhan’s Friends, Volume II')).toBe(
      'What I saw in the USA with McLuhan’s friends, volume II',
    );
    expect(sentenceCase('Vitamin C and a Plan B for a Friend of J. S. Bach')).toBe(
      'Vitamin C and a plan B for a friend of J. S. bach',
    );
  });

  it('is made of a title that is all in capitals too, and is the same made twice', () => {
    const once = sentenceCase('THE WRATH OF ACHILLES: A STUDY');
    expect(once).toBe('The wrath of achilles: A study');
    expect(sentenceCase(once)).toBe(once);
    expect(sentenceCase('')).toBe('');
    expect(sentenceCase('The {Open Brace and After')).toBe('The {Open Brace and After');
  });
});
