import { describe, expect, it } from 'vitest';
import { readingOrder } from './places';

describe('the order cards on a surface are read in', () => {
  it('reads cards top to bottom, then left to right, a line holding the cards near its first, then the strip', () => {
    const snippets = [
      { id: 'strip1', at: null },
      { id: 'right', at: { x: 400, y: 110 } },
      { id: 'below', at: { x: 0, y: 400 } },
      { id: 'left', at: { x: 10, y: 130 } },
      { id: 'top', at: { x: 900, y: 0 } },
      { id: 'strip2', at: null },
    ];
    expect(readingOrder(snippets)).toEqual(['top', 'left', 'right', 'below', 'strip1', 'strip2']);
  });
});
