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
import { CAPTION, CAPTION_NUMBER, captionSide, TABLE_CAPTION, type BasedKind } from './families';
import { saysSame } from './numberings-read';
import { TARGET } from './schema';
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

/** A caption of something, by its kind, and what is written in it. */
export interface WrittenCaption {
  of: Captioned;
  kind: string;
  content: Inline[];
}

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

// ---- what one begins with, and what it is to begin with instead ----

/** What stands for a count, for another field, and for all else that is no text, in the letters of a caption. */
const [COUNT, FIELD, OTHER] = ['\uE000', '\uE001', '\uFFFC'];
/** What goes on after a count in what a caption begins with, of the kind of words of that; and what may stand between that and the writer's words. */
const GOES_ON = /^[\s\p{Pe}\p{Pd}.,:;|·•\uE000\uE001]*/u;
const AFTER = /^[\s.,:;|·•)\]}–—]*/u;

const kindOf = (i: Inline): unknown => {
  const kind = 'marks' in i ? i.marks?.kind : null;
  return kind && typeof kind === 'object' ? kind.name : null;
};
const targetOf = (i: Inline): unknown => {
  const target = 'marks' in i ? i.marks?.[TARGET] : null;
  return target && typeof target === 'object' ? target.id : null;
};

/**
 * Whether the words before a count are what it counts, as *Figure* and *(* are: one word; or a few, where a stop comes
 * after the number, and words after that. A bracket after a word opens round the number alone.
 */
function isLabel(before: string, after: string): boolean {
  if (/[,;:!?]|[\p{L}\p{N}]\s*[([]$/u.test(before)) return false;
  const words = before.match(/[\p{L}\p{M}\p{N}]+/gu)?.length ?? 0;
  return words < 2 || (words < 4 && /^(?:[.:)\]–—\u2002\u2003]|\s*\|)\s*\S/u.test(after));
}

/**
 * How much of a caption is what it begins with and not the writer's own words, in letters, what is no text being as one:
 * its first count with the words before it, which are its label or of the kind of words that captions begin with, and the
 * stop and the space after it; or, without a count, a word of the kind *Caption number*. Nothing where the first count
 * stands among the writer's words.
 */
function beginningOf(content: readonly Inline[], kinds: readonly unknown[]): number | null {
  let all = '';
  /** So much at the start is of those kinds. */
  let lead = 0;
  for (const i of content) {
    const letters =
      i.kind === 'text'
        ? i.text.replace(/[\uE000\uE001]/g, OTHER)
        : i.kind !== 'field'
          ? OTHER
          : i.says === 'count'
            ? COUNT
            : FIELD;
    if (lead === all.length && kinds.includes(kindOf(i))) lead += letters.length;
    all += letters;
  }
  const withAfter = (end: number) => end + AFTER.exec(all.slice(end))![0].length;
  const at = all.search(/[\uE000\uFFFC]/);
  const [before, after] = [all.slice(0, at), all.slice(at + 1)];
  if (all[at] === COUNT && (lead >= at || isLabel(before, after))) {
    const more = GOES_ON.exec(all.slice(at + 1, Math.max(lead, at + 1)))!;
    return withAfter(at + 1 + more[0].length);
  }
  const led = all.slice(0, lead);
  const isNumber = lead && kindOf(content[0]) === CAPTION_NUMBER;
  if (isNumber && !led.includes(COUNT) && isLabel(led, '')) return withAfter(lead);
  return all.includes(COUNT) ? null : 0;
}

/** A line parted after so many letters, what is no text being as one. */
function parted(content: readonly Inline[], letters: number): [before: Inline[], after: Inline[]] {
  const [before, after]: [Inline[], Inline[]] = [[], []];
  let left = letters;
  for (const i of content) {
    if (!left) after.push(i);
    else if (i.kind === 'text' && i.text.length > left) {
      before.push({ ...i, text: i.text.slice(0, left) });
      after.push({ ...i, text: i.text.slice(left) });
      left = 0;
    } else {
      before.push(i);
      left -= i.kind === 'text' ? i.text.length : 1;
    }
  }
  return [before, after];
}

/** Whether a caption begins with some words and fields already, whatever these are known by. The space to write on from may be gone where nothing is written. */
function beginsSo(content: readonly Inline[], begins: readonly Inline[]): boolean {
  const pieces = (line: readonly Inline[]) =>
    line.flatMap((i): { of: string; marks: unknown }[] => {
      const { [TARGET]: _target, ...marks } = ('marks' in i && i.marks) || {};
      if (i.kind === 'text') return [...i.text].map((of) => ({ of, marks }));
      if (i.kind !== 'field') return [{ of: OTHER, marks }];
      const { says, of, written, before, after } = i;
      return [{ of: JSON.stringify([says, of, written, before, after]), marks }];
    });
  const there = pieces(content);
  return pieces(begins).every(({ of, marks }, n) =>
    there[n] ? there[n].of === of && saysSame(there[n].marks, marks) : !of.trim(),
  );
}

/** Words and fields with a space to write on from, where they end in none, as the number of an equation. */
export function spaced(begins: readonly Inline[]): Inline[] {
  const last = begins.at(-1);
  const isParted = !last || (last.kind === 'text' && /\s$/u.test(last.text));
  return isParted ? [...begins] : [...begins, { kind: 'text', text: ' ', marks: {} }];
}

/** What is done to a caption for it to begin as others are to: so many letters go from its start, and this comes there. */
export interface Begun {
  letters: number;
  begins: Inline[];
}

/**
 * That, where a caption does not begin so. What words point to in what goes is in what comes: a count is the same count,
 * and words that are a target are one still; a caption that has no such place for it is left as it is, and so is one whose number stands
 * among the writer's own words.
 */
export function begunAs(content: readonly Inline[], begins: readonly Inline[]): Begun | null {
  if (begins.length && beginsSo(content, begins)) return null;
  const letters = beginningOf(
    content,
    [CAPTION_NUMBER, ...begins.slice(0, 1).map(kindOf)].filter(Boolean),
  );
  if (letters === null || !(letters || begins.length)) return null;
  const [was, written] = parted(content, letters);
  const ids = was.flatMap((i) => (i.kind === 'field' && i.id ? [i.id] : []));
  const targets = [...new Set(was.map(targetOf).filter(Boolean))];
  const now = (written.length ? spaced(begins) : begins).map((i): Inline => {
    const isMarked = i.kind === 'field' || (i.kind === 'text' && i.text.trim());
    const one =
      targets.length && isMarked
        ? { ...i, marks: { ...i.marks, [TARGET]: { id: targets[0] } } }
        : i;
    return one.kind === 'field' && one.says === 'count' && ids.length
      ? { ...one, id: ids.shift() }
      : one;
  });
  const isLost =
    targets.length > 1 ||
    (targets.length && !now.length && !written.some((i) => targetOf(i) === targets[0]));
  return ids.length || isLost ? null : { letters, begins: now };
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
