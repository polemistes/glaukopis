import { describe, expect, it } from 'vitest';
import {
  APART,
  CARD_NAME,
  CARD_WIDTH,
  cardHeight,
  cardWidth,
  inLines,
  PICTURE_HIGH,
  PICTURE_INSET,
  pictureCardSize,
} from './layout';

describe('a card that is a picture', () => {
  const sides = 2 * PICTURE_INSET;

  it('is as high as its picture is at its width, with its name, and nothing more', () => {
    // Twice as wide as high: the usual width, and as high as that makes the picture.
    expect(pictureCardSize(null, { ratio: 2, named: false })).toEqual({
      width: CARD_WIDTH,
      height: sides + (CARD_WIDTH - sides) / 2,
    });
    // With a name over it.
    expect(pictureCardSize(null, { ratio: 2, named: true })).toEqual({
      width: CARD_WIDTH,
      height: CARD_NAME + sides + (CARD_WIDTH - sides) / 2,
    });
    // Higher than wide: narrower, so that the picture is no higher than the most a picture is.
    expect(pictureCardSize(null, { ratio: 0.75, named: false })).toEqual({
      width: PICTURE_HIGH * 0.75 + sides,
      height: PICTURE_HIGH + sides,
    });
    // Smaller of itself than the usual card: no wider than it is.
    expect(pictureCardSize(null, { ratio: 2, wide: 180, named: false })).toEqual({
      width: 180 + sides,
      height: 90 + sides,
    });
    // Never narrower than a card may be, however narrow the picture.
    expect(pictureCardSize(null, { ratio: 0.25, named: false })).toEqual({
      width: 160,
      height: sides + (160 - sides) / 0.25,
    });
  });

  it('is as wide as the writer made it, and as high as that makes the picture', () => {
    // The height follows, whatever height is kept.
    expect(pictureCardSize({ width: 400, height: 999 }, { ratio: 2, named: false })).toEqual({
      width: 400,
      height: sides + (400 - sides) / 2,
    });
    // A height of the writer's and no width: as wide as the height makes it.
    expect(pictureCardSize({ width: null, height: 108 }, { ratio: 2, named: false })).toEqual({
      width: 208,
      height: 108,
    });
  });
});

describe('the size a card may be made', () => {
  it('is a whole number between the least and the most', () => {
    expect(cardWidth(300.4)).toBe(300);
    expect(cardWidth(20)).toBe(160);
    expect(cardWidth(9000)).toBe(1600);
    expect(cardHeight(20)).toBe(56);
    expect(cardHeight(9000)).toBe(2400);
  });
});

describe('what is laid in lines', () => {
  it('lies from a point, left to right, a new line after so many, under the highest of the line before', () => {
    const size = { width: 100, height: 50 };
    expect(inLines({ x: 10, y: 20 }, [size, { width: 100, height: 80 }, size], 2)).toEqual([
      { x: 10, y: 20 },
      { x: 10 + 100 + APART, y: 20 },
      { x: 10, y: 20 + 80 + APART },
    ]);
  });
});
