import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import {
  boldSaid,
  lookChanged,
  lookTold,
  raisedSaid,
  sizeIn,
  sizeSaid,
  smallCapsSaid,
  underOf,
  type Under,
} from './look';

const under = (style: Under['style']): Under => ({ style, text: 10, fonts: {}, colours: {} });
const margin = under({ scale: 0.8 });
const inText = under({ scale: 0.65, raise: 0.5 });

describe('how the numbers of a numbering look', () => {
  it('is as the style of the design has it where nothing is said', () => {
    expect(lookTold({}, inText)).toEqual({
      ...{ font: null, colour: null, size: 65, sizeOf: 'text', align: 'start', after: 0 },
      ...{ bold: false, italic: false, smallCaps: false, raised: true },
    });
    expect(lookTold({ look: { size: 7, weight: 700 } }, margin)).toMatchObject({
      ...{ size: 7, sizeOf: 'points', bold: true, raised: false },
    });
    // A part of the text said over a style in points.
    expect(lookTold({ look: { scale: 0.9 } }, under({ size: 7 }))).toMatchObject({
      ...{ size: 90, sizeOf: 'text' },
    });
  });

  it('is said in the names of the design, and no more than is otherwise', () => {
    expect(lookChanged({}, margin, boldSaid(true))).toEqual({ look: { weight: 700 } });
    expect(lookChanged({ look: { weight: 700 } }, margin, boldSaid(false))).toEqual({
      look: undefined,
    });
    expect(lookChanged({}, margin, raisedSaid(true))).toEqual({ look: { raise: 0.5 } });
    expect(lookChanged({}, inText, raisedSaid(true))).toEqual({ look: undefined });
    expect(lookChanged({}, inText, raisedSaid(false))).toEqual({ look: { raise: 0 } });
    expect(lookChanged({ look: { italic: true } }, margin, smallCapsSaid(true))).toEqual({
      look: { italic: true, caps: 'small' },
    });
  });

  it('has a size in parts of the text or in points, and one of them alone', () => {
    const points = lookChanged({ look: { scale: 0.9 } }, margin, sizeSaid(7, 'points'));
    expect(points).toEqual({ look: { size: 7 } });
    expect(lookChanged({ look: { size: 7 } }, margin, sizeSaid(80, 'text'))).toEqual({
      look: undefined,
    });
    expect(lookChanged({ look: { size: 7 } }, margin, sizeSaid(null, 'points'))).toEqual({
      look: undefined,
    });
    // Over a style that says it in points a part of the text is always said.
    expect(lookChanged({}, under({ size: 7 }), sizeSaid(100, 'text'))).toEqual({
      look: { scale: 1 },
    });
    expect(sizeIn({ size: 80, sizeOf: 'text' }, 'points', 10.5)).toEqual({ size: 8.4 });
    expect(sizeIn({ size: 7, sizeOf: 'points' }, 'text', 10)).toEqual({ scale: 0.7 });
  });

  it('is read from the design of the document', () => {
    const p = new Project(null);
    p.begin('The sea');
    expect(lookTold({}, underOf(p, PROJECT, 'above')).size).toBe(80);
    p.sayDesign(PROJECT, { 'styles/number-margin': { scale: 0.7 }, 'colours/accent': '#112233' });
    const now = underOf(p, PROJECT, 'left');
    expect([lookTold({}, now).size, now.colours]).toEqual([70, { accent: '#112233' }]);
  });
});
