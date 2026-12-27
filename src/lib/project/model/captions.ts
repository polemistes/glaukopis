/**
 * Captions. A caption is a paragraph of a kind, *Caption* or *Table caption*
 * or one of the writer's own that is based on either, and is no part of what
 * it is said of. What holds it there is that the first keeps with what stands
 * before it and the other with what comes next: after an image or an equation,
 * and before a table. All that keep so go with one thing, as a caption and a
 * line with the source.
 *
 * On the pages it is the design that says which kinds keep with what
 * (`crates/pages/src/read/kept.rs`); here it is by these two kinds alone, for the
 * switch that gives a caption or takes it away, and for what goes along where
 * a thing is moved.
 */

import type { Block, Inline, ParagraphBlock } from '$lib/api/text';
import { CAPTION, captionSide, TABLE_CAPTION, type BasedKind } from './families';
import { afterCount, inlineText } from './text';

/** What can have a caption: an image, a table, an equation on a line of its own. */
export type Captioned = 'figure' | 'table' | 'equation';
export const CAPTIONED: readonly Captioned[] = ['figure', 'table', 'equation'];

/** The kind that a caption of something has from the start. */
export const captionKind = (of: Captioned): string => (of === 'table' ? TABLE_CAPTION : CAPTION);

/**
 * The captions of what stands at a place among others, from the first of them
 * up to the place after the last, the thing itself among them. `kindOf` tells
 * the kind of a paragraph, and nothing of what is none.
 */
export function withCaptions(
  count: number,
  at: number,
  kindOf: (n: number) => string | null,
  own: readonly BasedKind[] = [],
): { from: number; to: number } {
  const side = (n: number) => {
    const kind = kindOf(n);
    return kind === null ? null : captionSide(kind, own);
  };
  let from = at;
  while (from > 0 && side(from - 1) === 'before') from--;
  let to = at + 1;
  while (to < count && side(to) === 'after') to++;
  return { from, to };
}

/** Of the captions of one thing that which a list has it by: the first with a count in it, or else the first. */
export const listedOf = <T>(captions: readonly T[], hasCount: (caption: T) => boolean) =>
  captions.find(hasCount) ?? captions[0];

/** Whether something is counted in a caption, but in a note of it. */
export const isCounted = (caption: Pick<ParagraphBlock, 'content'>): boolean =>
  caption.content.some((i) => i.kind === 'field' && i.says === 'count');

/** What something in a text is without: a caption, or a number in that which it has. */
export interface Lacks {
  of: Captioned;
  what: 'caption' | 'count';
}

/** What a caption begins with, for a sort of thing: nothing where it is to have none. */
export type Begins = (of: Captioned) => ParagraphBlock | null;

/**
 * What is put there for that, where the document says any. A caption that is there gets nothing but its number: where
 * the document has none in what a caption begins with, it stays as it is.
 */
export function givenTo({ of, what }: Lacks, begins: Begins): ParagraphBlock | null {
  const caption = begins(of);
  return caption && (what === 'caption' || isCounted(caption)) ? caption : null;
}

/** What a block is, where it can have a caption. */
export const captionedOf = (b: Block): Captioned | null =>
  b.kind === 'figure' || b.kind === 'table' || b.kind === 'equation' ? b.kind : null;

/** The captions of something among some blocks: those before it, and those after it. */
export function captionsOf(
  blocks: readonly Block[],
  at: number,
  own?: readonly BasedKind[],
): ParagraphBlock[] {
  const kindOf = (n: number) => {
    const b = blocks[n];
    return b.kind === 'paragraph' ? b.name : null;
  };
  const { from, to } = withCaptions(blocks.length, at, kindOf, own);
  return blocks.slice(from, to).filter((b) => b.kind === 'paragraph');
}

/** Something with a caption about it: the caption before a table, and after anything else. */
export const captioned = (thing: Block, caption: ParagraphBlock): Block[] =>
  thing.kind === 'table' ? [caption, thing] : [thing, caption];

/** What the captions in a text say of the things in it, all by their place among what is set off in it (`BodyFacts.set`). */
export interface CaptionFacts {
  /** Of a thing with a caption, what that says beside its number. */
  words: Map<number, string>;
  /** Of a count in a caption, the thing that it counts. */
  of: Map<number, number>;
}

const countsIn = (line: readonly Inline[]): number =>
  line.reduce(
    (n, i) =>
      n +
      (i.kind === 'field' && i.says === 'count'
        ? 1
        : i.kind === 'footnote'
          ? countsIn(i.content)
          : 0),
    0,
  );

/** What is said in a caption: what comes after the first count in it, or all of it where nothing is counted. */
function saidIn({ content }: ParagraphBlock): string {
  const count = content.findIndex((i) => i.kind === 'field' && i.says === 'count');
  return (count < 0 ? inlineText(content) : afterCount(content, count)).trim();
}

/** What the captions in a text say, gone through in the order in which its facts are told. */
export function captionFacts(blocks: readonly Block[], own?: readonly BasedKind[]): CaptionFacts {
  const out: CaptionFacts = { words: new Map(), of: new Map() };
  let nth = 0;
  const visit = (list: readonly Block[]) => {
    /** Where the counts of each paragraph begin, and which each thing is. */
    const first = new Map<Block, number>();
    for (const b of list) {
      first.set(b, nth);
      if (b.kind === 'paragraph') nth += countsIn(b.content);
      else if (b.kind === 'parallel') {
        visit(b.left);
        visit(b.right);
      } else if (b.kind === 'row') visit(b.items);
      else if (captionedOf(b)) {
        nth++;
        if (b.kind === 'table')
          for (const row of b.rows) for (const cell of row) visit(cell.content);
      }
    }
    list.forEach((b, at) => {
      if (!captionedOf(b)) return;
      const captions = captionsOf(list, at, own);
      const thing = first.get(b)!;
      if (captions.length) out.words.set(thing, captions.map(saidIn).filter(Boolean).join(' '));
      for (const caption of captions)
        for (let n = 0; n < countsIn(caption.content); n++)
          out.of.set(first.get(caption)! + n, thing);
    });
  };
  visit(blocks);
  return out;
}
