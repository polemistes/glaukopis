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

  it('is read back to the names of those words', () => {
    expect(signSaid(' Kapittel I ', words)).toBe('@chapter I');
    expect(signSaid('Figurer 1 og Figur 2', words)).toBe('@figures 1 og @figure 2');
    expect(signSaid('@chapter I', words)).toBe('@chapter I');
    expect(signSaid('Kapittelet I', words)).toBe('Kapittelet I');
    expect(signSaid('Underkapittel 1', { chapter: 'kapittel' })).toBe('Underkapittel 1');
    expect(signSaid('§ 1.1', words)).toBe('§ 1.1');
    expect(signSaid('')).toBe('');
  });

  it('is offered with each of the words that are given', () => {
    expect(signsOffered()).toContain('•');
    expect(signsOffered({ chapter: 'Chapter' }).slice(-2)).toEqual(['@chapter 1', '@chapter I']);
  });
});
