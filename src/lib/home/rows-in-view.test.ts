import { describe, expect, it } from 'vitest';
import { rowAt, rowsShown, RowsInView } from './rows-in-view.svelte';

/** Five thousand rows of 28 pixels, the third with 240 pixels of rows under it. */
const tops: number[] = [];
let top = 0;
for (let i = 0; i <= 5000; i++) {
  tops.push(top);
  top += i === 2 ? 28 + 240 : 28;
}

describe('the rows in view', () => {
  it('finds the row at a height by where the rows begin', () => {
    expect(rowAt(tops, 0)).toBe(0);
    expect(rowAt(tops, 27)).toBe(0);
    expect(rowAt(tops, 28)).toBe(1);
    // All of the high row, and the rows under it, are the third.
    expect(rowAt(tops, 56 + 267)).toBe(2);
    expect(rowAt(tops, 56 + 268)).toBe(3);
    expect(rowAt(tops, 1e9)).toBe(4999);
    expect(rowAt([0], 10)).toBe(0);
  });

  it('draws what a view shows and a little round it, however many rows there are', () => {
    const [first, end] = rowsShown(tops, 70000, 800);
    expect(end - first).toBeLessThan(60);
    expect(tops[first]).toBeLessThanOrEqual(70000 - 300);
    expect(tops[end]).toBeGreaterThanOrEqual(70800 + 300);
    expect(rowsShown(tops, 0, 800)[0]).toBe(0);
    expect(rowsShown(tops, tops[5000], 800)[1]).toBe(5000);
    expect(rowsShown([0], 0, 800)).toEqual([0, 0]);
  });

  it('keeps the room of what is not drawn, above and below', () => {
    const view = new RowsInView(
      () => undefined,
      () => tops,
    );
    view.read();
    // With nothing to read a view from, the first screenful or so.
    expect(view.first).toBe(0);
    expect(view.end).toBeGreaterThan(20);
    expect(view.end).toBeLessThan(80);
    expect(view.above).toBe(0);
    expect(view.below).toBe(tops[5000] - tops[view.end]);
  });

  it('draws every row where nothing scrolls them', () => {
    const head = document.createElement('div');
    document.body.append(head);
    const view = new RowsInView(
      () => head,
      () => tops,
    );
    view.read();
    expect([view.first, view.end]).toEqual([0, 5000]);
    head.remove();
  });

  it('brings a row out from under what stays over the rows', () => {
    const scroller = document.createElement('div');
    scroller.style.overflowY = 'auto';
    const head = document.createElement('div');
    scroller.append(head);
    document.body.append(scroller);
    const rect = (top: number, height: number) => () => ({ top, height }) as DOMRect;
    scroller.getBoundingClientRect = rect(0, 400);
    Object.defineProperty(scroller, 'clientHeight', { value: 400 });
    // As scrolled: where the rows begin goes up by as much.
    head.getBoundingClientRect = () => rect(-scroller.scrollTop, 0)();
    const view = new RowsInView(
      () => head,
      () => tops,
      () => 40,
    );
    scroller.scrollTop = tops[20];
    view.bring(20, 28);
    expect(scroller.scrollTop).toBe(tops[20] - 40);
    scroller.remove();
  });
});
