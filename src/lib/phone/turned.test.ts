import { describe, expect, it } from 'vitest';
import { edgeOf } from './turned';

describe('the edge that is the phone’s bottom when upright', () => {
  it('is below where the screen is higher than wide, whatever the screen says', () => {
    expect(edgeOf(false, { type: 'portrait-primary', angle: 0 })).toBe('below');
    expect(edgeOf(false, { type: 'landscape-primary', angle: 90 })).toBe('below');
  });

  it('is at the right where the phone was turned to the left, and at the left where it was turned to the right', () => {
    expect(edgeOf(true, { type: 'landscape-primary', angle: 90 })).toBe('right');
    expect(edgeOf(true, { type: 'landscape-secondary', angle: 270 })).toBe('left');
  });

  it('goes by the angle where the screen says no type, and is at the right where it says nothing', () => {
    expect(edgeOf(true, { angle: 270 })).toBe('left');
    expect(edgeOf(true, { angle: 90 })).toBe('right');
    expect(edgeOf(true, null)).toBe('right');
  });
});
