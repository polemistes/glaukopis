import { describe, expect, it } from 'vitest';
import { atLeft, facedBy, opens } from './sides';

describe('the sides of the spine', () => {
  const first = (sides: Parameters<typeof atLeft>[1]) => ({
    left: atLeft(1, sides),
    opens: opens(1, sides),
    faces: [1, 2, 3].map((n) => facedBy(n, sides, 3)),
  });

  it('are asked as the core has them', () => {
    const single = false;
    expect(first({ single })).toEqual({ left: false, opens: false, faces: [null, 3, 2] });
    expect(first({ single, firstLeft: true })).toEqual({
      left: true,
      opens: true,
      faces: [2, 1, null],
    });
    expect(first({ single, boundRight: true })).toEqual({
      left: false,
      opens: true,
      faces: [2, 1, null],
    });
    expect(first({ single, firstLeft: true, boundRight: true })).toEqual({
      left: true,
      opens: false,
      faces: [null, 3, 2],
    });
    expect(first({ single: true })).toEqual({
      left: false,
      opens: false,
      faces: [null, null, null],
    });
  });
});
