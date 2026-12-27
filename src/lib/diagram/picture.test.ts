import { afterEach, describe, expect, it, vi } from 'vitest';
import { pictureOf, toSvg, type Picture } from './picture';

// What is read from the screen is tried by the script `diagram-picture` and
// `associations`, in the real web view: jsdom draws nothing. Here, what is
// written of what was read; and where a word begins that is written from the
// right, with its letters where the browser sets them.

describe('the picture as SVG', () => {
  it('writes an arrowhead as a filled path beside its dashed curve, faint as the curve is', () => {
    const teal = { hex: '#0e7490', alpha: 1 };
    const picture: Picture = {
      view: { x: 0, y: 0, w: 200, h: 100 },
      background: null,
      title: 'Iliad',
      shapes: [
        {
          kind: 'path',
          d: 'M 10 10 Q 100 80 190 10',
          fill: null,
          stroke: teal,
          strokeWidth: 1.5,
          dash: [5, 4],
          cap: 'round',
          opacity: 0.45,
        },
        {
          kind: 'path',
          d: 'M 190 10 L 180.5 13.2 L 185.3 19.6 Z',
          fill: teal,
          stroke: null,
          strokeWidth: 0,
          dash: [],
          cap: 'butt',
          opacity: 0.45,
        },
      ],
    };
    const svg = toSvg(picture);
    expect(svg).toContain(
      '<path d="M 10 10 Q 100 80 190 10" fill="none" stroke="#0e7490" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="5 4" opacity="0.45"/>',
    );
    expect(svg).toContain(
      '<path d="M 190 10 L 180.5 13.2 L 185.3 19.6 Z" fill="#0e7490" opacity="0.45"/>',
    );
  });
});

describe('the words of the picture', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('begin at their left edge in the file, also those written from the right', () => {
    document.body.innerHTML = `<div class="diagram"><div class="world">
      <div class="node" data-node="a"><div class="caption"><span>Genesis</span></div></div>
      <div class="node" data-node="b"><div class="caption"><span>בראשית</span></div></div>
      <div class="node" data-node="c"><div class="caption"><span>בר i</span></div></div>
    </div></div>`;
    vi.stubGlobal(
      'DOMMatrixReadOnly',
      class {
        a = 1;
      },
    );
    // Every letter is ten wide, from 100: those of a Hebrew word stand from the right.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      ...{ clearRect() {}, fillRect() {}, measureText: () => ({ fontBoundingBoxAscent: 8 }) },
      getImageData: () => ({ data: [0, 0, 0, 255] }),
    } as unknown as null);
    Range.prototype.getClientRects = function (this: Range) {
      const text = this.startContainer.textContent!;
      const word = text.match(/^[\u0590-\u05ff]*/)![0].length;
      const at = this.startOffset < word ? word - 1 - this.startOffset : this.startOffset;
      return [new DOMRect(100 + at * 10, 0, 10, 12)] as unknown as DOMRectList;
    };
    const { picture } = pictureOf(document.querySelector<HTMLElement>('.diagram')!, 'Book');
    const runs = picture.shapes.flatMap((s) => (s.kind === 'text' ? s.runs : []));
    expect(runs.map((r) => [r.text, r.x])).toEqual([
      ['Genesis', 100],
      ['בראשית', 100],
      ['בר i', 100],
    ]);
  });
});
