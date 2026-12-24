import { describe, expect, it } from 'vitest';
import type { Block, FigureBlock } from '$lib/api/text';
import { plainBlocks } from './plain';

const HASH = 'a'.repeat(64);

const figure: FigureBlock = {
  kind: 'figure',
  id: 'f1',
  file: HASH,
  extension: 'png',
  name: 'A picture',
  alt: '',
  width: 100,
};

const blocks: Block[] = [
  {
    kind: 'paragraph',
    name: 'quote',
    indent: 0,
    content: [
      { kind: 'text', text: 'x', marks: { taken: { passage: 'p1' } } },
      { kind: 'text', text: 'y', marks: { taken: { passage: 'p1' }, em: true } },
      {
        kind: 'footnote',
        content: [{ kind: 'text', text: 'n', marks: { taken: { passage: 'p2' }, strong: true } }],
      },
    ],
  },
  { kind: 'paragraph', name: 'text', indent: 0, content: [] },
  figure,
  {
    kind: 'paragraph',
    name: 'caption',
    indent: 0,
    content: [{ kind: 'text', text: 'said', marks: { taken: { passage: 'p3' } } }],
  },
];

/** The marks of every run of words, those of a note with them. */
function marksOf(list: Block[]): string[] {
  const out: string[] = [];
  for (const b of list) {
    const lines = b.kind === 'paragraph' ? b.content : [];
    for (const i of lines) {
      if (i.kind === 'text') out.push(...Object.keys(i.marks));
      if (i.kind === 'footnote')
        for (const n of i.content) if (n.kind === 'text') out.push(...Object.keys(n.marks));
    }
  }
  return out;
}

describe('a text as plain text', () => {
  it('keeps the words, their kinds and their other marks, without the mark of what was taken', () => {
    const plain = plainBlocks(blocks);
    expect(plain.map((b) => (b.kind === 'paragraph' ? b.name : b.kind))).toEqual([
      'quote',
      'text',
      'figure',
      'caption',
    ]);
    expect(marksOf(plain)).toEqual(['em', 'strong']);
    const first = plain[0];
    expect(first.kind === 'paragraph' && first.content.length).toBe(3);
  });

  it('gives a figure no id, so that it gets one of its own where it is put', () => {
    const made = plainBlocks(blocks)[2] as FigureBlock;
    expect(made.id).toBe('');
    expect(made.file).toBe(HASH);
  });

  it('changes nothing of what it was given', () => {
    plainBlocks(blocks);
    expect(figure.id).toBe('f1');
    expect(marksOf(blocks)).toEqual(['taken', 'taken', 'em', 'taken', 'strong', 'taken']);
  });
});
