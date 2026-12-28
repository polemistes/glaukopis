import { afterEach, describe, expect, it } from 'vitest';
import { place, type RectLike } from './floating';

// jsdom's window is 1024 by 768.
const rect = (left: number, top: number, width: number, height: number): RectLike => ({
  ...{ left, top, width, height },
  ...{ right: left + width, bottom: top + height },
});

/** Where something of a size is placed under what it belongs to, as a note is, with more about that to keep clear of. */
function placed(anchor: RectLike, clear: RectLike[], [w, h] = [400, 120]) {
  const el = document.body.appendChild(document.createElement('div'));
  Object.defineProperty(el, 'offsetWidth', { value: w });
  Object.defineProperty(el, 'offsetHeight', { value: h });
  place(el, { ...anchor, clear }, { side: 'bottom', align: 'start', gap: 8 });
  return [el.dataset.side, parseFloat(el.style.left), parseFloat(el.style.top)];
}

afterEach(() => document.body.replaceChildren());

describe('what is placed beside something with more about it', () => {
  /** Notes under each other at a height, each of a line. */
  const lines = (top: number, n: number, left = 300, width = 400) =>
    Array.from({ length: n }, (_, i) => rect(left, top + i * 20, width, 20));

  it('goes past all of that, on the side that it has', () => {
    const notes = lines(500, 3);
    expect(placed(notes[0], notes)).toEqual(['bottom', 300, 568]);
    expect(placed(notes[2], notes)).toEqual(['bottom', 300, 568]);
  });

  it('goes to the other side where there is no room, past all that is there', () => {
    const notes = lines(640, 3);
    expect(placed(notes[2], notes)).toEqual(['top', 300, 512]);
  });

  it('stays where it covers nothing of it, as with notes far apart in the margin', () => {
    const notes = [rect(100, 100, 90, 40), rect(100, 400, 90, 40)];
    expect(placed(notes[0], notes)).toEqual(['bottom', 100, 148]);
    // In the room between two that has it, rather than under them all.
    expect(placed(notes[0], [...notes, rect(100, 145, 90, 20)])).toEqual(['bottom', 100, 173]);
  });

  it('is rather at the other side, or level with it at one, than far off', () => {
    const notes = lines(200, 10);
    expect(placed(notes[0], notes)).toEqual(['top', 300, 72]);
    const narrow = lines(60, 32, 500, 200);
    expect(placed(narrow[10], narrow)).toEqual(['left', 92, 260]);
  });

  it('stands as if there were nothing where it has room nowhere', () => {
    const notes = lines(10, 37);
    expect(placed(notes[3], notes)).toEqual(['bottom', 300, 98]);
  });
});
