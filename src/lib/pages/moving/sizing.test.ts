import { describe, expect, it } from 'vitest';
import type { MapBox, PageMap } from '$lib/api/pages';
import {
  dragged as drag,
  handlesOf,
  LEAST_BOX,
  placedFrom,
  placeOf,
  sidesOf,
  type Drag,
} from './sizing';

const none = { xs: [], ys: [] };
const rect = { x: 100, y: 200, width: 120, height: 80 };
type Args = Parameters<typeof drag>;
const dragged = (of: Args[0], by: Args[1], far: Args[2], edges: Drag['edges'], more = {}) =>
  drag(of, by, far, { edges, within: 4, ...more });

describe('a box dragged', () => {
  it('by its inside moves whole, its size kept', () => {
    expect(dragged(rect, 'whole', [15, -20], none)).toEqual({ ...rect, x: 115, y: 180 });
  });

  it('by a side or a corner moves that alone, and the opposite stays', () => {
    expect(dragged(rect, 'left', [-10, 30], none)).toEqual({ ...rect, x: 90, width: 130 });
    expect(dragged(rect, 'foot', [50, 12], none)).toEqual({ ...rect, height: 92 });
    expect(dragged(rect, 'top-right', [10, 10], none)).toEqual({
      x: 100,
      y: 210,
      width: 130,
      height: 70,
    });
  });

  it('takes hold of an edge that is near, and not of one that is far', () => {
    const edges = { xs: [50, 233], ys: [300] };
    expect(dragged(rect, 'right', [10, 0], edges).width).toBe(133);
    expect(dragged(rect, 'right', [3, 0], edges).width).toBe(123);
    // Moved whole, the side that is nearest an edge meets it.
    expect(dragged(rect, 'whole', [0, 18], edges)).toEqual({ ...rect, y: 220 });
  });

  it('up or down keeps its place across until it is taken well aside, and with Shift always', () => {
    expect(dragged(rect, 'whole', [9, 30], none)).toEqual({ ...rect, y: 230 });
    expect(dragged(rect, 'whole', [12, 30], none)).toEqual({ ...rect, x: 112, y: 230 });
    expect(dragged(rect, 'whole', [-40, 5], none)).toEqual({ ...rect, x: 60 });
    expect(dragged(rect, 'whole', [28, 30], none, { straight: true })).toEqual({ ...rect, y: 230 });
  });

  it('takes hold of nothing where it is free, not of its own place across either', () => {
    const edges = { xs: [103], ys: [263] };
    expect(dragged(rect, 'whole', [1, 60], edges)).toMatchObject({ x: 100, y: 263 });
    expect(dragged(rect, 'whole', [1, 60], none, { free: true })).toMatchObject({ x: 101, y: 260 });
    const straight = { free: true, straight: true };
    expect(dragged(rect, 'whole', [1, 60], none, straight)).toMatchObject({ x: 100, y: 260 });
  });

  it('takes hold of a middle by its own', () => {
    const edges = { xs: [], ys: [], middles: { xs: [200], ys: [] } };
    expect(dragged(rect, 'whole', [37, 30], edges)).toEqual({ ...rect, x: 140, y: 230 });
    // A side takes no hold of it.
    expect(dragged(rect, 'whole', [98, 60], edges).x).toBe(198);
  });

  it('that stands turned moves as it stands, and takes hold by as much of the page as it takes', () => {
    // On its side it reaches from 120 to 200 across.
    const turn = 90;
    expect(dragged(rect, 'whole', [20, 30], none, { turn })).toEqual({ ...rect, x: 120, y: 230 });
    expect(dragged(rect, 'whole', [20, 15], { xs: [222], ys: [] }, { turn }).x).toBe(122);
  });

  it('that stands turned is made larger along its own sides, and what is over against the handle stays', () => {
    // Its right side points down: dragged down it is wider, and its left side stays where it was, at the top.
    const wider = dragged(rect, 'right', [5, 20], none, { turn: 90 });
    expect(wider).toMatchObject({ width: 140, height: 80 });
    const top = (of: typeof rect) => of.y + of.height / 2 - of.width / 2;
    expect(top(wider)).toBeCloseTo(top(rect));
    expect(wider.x + wider.width / 2).toBeCloseTo(rect.x + rect.width / 2);
  });

  it('keeps its form by a corner where it is to, and not by a side', () => {
    const form = true;
    expect(dragged(rect, 'foot-right', [60, 10], none, { form })).toEqual({
      ...{ x: 100, y: 200, width: 180, height: 120 },
    });
    expect(dragged(rect, 'top-left', [-60, 0], none, { form })).toEqual({
      ...{ x: 40, y: 160, width: 180, height: 120 },
    });
    expect(dragged(rect, 'right', [60, 10], none, { form })).toEqual({ ...rect, width: 180 });
  });

  it('takes hold of an edge by a corner also where it keeps its form', () => {
    // Its foot comes to an edge, and it is as much wider.
    expect(dragged(rect, 'foot-right', [57, 0], { xs: [], ys: [320] }, { form: true })).toEqual({
      ...{ x: 100, y: 200, width: 180, height: 120 },
    });
    expect(dragged(rect, 'top-left', [-98, 0], { xs: [0], ys: [] }, { form: true })).toEqual({
      ...{ x: 0, y: 133.33, width: 220, height: 146.67 },
    });
  });

  it('has a handle at each side and corner, a line at its ends, and an image that was placed at its corners', () => {
    const box = (more: Partial<MapBox>): MapBox => ({
      ...{ name: 'b', carries: 'nothing', things: [] },
      ...rect,
      ...more,
    });
    expect(handlesOf(box({}))).toHaveLength(8);
    expect(handlesOf(box({ height: 1 }))).toEqual(['left', 'right']);
    expect(handlesOf(box({ width: 1 }))).toEqual(['top', 'foot']);
    expect(handlesOf(box({ carries: 'figure' }))).toHaveLength(4);
    // A line is made longer, and no thicker.
    expect(dragged({ ...rect, height: 1 }, 'right', [30, 9], none)).toMatchObject({
      width: 150,
      height: 1,
    });
  });

  it('is never made smaller than a little', () => {
    expect(dragged(rect, 'right', [-500, 0], none).width).toBeCloseTo(LEAST_BOX);
    expect(dragged(rect, 'top', [0, 500], none).y).toBeCloseTo(280 - LEAST_BOX);
  });
});

