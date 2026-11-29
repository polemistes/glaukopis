import { describe, expect, it } from 'vitest';
import { borderColour, paper } from './picture';

/** A canvas that holds the pixels it is given, row by row, and answers for a strip of them. */
function canvasOf(width: number, height: number, pixel: (x: number, y: number) => number[]) {
  return {
    width,
    height,
    dataset: { drawn: 'a' } as Record<string, string>,
    getContext: () => ({
      getImageData: (x: number, y: number, w: number, h: number) => {
        const data = new Uint8ClampedArray(w * h * 4);
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) data.set(pixel(x + i, y + j), (j * w + i) * 4);
        return { data };
      },
    }),
    addEventListener: () => {},
    removeEventListener: () => {},
  } as unknown as HTMLCanvasElement;
}

describe('the colour of the border of a picture', () => {
  it('is the median of its outermost pixels, as the core fills the corners with', () => {
    // Paper all round, a dark stripe along a part of the top, ink inside.
    const canvas = canvasOf(100, 80, (x, y) => {
      if (y === 0 && x < 30) return [0, 0, 0, 255];
      if (x === 0 || y === 0 || x === 99 || y === 79) return [233, 224, 190, 255];
      return [10, 10, 10, 255];
    });
    expect(borderColour(canvas)).toBe('rgba(233, 224, 190, 1)');
  });

  it('is see-through where the border is', () => {
    expect(borderColour(canvasOf(10, 10, () => [200, 0, 0, 0]))).toBe('rgba(200, 0, 0, 0)');
  });

  it('is none where nothing is drawn or the canvas cannot be read', () => {
    expect(borderColour(canvasOf(0, 0, () => [0, 0, 0, 0]))).toBeNull();
    const unreadable = {
      width: 4,
      height: 4,
      getContext: () => null,
    } as unknown as HTMLCanvasElement;
    expect(borderColour(unreadable)).toBeNull();
  });
});

describe('the action that tells the colour of the border', () => {
  it('tells it once the picture is drawn and only while it is wanted, and not again for the same picture', () => {
    const told: (string | null)[] = [];
    const canvas = canvasOf(8, 8, () => [1, 2, 3, 255]);
    const action = paper(canvas, { wanted: false, onpaper: (c) => told.push(c) });
    expect(told).toEqual([]);
    action.update({ wanted: true, onpaper: (c) => told.push(c) });
    expect(told).toEqual(['rgba(1, 2, 3, 1)']);
    action.update({ wanted: true, onpaper: (c) => told.push(c) });
    expect(told).toHaveLength(1);
    // Another picture in the same canvas is looked at anew.
    canvas.dataset.drawn = 'b';
    action.update({ wanted: true, onpaper: (c) => told.push(c) });
    expect(told).toHaveLength(2);
    action.destroy();
  });
});
