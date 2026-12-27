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
    // One that it does not reach says nothing of it where it reaches another, nor one that has no text.
    const far = box('b2', 'text', 500, 500);
    const number = box('number', 'number', 50, 50);
    expect(goingOfBox({ away: null }, { boxes: [far, number, mine, text] }, 'b1')).toBe('over');
    // Where it reaches none it is as it was said: in front of all of them, or behind.
    expect(goingOfBox({ away: null }, { boxes: [far, number, mine] }, 'b1')).toBe('under');
    expect(goingOfBox({ away: null }, { boxes: [number, mine, far] }, 'b1')).toBe('over');
  });

  it('is over a box that lies behind the text, whatever that says of its distance, and in front of it round it', () => {
    const [text, mine] = [box('text', 'text', 50, 50), box('b1', 'figure', 0, 0)];
    const behind = { boxes: [mine, text] };
    expect(goingOfBox({ away: 6 }, behind, 'b1')).toBe('over');
    expect(goingOfBox({ away: 6 }, { boxes: [text, mine] }, 'b1')).toBe('shape');
    // To have the text go round it, it is brought in front of that; and stays where it is where it lies there.
    expect(saidOfBox('shape', { away: 6 }, behind, 'b1')).toEqual({
      away: 6,
      around: 'shape',
      order: 1,
    });
    expect(saidOfBox('none', {}, { boxes: [text, mine] }, 'b1').order).toBeUndefined();
  });

  it('is said of a box by its distance, or by what is in front', () => {
    const map = { boxes: [box('text', 'text', 0, 0), box('b1', 'figure', 0, 0)] };
    const of = (...[going, look]: [Parameters<typeof saidOfBox>[0], object]) =>
      saidOfBox(going, look as Record<string, unknown>, map, 'b1');
    expect(of('square', { away: 9 })).toEqual({ away: 9, around: 'square' });
    expect(of('shape', { away: null })).toEqual({ away: 6, around: 'shape' });
    expect(of('over', { away: 9 })).toEqual({ away: null, order: -1 });
    expect(of('under', {})).toEqual({ away: null, order: 1 });
    // Among boxes that say themselves where they come it is in front of all, or behind them.
    map.boxes.push({ ...box('b2', 'element', 0, 0), order: 4 });
    map.boxes.unshift({ ...box('b3', 'element', 0, 0), order: -2 });
    expect([of('under', {}).order, of('over', {}).order]).toEqual([5, -3]);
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
