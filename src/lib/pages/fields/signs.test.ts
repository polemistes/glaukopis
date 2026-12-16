import { describe, expect, it } from 'vitest';
import { signSaid, signsOffered, signTold } from './signs';

const words = { chapter: 'Kapittel', figure: 'Figur', figures: 'Figurer' };

describe('a sign', () => {
  it('is shown with the words of the document', () => {
    expect(signTold('@chapter I', words)).toBe('Kapittel I');
    expect(signTold('@figure 1.1.', words)).toBe('Figur 1.1.');
    expect(signTold('•')).toBe('•');
    // One that is not known is shown as it is said.
    expect(signTold('@table 1', words)).toBe('@table 1');
    expect(signTold('@toString 1', words)).toBe('@toString 1');
  });

  it('is kept as it is typed, and as it was where nothing was changed in what was shown', () => {
    // A word of the document typed is never read back to its name.
    expect(signSaid(' Kapittel I ', '@chapter 1', words)).toBe('Kapittel I');
    expect(signSaid('Chapter 2', '', words)).toBe('Chapter 2');
    // What was shown, written again as it was, stays by its name and follows the language.
    expect(signSaid('Kapittel I', '@chapter I', words)).toBe('@chapter I');
    expect(signSaid('@chapter I', '', words)).toBe('@chapter I');
    expect(signSaid('')).toBe('');
  });

  it('is offered with each of the words that are given', () => {
    expect(signsOffered()).toContain('•');
    expect(signsOffered({ chapter: 'Chapter' }).slice(-2)).toEqual(['@chapter 1', '@chapter I']);
  });
});
