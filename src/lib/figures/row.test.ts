import { describe, expect, it } from 'vitest';
import { givingWay } from './row';

const sum = (all: number[]) => all.reduce((a, b) => a + b, 0);

describe('images beside each other', () => {
  it('one made wider is as wide as asked, and the others share what is left as they shared the row', () => {
    const widths = givingWay([30, 40, 30], 1, 60);
    expect(widths[1]).toBe(60);
    expect(widths[0]).toBe(widths[2]);
    expect(sum(widths)).toBeLessThanOrEqual(100);
    expect(sum(widths)).toBeGreaterThanOrEqual(98);
  });

  it('one made narrower gives the others more, where they filled the row', () => {
    const widths = givingWay([25, 50, 25], 1, 20);
    expect(widths).toEqual([40, 20, 40]);
  });

  it('where they were narrower than the row, they stay so while there is room', () => {
    expect(givingWay([20, 30, 20], 1, 40)).toEqual([20, 40, 20]);
  });

  it('asked as wide as all, the others keep a tenth each', () => {
    const widths = givingWay([33, 34, 33], 1, 100);
    expect(widths).toEqual([10, 80, 10]);
  });

  it('one that was narrower than a tenth is not made narrower', () => {
    const widths = givingWay([5, 60, 35], 1, 90);
    expect(widths[0]).toBe(5);
    expect(widths[2]).toBe(10);
    expect(sum(widths)).toBeLessThanOrEqual(100);
  });

  it('of more than ten, each keeps an even share at least', () => {
    const widths = givingWay(Array(12).fill(100 / 12), 0, 100);
    expect(widths.slice(1).every((w) => w >= 8)).toBe(true);
    expect(sum(widths)).toBeLessThanOrEqual(100);
  });
});
