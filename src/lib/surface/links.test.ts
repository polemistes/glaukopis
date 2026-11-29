import { describe, expect, it } from 'vitest';
import { cardBox } from './geometry';
import { linkBeingDrawn, linksDrawn } from './links';

describe('the links of a surface', () => {
  it('are drawn between the boxes of the cards, and not where an end is no card here', () => {
    const boxes = new Map([
      ['a', cardBox('a', { x: 0, y: 0 }, 200, 100)],
      ['b', cardBox('b', { x: 600, y: 0 }, 200, 100)],
    ]);
    const drawn = linksDrawn(
      [
        { id: 'ab', from: 'a', to: 'b', label: 'so', arrow: 'to', colour: 'teal' },
        { id: 'ac', from: 'a', to: 'c', label: '' },
      ],
      boxes,
    );
    expect(drawn.map((d) => d.id)).toEqual(['ab']);
    expect(drawn[0].label).toBe('so');
    expect(drawn[0].heads).toHaveLength(1);
    expect(drawn[0].colour).toBeTruthy();
    expect(drawn[0].faint).toBe(false);
    // It leaves the first card at its right edge, and meets the second at its left.
    const [, x0] = /^M ([\d.-]+)/.exec(drawn[0].path)!;
    expect(Number(x0)).toBeGreaterThanOrEqual(200);
  });

  it('being drawn goes to the pointer, or to the card it is over', () => {
    const from = cardBox('a', { x: 0, y: 0 }, 200, 100);
    expect(linkBeingDrawn(from, { x: 500, y: 50 }, null)).toMatch(/^M 203 50 L 500 50$/);
    expect(
      linkBeingDrawn(from, { x: 500, y: 50 }, cardBox('b', { x: 400, y: 0 }, 200, 100)),
    ).toMatch(/^M .* Q /);
  });
});
