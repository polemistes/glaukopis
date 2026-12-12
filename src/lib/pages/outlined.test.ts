import { describe, expect, it } from 'vitest';
import { outlined } from './outlined';

const letter = (id: string, x: number, fill = '#000000') =>
  `<use xlink:href="#${id}" x="${x}" y="0" fill="${fill}" fill-rule="nonzero"/>`;
const outline = (id: string, steps: string) =>
  `<symbol id="${id}" overflow="visible"><path d="M 0 0${steps}"/></symbol>`;

describe('the letters of a page', () => {
  it('that stand together are drawn as one, those of another colour by themselves', () => {
    const page = `<svg><g>${letter('a', 0)}${letter('b', 7.5)}${letter('a', 9, '#aa0000')}</g><g>${letter('a', 0)}</g><defs>${outline('a', 'm 1 1h 2Z ')}${outline('b', 'm 2 2Z ')}</defs></svg>`;
    expect(outlined(page).replace(/<defs>.*<\/defs>/, '')).toBe(
      '<svg><g><path fill="#000000" d="M0 0m 1 1h 2Z M7.5 0m 2 2Z "/><path fill="#aa0000" d="M9 0m 1 1h 2Z "/></g>' +
        '<g><path fill="#000000" d="M0 0m 1 1h 2Z "/></g></svg>',
    );
  });

  it('that are no outlines, as signs in colours, stay as they were written', () => {
    const sign = letter('picture', 3);
    const page = `<svg><g>${letter('a', 0)}${sign}${letter('a', 5)}</g><defs>${outline('a', 'Z ')}<symbol id="picture"><image/></symbol></defs></svg>`;
    expect(outlined(page)).toContain(`d="M0 0Z "/>${sign}<path fill="#000000" d="M5 0Z "/>`);
    expect(outlined('<svg><rect/></svg>')).toBe('<svg><rect/></svg>');
  });
});
