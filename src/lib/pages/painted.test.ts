import { beforeAll, describe, expect, it, vi } from 'vitest';
import { painted } from './painted';

beforeAll(() => {
  // jsdom draws nothing: an outline is what it was made of.
  vi.stubGlobal(
    'Path2D',
    class {
      constructor(readonly outline: string) {}
    },
  );
});

/** What is put on a canvas twice as wide as the page has points: where, what and how. */
function put(inner: string) {
  const out: unknown[][] = [];
  const context = {
    canvas: { width: 200 },
    at: [] as number[],
    setTransform(...at: number[]) {
      this.at = at;
    },
    setLineDash() {},
    fill(path: { outline: string }, rule: string) {
      out.push(['fill', path.outline, this.at, this.fillStyle, rule]);
    },
    stroke(path: { outline: string }) {
      out.push(['line', path.outline, this.at, this.strokeStyle, this.lineWidth]);
    },
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
  };
  const draw = painted(
    `<svg viewBox="0 0 100 150" width="100pt" height="150pt" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`,
  );
  draw?.(context as unknown as CanvasRenderingContext2D);
  return draw && out;
}

const PAPER = '<path fill="#ffffff" fill-rule="nonzero" d="M 0 0h 100v 150Z "/>';
const letter = (name: string, x: number) =>
  `<use xlink:href="#${name}" x="${x}" y="0" fill="#222222" fill-rule="nonzero"/>`;
const outlines =
  '<defs><symbol id="g1" overflow="visible"><path d="M 0 0m 1 1Z "/></symbol></defs>';

describe('a page drawn on a canvas', () => {
  it('has its letters and its shapes where they stand, at the size of the canvas, in their order', () => {
    expect(
      put(
        `${PAPER}<g transform="translate(10 20)"><g transform="matrix(1 0 0 -1 5 6)">${letter('g1', 0)}${letter('g1', 7)}</g><path fill="none" stroke="#aa0000" stroke-width="0.5" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4" transform="translate(1 2)" d="M 0 0h 9"/></g>${outlines}`,
      ),
    ).toEqual([
      ['fill', 'M 0 0h 100v 150Z ', [2, 0, 0, 2, 0, 0], '#ffffff', 'nonzero'],
      ['fill', 'M 0 0m 1 1Z ', [2, 0, 0, -2, 30, 52], '#222222', 'nonzero'],
      ['fill', 'M 0 0m 1 1Z ', [2, 0, 0, -2, 44, 52], '#222222', 'nonzero'],
      ['line', 'M 0 0h 9', [2, 0, 0, 2, 22, 44], '#aa0000', 0.5],
    ]);
  });

  it('is not begun where there is anything on it that is not known', () => {
    for (const other of [
      '<image href="data:image/png;base64,AA=="/>',
      '<path fill="url(#g2)" d="M 0 0"/>',
      '<path fill="#000000" clip-path="url(#c)" d="M 0 0"/>',
      '<g transform="skewX(3)"></g>',
      '<g clip-path="url(#c)"></g>',
      letter('missing', 0),
      'words',
    ])
      expect(put(`${PAPER}${other}${outlines}`)).toBeNull();
  });
});
