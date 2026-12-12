import { describe, expect, it } from 'vitest';
import { typeSaid } from './templates';

describe('what an element says of its type when one is chosen', () => {
  it('says the type chosen, where it is another than the document is without its word', () => {
    expect(typeSaid('novel', undefined, 'plain')).toBe('novel');
    expect(typeSaid('article', 'novel', 'plain')).toBe('article');
  });

  it('says nothing more where the type chosen is the usual, or that of the element over it', () => {
    expect(typeSaid('plain', 'novel', 'plain')).toBeUndefined();
    expect(typeSaid('book', 'article', 'book')).toBeUndefined();
  });

  it('writes nothing where the element says so already', () => {
    expect(typeSaid('novel', 'novel', 'plain')).toBeNull();
    expect(typeSaid('plain', undefined, 'plain')).toBeNull();
  });
});
