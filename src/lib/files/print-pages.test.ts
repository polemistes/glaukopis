import { describe, expect, it } from 'vitest';
import { pageElements, paperOf, printStyle, PRINT_PAGES_ID } from './print-pages';

describe('the pages laid into the page for printing', () => {
  it("print on the first page's paper, with no margins, and are never shown on the screen", () => {
    const paper = paperOf([
      { width: 595.28, height: 841.89 },
      { width: 841.89, height: 595.28 },
    ]);
    expect(paper).toEqual([595.28, 841.89]);
    const style = printStyle(paper);
    expect(style).toContain('@page { size: 595.28pt 841.89pt; margin: 0; }');
    // A sheet a fraction taller than the paper would leave an empty sheet after every page.
    expect(style).toContain('.page { width: 595.28pt; height: 840.89pt;');
    expect(style).toContain(`#${PRINT_PAGES_ID} { display: none; }`);
    expect(style).toContain(`body > :not(#${PRINT_PAGES_ID}) { display: none !important; }`);
    // Each page after the first begins a sheet of its own, and no empty sheet follows the last.
    expect(style).toContain('.page + .page { break-before: page;');
    expect(style).not.toContain('break-after');
  });

  it('take A4 where nothing is said of the size', () => {
    expect(printStyle(paperOf([]))).toContain('size: 595.28pt 841.89pt');
  });

  it('give each page its own size where it fits, and fit a larger one into the paper', () => {
    const [first, second, third] = pageElements(
      [
        { url: 'blob:one', width: 595.28, height: 841.89 },
        { url: 'blob:two', width: 300, height: 400.123 },
        { url: 'blob:three', width: 841.89, height: 595.28 },
      ],
      [595.28, 841.89],
    );
    expect(first.className).toBe('page');
    // The page of the paper's size is printed at its size, not shrunk by the point the sheet lacks.
    expect(first.querySelector('img')!.style.height).toBe('841.89pt');
    const img = second.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('blob:two');
    expect(img.style.width).toBe('300pt');
    expect(img.style.height).toBe('400.12pt');
    expect(img.style.transform).toBe('');
    // A page that lies is turned on the sheet, at its full size.
    const lies = third.querySelector('img')!;
    expect([lies.style.width, lies.style.height]).toEqual(['841.89pt', '595.28pt']);
    expect(lies.style.transform).toBe('rotate(-90deg)');
  });

  it('turn no page that has its full size as it is, and make one smaller that is too large either way', () => {
    const paper = [595.28, 841.89] as const;
    const sizeOf = (width: number, height: number, turned?: boolean) => {
      const [page] = pageElements([{ url: 'blob:x', width, height }], paper, { turned });
      const { style } = page.querySelector('img')!;
      return [style.width, style.height, style.transform];
    };
    // A page of half the size that lies is whole on the sheet.
    expect(sizeOf(595.28, 419.53)).toEqual(['595.28pt', '419.53pt', '']);
    // Twice as large and lying: turned, and then half its size.
    const [width, , transform] = sizeOf(1683.78, 1190.55);
    expect([width, transform]).toEqual(['840.89pt', 'rotate(-90deg)']);
    // An image is not turned.
    expect(sizeOf(841.89, 595.28, false)).toEqual(['595.28pt', '420.91pt', '']);
  });
});
