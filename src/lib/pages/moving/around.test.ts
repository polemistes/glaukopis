import { describe, expect, it } from 'vitest';
import type { MapBox } from '$lib/api/pages';
import { awayEdges, awayLine, goingOfBox, goingOfPicture, isShaped, saidOfBox } from './around';

const box = (name: string, carries: MapBox['carries'], x: number, y: number): MapBox => ({
  name,
  carries,
  x,
  y,
  width: 100,
  height: 100,
  things: [],
});

describe('how text goes about a picture or a box', () => {
  it('is of a picture as its style says, round its shape where nothing else is', () => {
    expect(goingOfPicture({ around: 'none' })).toBe('none');
    expect(goingOfPicture({ around: 'square' })).toBe('square');
    expect(goingOfPicture({})).toBe('shape');
  });

  it('is round a box that says how far the text keeps', () => {
    const map = { boxes: [box('b1', 'figure', 0, 0)] };
    expect(goingOfBox({ away: 6, around: 'none' }, map, 'b1')).toBe('none');
  });

  it('is over or under a box that does not, as the boxes lie', () => {
    const text = box('text', 'text', 50, 50);
    const mine = box('b1', 'figure', 0, 0);
    expect(goingOfBox({ away: null }, { boxes: [mine, text] }, 'b1')).toBe('over');
    expect(goingOfBox({ away: null }, { boxes: [text, mine] }, 'b1')).toBe('under');
    // A box it does not reach says nothing of it, nor one that has no text.
    const far = box('text', 'text', 500, 500);
    const number = box('number', 'number', 50, 50);
    expect(goingOfBox({ away: null }, { boxes: [far, number, mine] }, 'b1')).toBe('over');
  });

  it('is said of a box by its distance, or by what is in front', () => {
    expect(saidOfBox('square', { away: 9 })).toEqual({ away: 9, around: 'square' });
    expect(saidOfBox('shape', { away: null })).toEqual({ away: 6, around: 'shape' });
    expect(saidOfBox('over', { away: 9 })).toEqual({ away: null, order: -1 });
    expect(saidOfBox('under', {})).toEqual({ away: null, order: 1 });
  });

  it('has its own shape to go round where it is a picture or is cut to one', () => {
    expect(isShaped({ shape: 'square' }, false)).toBe(false);
    expect(isShaped({ shape: 'round' }, false)).toBe(true);
    expect(isShaped({ shape: 'square' }, true)).toBe(true);
  });
});

describe('the line that says how near text may come', () => {
  const area = { x: 100, y: 100, width: 50, height: 40 };

  it('is so far about it, round where it is round, and none over or under a box', () => {
    expect(awayLine(area, 10, 'square', { shape: 'round' })).toEqual({
      rect: { x: 90, y: 90, width: 70, height: 60 },
      round: false,
    });
    expect(awayLine(area, 10, 'shape', { shape: 'round' })?.round).toBe(true);
    expect(awayLine(area, 10, 'over', {})).toBeNull();
  });

  it('is dragged out to be farther, by its top and foot alone where text is above and below only', () => {
    const line = awayLine(area, 10, 'square', {})!;
    const edges = awayEdges(line, 'square', 'away', 500);
    expect(edges.map((e) => [e.side, e.at, e.by])).toEqual([
      ['top', 90, -1],
      ['foot', 150, 1],
      ['left', 90, -1],
      ['right', 160, 1],
    ]);
    expect(awayEdges(line, 'none', 'away', 500).map((e) => e.side)).toEqual(['top', 'foot']);
  });
});
