import { describe, expect, it } from 'vitest';
import { wholeOf } from './picking';

describe('where an image stands in its room', () => {
  const room = { x: 10, y: 20, width: 100, height: 50 };
  const as = { fit: 'fill', showX: 0.5, showY: 0.5, enlarged: 1 } as const;

  it('fills it, with what is too much of it past it, or is whole within it', () => {
    expect(wholeOf(room, 1, as)).toEqual({ x: 10, y: -5, width: 100, height: 100 });
    expect(wholeOf(room, 1, { ...as, showY: 0 })).toMatchObject({ y: 20, height: 100 });
    expect(wholeOf(room, 1, { ...as, fit: 'whole' })).toEqual({
      ...{ x: 35, y: 20 },
      width: 50,
      height: 50,
    });
    expect(wholeOf(room, 0.5, as)).toEqual(room);
  });

  it('is larger where it is enlarged, seen at the side that is said', () => {
    const at = { ...as, enlarged: 2, showX: 1 };
    expect(wholeOf(room, 0.5, at)).toEqual({ x: -90, y: -5, width: 200, height: 100 });
  });
});