const right: Pick<PageMap, 'left' | 'margins'> = {
  left: false,
  margins: { inner: 50, outer: 40, top: 60, foot: 70 },
};
const page = { width: 400, height: 600 };

describe('where a box is then said to stand', () => {
  it('is told from each margin, the inner at the spine', () => {
    expect(sidesOf(right, page, rect)).toEqual({ inner: 50, outer: 140, top: 140, foot: 250 });
    // At the left of the spine the inner margin is at the right.
    expect(sidesOf({ ...right, left: true }, page, rect)).toMatchObject({ outer: 60, inner: 130 });
    // From the edges of the page where it says so.
    expect(sidesOf(right, page, rect, 'page')).toMatchObject({ inner: 100, top: 200 });
    // In a panel of a folded page it is told from that, as from a page of its own.
    const folded = { ...right, panel: { x: 80, width: 200, inner: 10, outer: 15 } };
    expect(sidesOf(folded, page, rect)).toEqual({ inner: 10, outer: 45, top: 140, foot: 250 });
    expect(sidesOf(folded, page, rect, 'page')).toMatchObject({ inner: 20, outer: 60 });
  });

  const was = { x: 80, y: 180, width: 120, height: 80 };
  it('is said from the inner margin and the top where nothing else is said', () => {
    const said = { inner: 10, top: 20, width: 100, height: 50 };
    expect(placeOf(right, page, rect, said, was)).toEqual({
      ...{ inner: 50, top: 140, width: 120, height: 80 },
    });
    // How high it is has it from what is in it where that is not said, unless it is made higher.
    expect(placeOf(right, page, rect, { inner: 10, top: 20 }, was)).toEqual({
      ...{ inner: 50, top: 140, width: 120 },
    });
    expect(placeOf(right, page, rect, { inner: 10 }, { ...was, height: 60 })).toMatchObject({
      ...{ width: 120, height: 80 },
    });
  });

  it('is said of the main text with its size, since it would else go on to the foot', () => {
    expect(placeOf(right, page, rect, {}, was, true)).toEqual({
      ...{ inner: 50, top: 140, width: 120, height: 80 },
    });
  });

  it('is not said along a side that it was not moved along', () => {
    expect(placeOf(right, page, rect, {}, { ...rect, y: 180 }, true)).toEqual({
      top: 140,
      height: 80,
    });
    expect(placeOf(right, page, rect, {}, { ...rect, width: 90 })).toEqual({
      inner: 50,
      width: 120,
    });
    expect(placeOf(right, page, rect, {}, rect)).toEqual({});
  });

  it('keeps being said from the outer margin and the foot where it is so', () => {
    const said = { inner: null, outer: 5, top: null, foot: 10, width: 100, height: 50 };
    expect(placeOf(right, page, rect, said, was)).toEqual({
      ...{ outer: 140, foot: 250, width: 120, height: 80 },
    });
  });

  it('is said at the left as at the right where it stands at the same place on both', () => {
    const at = (left: boolean, onFacing: string) =>
      placeOf(
        { ...right, left },
        page,
        { ...rect, x: 130 },
        { inner: 0, width: 120, onFacing },
        rect,
      );
    expect(at(true, 'same')).toEqual(at(false, 'same'));
    expect(at(true, 'mirrored').inner).not.toBe(at(false, 'mirrored').inner);
  });

  it('keeps both sides where it is said by both and not by its width', () => {
    const said = { inner: 0, outer: 0, top: 0, height: 40 };
    expect(placeOf(right, page, rect, said, was)).toEqual({
      ...{ inner: 50, outer: 140, top: 140, height: 80 },
    });
  });

  it('is from the edges of a page that has no margins', () => {
    expect(placeOf({ left: false }, page, rect, {}, was, true)).toEqual({
      ...{ from: 'page', inner: 100, top: 200, width: 120, height: 80 },
    });
  });

  it('is where it was, placed from other edges, by the sides that it is said from', () => {
    const from = (said: Record<string, unknown>, to: string, map = right) =>
      placedFrom(map, page, rect, said, to);
    const sized = { width: 120, height: 80 };
    expect(from({ ...sized, inner: 50, top: 140 }, 'page')).toEqual({ inner: 100, top: 200 });
    expect(from({ ...sized, outer: 180, foot: 320, from: 'page' }, 'margins')).toEqual({
      ...{ outer: 140, foot: 250 },
    });
    // At the left of the spine the inner side is at the right.
    expect(from({ ...sized, inner: 130 }, 'page', { ...right, left: true })).toEqual({
      ...{ inner: 180, top: 200 },
    });
    // What goes on to a margin is said to end there, and one as high as what is in it from the top alone.
    expect(from({ inner: 50, top: 140 }, 'page')).toEqual({ inner: 100, outer: 180, top: 200 });
    const text = { x: 50, y: 60, width: 310, height: 470 };
    expect(placedFrom(right, page, text, {}, 'page', true)).toEqual({
      ...{ inner: 50, outer: 40, top: 60, foot: 70 },
    });
  });
});
