import { describe, expect, it } from 'vitest';
import { CARD_FOOT, CARD_NAME, PICTURE_INSET } from './layout';
import { sizedBy } from './sizing';

describe('the size of what is dragged by an edge', () => {
  const from = { width: 240, height: 150 };

  it('is wider by the right edge, higher by the lower edge, both by the corner', () => {
    expect(sizedBy(from, 'right', 60, 99)).toEqual({ width: 300, height: 150 });
    expect(sizedBy(from, 'bottom', 99, 50)).toEqual({ width: 240, height: 200 });
    expect(sizedBy(from, 'corner', 60, 50)).toEqual({ width: 300, height: 200 });
  });

  it('keeps a picture in its proportions, whichever edge is dragged', () => {
    // A picture twice as wide as it is high, with a name over it.
    const wide = sizedBy(from, 'right', 160, 0, { ratio: 2, named: true });
    expect(wide).toEqual({ width: 400, height: CARD_NAME + 2 * PICTURE_INSET + (400 - 8) / 2 });
    const high = sizedBy(from, 'bottom', 0, 100, { ratio: 2 });
    expect(high.height).toBe(Math.round(2 * PICTURE_INSET + (high.width - 8) / 2));
  });

  it('keeps a picture in its proportions over the line of where it is kept', () => {
    const footed = sizedBy(from, 'right', 160, 0, { ratio: 2, footed: true });
    expect(footed).toEqual({ width: 400, height: CARD_FOOT + 2 * PICTURE_INSET + (400 - 8) / 2 });
  });
});
