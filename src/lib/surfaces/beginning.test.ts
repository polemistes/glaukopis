import { describe, expect, it } from 'vitest';
import type { Piece } from '$lib/notebook/model/types';
import { paragraph } from '$lib/project/model/text';
import { type Block } from '$lib/api/text';
import { beginningOf, PARTS } from './beginning';

const words = (text: string): Block => paragraph([{ kind: 'text', text, marks: {} }]);
const own = (from: number, count: number): Piece => ({
  kind: 'own',
  from,
  to: from + count - 1,
  blocks: Array.from({ length: count }, (_, i) => words(`Paragraph ${from + i}`)),
});
const picture = (from: number): Piece => ({
  kind: 'figure',
  from,
  to: from,
  blocks: [],
  hash: `h${from}`,
  extension: 'png',
  name: 'A picture',
});

describe('how a text begins on a collapsed card', () => {
  it('is all of a short text', () => {
    const pieces = [own(0, 2), picture(2)];
    expect(beginningOf(pieces)).toEqual(pieces);
  });

  it('is the first parts of a long one, cut within a run of paragraphs', () => {
    const [cut] = beginningOf([own(0, 40)]);
    expect(cut.kind).toBe('own');
    expect((cut as { blocks: Block[] }).blocks.length).toBe(PARTS);
  });

  it('counts a picture as a part, and draws nothing after the last part', () => {
    const begins = beginningOf([own(0, PARTS - 1), picture(PARTS - 1), own(PARTS, 5), picture(99)]);
    expect(begins.map((p) => p.kind)).toEqual(['own', 'figure']);
  });
});
