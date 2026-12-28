import { expect, it } from 'vitest';
import type { Inline } from '$lib/api/text';
import { linesOf } from './lines';
import { linemark } from './text';

const w = (text: string): Inline => ({ kind: 'text', text, marks: {} });
const br: Inline = { kind: 'break' };

it('the lines of a paragraph are parted by its breaks, each with the mark that begins it', () => {
  const lines = linesOf([linemark({ number: '45' }), w('one'), br, w('two'), br, br, w('three')]);
  expect(lines.map((l) => [l.mark?.number ?? null, l.content.length])).toEqual([
    ['45', 1],
    [null, 1],
    [null, 0],
    [null, 1],
  ]);
  expect(linesOf([])).toEqual([{ mark: null, content: [] }]);
});
