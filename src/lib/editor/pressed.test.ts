import { describe, expect, it } from 'vitest';
import { pressedNow, pressedOn } from './pressed';

describe('where a text was pressed', () => {
  it('is the same place in the text when that has come higher in the window meanwhile', () => {
    const text = document.createElement('div');
    let top = 300;
    text.getBoundingClientRect = () => new DOMRect(40, top, 600, 200);
    const pressed = pressedOn(text, { left: 120, top: 345 });
    // An empty line over it was closed.
    top = 270;
    expect(pressedNow(pressed)).toEqual({ left: 120, top: 315 });
    expect(pressedNow({ left: 120, top: 345 })).toEqual({ left: 120, top: 345 });
  });
});
