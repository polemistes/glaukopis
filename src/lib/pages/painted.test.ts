import { beforeAll, describe, expect, it, vi } from 'vitest';
import { painted } from './painted';

beforeAll(() => {
  // jsdom draws nothing: an outline is what it was made of.
  vi.stubGlobal(
    'Path2D',
    class {
      constructor(public outline = '') {}
      addPath(path: { outline: string }, { a, b, c, d, e, f }: DOMMatrix2DInit) {
        this.outline = `${path.outline}in ${[a, b, c, d, e, f].join(' ')}`;
      }
    },
  );
});

/** The colours of a shading are told with it. */
function addColorStop(this: { along: unknown[] }, offset: number, colour: string) {
  this.along.push(offset, colour);
}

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
      const { along } = this.fillStyle as unknown as { along?: unknown[] };
      out.push(['fill', path.outline, this.at, along ?? this.fillStyle, rule]);
    },
    stroke(path: { outline: string }) {
      out.push(['line', path.outline, this.at, this.strokeStyle, this.lineWidth]);
    },
    createLinearGradient: (...along: number[]) => ({ along, addColorStop }),
    createRadialGradient: (...along: number[]) => ({ along, addColorStop }),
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

  it('has its grounds shade as they do in the document, in the measure of the shading', () => {
    const ground = (fill: string) =>
      `<path fill="url(#${fill})" fill-rule="nonzero" transform="translate(10 20)" d="M 0 0h 40v 50Z "/>`;
    const stops =
      '<stop offset="0%" stop-color="#aa0000"/><stop offset="33.33%" stop-color="#ffffff80"/>';
    expect(
      put(
        `${PAPER}${ground('r1')}${ground('r2')}<defs><linearGradient id="f1" spreadMethod="pad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient><radialGradient id="f2" spreadMethod="pad" gradientUnits="userSpaceOnUse" cx="0.5" cy="0.5" r="0.7" fx="0.5" fy="0.5" fr="0">${stops}</radialGradient></defs><defs><linearGradient gradientTransform="scale(40 50)" id="r1" href="#f1" xlink:href="#f1"/><radialGradient gradientTransform="matrix(40 0 0 50 0 5)" id="r2" href="#f2" xlink:href="#f2"/></defs>`,
      )?.slice(1),
    ).toEqual([
      [
        'fill',
        'M 0 0h 40v 50Z in 0.025 0 0 0.02 0 0',
        [80, 0, 0, 100, 20, 40],
        [0, 0, 0, 1, 0, '#aa0000', 0.3333, '#ffffff80'],
        'nonzero',
      ],
      [
        'fill',
        'M 0 0h 40v 50Z in 0.025 0 0 0.02 0 -0.1',
        [80, 0, 0, 100, 20, 50],
        [0.5, 0.5, 0, 0.5, 0.5, 0.7, 0, '#aa0000', 0.3333, '#ffffff80'],
        'nonzero',
      ],
    ]);
  });

  it('is not begun where there is anything on it that is not known', () => {
    for (const other of [
      '<image href="data:image/png;base64,AA=="/>',
      '<path fill="url(#g2)" d="M 0 0"/>',
      '<path fill="#000000" clip-path="url(#c)" d="M 0 0"/>',
      '<g transform="skewX(3)"></g>',
      '<g clip-path="url(#c)"></g>',
      '<path fill="url(#f1)" d="M 0 0"/><defs><linearGradient id="f1" spreadMethod="reflect" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#aa0000"/></linearGradient></defs>',
      '<path fill="url(#r1)" d="M 0 0"/><defs><linearGradient id="r1" gradientTransform="scale(2)" href="#f1" xlink:href="#f1"/></defs>',
      letter('missing', 0),
      'words',
    ])
      expect(put(`${PAPER}${other}${outlines}`)).toBeNull();
  });
});
