/**
 * What a search reads of a text: its passages.
 *
 * A passage is a line of text as the writer wrote it: the name of an
 * element, a paragraph (of whatever kind, in a cell as well), the text of
 * a note, and the formula of an equation. The passages of a text are numbered in the order they are read,
 * and a note is read right after the passage it stands in, so that every
 * reader of the same text numbers them alike: this one, which reads the
 * text as `model/text.ts` gives it, `editors.ts`, which reads an editor, and
 * `replacing.ts`, which reads the project where it keeps the text.
 *
 * What is not text (a citation, a formula, words that point, a field, a note) stands
 * in a passage as one sign, U+FFFC, and nothing matches across it. Where
 * what stands outside the text is taken in, a citation stands as it is
 * shown, a formula as it is written in TeX, and words that point as what
 * they say; a note is one sign still, since its text is a passage of its own,
 * and so is a field, which is no word.
 *
 * Where a search crosses paragraphs, the lines of a text that
 * follow one another are read as one, joined by a paragraph separator
 * (`joined`). The name, a note, an equation and the paragraphs of a cell
 * stand apart, and are never joined; and an image, or a break of the page or
 * of the column, which are no lines, part what is before them from what is
 * after.
 */

import type { CiteItem, CiteMode } from '$lib/api/text';
import { pointingOf, type Pointing } from '$lib/project/model/schema';
import type { Block, Inline } from '$lib/api/text';

/** What stands in a passage for what is not text. */
export const NO_TEXT = '￼';

/** What stands between paragraphs that are read as one: the paragraph separator, U+2029. */
export const PARAGRAPH = '\u2029';

/** How what stands outside the text is shown, where it is taken in. */
export interface Labels {
  citation(items: CiteItem[], mode: CiteMode): string;
  crossref(target: string, by: Pointing): string;
}

export type PieceKind = 'text' | 'break' | 'citation' | 'math' | 'crossref' | 'field' | 'note';

/** A part of a passage: a run of text, or one thing that is not text. */
export interface Piece {
  kind: PieceKind;
  /** Where it begins in the text of the passage. */
  start: number;
  length: number;
}

export interface Passage {
  /** Its place among the passages of the name, or of the text, in the order they are read. */
  index: number;
  /** A line of text, the text of a note, or the formula of an equation. */
  kind: 'line' | 'note' | 'equation';
  text: string;
  pieces: Piece[];
  /** Of a note: the passage it stands in, and where in it. */
  within?: { passage: number; at: number };
  /** Of a line that is never joined to those around it: of a cell. */
  apart?: true;
  /** A line that begins a run of its own, as the first of a side of a parallel text does. */
  parted?: true;
}

/** What a thing that is no text stands as in a passage: the kind of piece, and its text. */
export interface Sign {
  kind: PieceKind;
  text: string;
}

const str = (value: unknown): string => (typeof value === 'string' ? value : '');

/**
 * What a thing in the line that is no text stands as in a passage, by its
 * name in the schema (`project/model/schema.ts`) and what it says (`attr`): the
 * one table every reader of a text follows, the three of the search and
 * the one of the citations that were found (`found/gather.ts`), so that
 * they all read the same text with the same offsets. A citation, a note,
 * a formula and words that point are one sign (or, where `labels` are
 * given, what is shown of them), and so is a field; a break of the line is a new line; a
 * number at a place and a line mark are nothing, since they are no part of
 * the words, and so is a formula without TeX or words that point to
 * nothing, which show nothing. Of what this version does not know,
 * nothing is said (`undefined`): each reader does with it what it can.
 */
export function signOf(
  name: string,
  attr: (key: string) => unknown,
  labels: Labels | null = null,
): Sign | null | undefined {
  switch (name) {
    case 'hard_break':
      return { kind: 'break', text: '\n' };
    case 'citation':
      return {
        kind: 'citation',
        text: labels
          ? labels.citation(
              citedItems(attr('items')),
              attr('mode') === 'intext' ? 'intext' : 'normal',
            )
          : NO_TEXT,
      };
    case 'footnote':
      return { kind: 'note', text: NO_TEXT };
    case 'math': {
      const tex = str(attr('tex')).trim();
      return tex ? { kind: 'math', text: labels ? tex : NO_TEXT } : null;
    }
    case 'crossref': {
      const target = str(attr('target'));
      if (!target) return null;
      return {
        kind: 'crossref',
        text: labels
          ? labels.crossref(target, pointingOf(attr('form'), attr('numbering'))) || '?'
          : NO_TEXT,
      };
    }
    case 'field':
      return { kind: 'field', text: NO_TEXT };
    case 'place':
    case 'linemark':
      return null;
    default:
      return undefined;
  }
}

/** The name in the schema of a thing in the line as `model/text.ts` gives it. */
const NODE_OF: Record<Exclude<Inline['kind'], 'text'>, string> = {
  break: 'hard_break',
  citation: 'citation',
  footnote: 'footnote',
  math: 'math',
  crossref: 'crossref',
  place: 'place',
  field: 'field',
  linemark: 'linemark',
};

/** The citations of a text as the reader sees them: only those that name a work. */
export function citedItems(items: unknown): CiteItem[] {
  return Array.isArray(items)
    ? (items as CiteItem[]).filter((i) => i && typeof i.id === 'string')
    : [];
}

/**
 * Makes passages one after the other. Each reader (of blocks, of an editor,
 * of the project) tells it what it meets, in the order it meets it.
 */
export class PassageMaker<Ref = undefined> {
  readonly passages: Passage[] = [];
  /** What each piece is, where the reader needs to find it again: by passage, by piece. */
  readonly refs: Ref[][] = [];
  readonly labels: Labels | null;
  /** How deep in the cells of tables the reader is: the lines there stand apart. */
  inCells = 0;
  /** Whether the next line begins a run of its own: see `part`. */
  #parted = false;

  constructor(labels: Labels | null) {
    this.labels = labels;
  }

  /**
   * Parts the lines before from those after, in a search across paragraphs:
   * the sides of a parallel text are each read by themselves, and what
   * follows the parallel text is not joined to its last side; nor what
   * follows an image, or a break of the page or of the column, to what is
   * before it.
   */
  part() {
    this.#parted = true;
  }

  /** Begins a passage. */
  begin(kind: Passage['kind'], within?: Passage['within']): Passage {
    const passage: Passage = {
      index: this.passages.length,
      kind,
      text: '',
      pieces: [],
      ...(within ? { within } : {}),
      ...(kind === 'line' && this.inCells > 0 ? { apart: true as const } : {}),
      ...(kind === 'line' && this.#parted ? { parted: true as const } : {}),
    };
    if (kind === 'line') this.#parted = false;
    this.passages.push(passage);
    this.refs.push([]);
    return passage;
  }

  /** Adds a piece to a passage. What is empty is not a piece. */
  put(passage: Passage, kind: PieceKind, text: string, ref?: Ref) {
    if (!text) return;
    passage.pieces.push({ kind, start: passage.text.length, length: text.length });
    this.refs[passage.index].push(ref as Ref);
    passage.text += text;
  }

  /**
   * Adds what a thing in the line that is no text stands as (`signOf`).
   * Returns what it was, so that the reader can read a note after the line;
   * nothing for what stands as nothing; `undefined` for what this version
   * does not know.
   */
  sign(
    passage: Passage,
    name: string,
    attr: (key: string) => unknown,
    ref: Ref,
  ): Sign | null | undefined {
    const sign = signOf(name, attr, this.labels);
    if (!sign) return sign;
    this.put(passage, sign.kind, sign.text, ref);
    return sign;
  }

  /**
   * Adds what stands in a note within the note that is read, as the text is read without an editor: its words, which `read`
   * adds, in brackets.
   */
  within(passage: Passage, ref: Ref, read: () => void) {
    this.put(passage, 'note', ' [', ref);
    read();
    this.put(passage, 'note', ']', ref);
  }

  /** Begins the passage of an equation, which is its formula where that is taken in, and nothing otherwise. */
  equation(tex: string, ref?: Ref): Passage {
    const passage = this.begin('equation');
    if (this.labels) this.put(passage, 'math', tex, ref);
    return passage;
  }
}

/** Reads the passages of a line of inline content, and of the notes in it after it. */
function line(
  maker: PassageMaker,
  inlines: Inline[],
  kind: 'line' | 'note',
  within?: Passage['within'],
): void {
  const passage = maker.begin(kind, within);
  const notes: { content: Inline[]; at: number }[] = [];
  for (const i of inlines) {
    if (i.kind === 'text') {
      maker.put(passage, 'text', i.text);
      continue;
    }
    const attrs = i as unknown as Record<string, unknown>;
    const sign = maker.sign(passage, NODE_OF[i.kind], (key) => attrs[key], undefined);
    // A note has none within it: the words of one stand in it as text already (`notesInBrackets` in `project/model/text.ts`).
    if (sign?.kind === 'note' && i.kind === 'footnote' && kind === 'line')
      notes.push({ content: i.content, at: passage.text.length - 1 });
  }
  for (const n of notes) line(maker, n.content, 'note', { passage: passage.index, at: n.at });
}

function blocks(maker: PassageMaker, list: Block[]): void {
  for (const b of list) {
    switch (b.kind) {
      case 'paragraph':
        line(maker, b.content, 'line');
        break;
      case 'parallel':
        maker.part();
        blocks(maker, b.left);
        maker.part();
        blocks(maker, b.right);
        maker.part();
        break;
      case 'figure':
      case 'break':
        maker.part();
        break;
      case 'table':
        maker.inCells++;
        for (const row of b.rows) for (const cell of row) blocks(maker, cell.content);
        maker.inCells--;
        break;
      case 'equation':
        maker.equation(b.tex);
        break;
      case 'row':
        blocks(maker, b.items);
        break;
    }
  }
}

/** The passages of the text of an element, from its blocks. */
export function bodyPassages(list: Block[], labels: Labels | null = null): Passage[] {
  const maker = new PassageMaker(labels);
  blocks(maker, list);
  return maker.passages;
}

/** The passage of the name of an element. */
export function titlePassage(inlines: Inline[]): Passage {
  const maker = new PassageMaker(null);
  line(maker, inlines, 'line');
  return maker.passages[0];
}

/** Lines read as one, where a search crosses paragraphs. */
export interface Joined {
  /** The texts of the passages, with a paragraph separator between each and the next. */
  text: string;
  /** The passages, in order. */
  passages: Passage[];
  /** Where each passage begins in the text. */
  starts: number[];
}

/**
 * The passages of a text as a search across paragraphs reads them: the
 * lines that follow one another as one, and what stands apart by itself. A
 * note is read by itself, and does not part the lines around it, since it
 * stands within one of them.
 */
export function joined(passages: Passage[]): Joined[] {
  const out: Joined[] = [];
  let run: Joined | null = null;
  for (const p of passages) {
    if (p.kind === 'note') {
      out.push({ text: p.text, passages: [p], starts: [0] });
      continue;
    }
    if (p.parted) run = null;
    if (p.kind !== 'line' || p.apart) {
      run = null;
      out.push({ text: p.text, passages: [p], starts: [0] });
      continue;
    }
    if (run) {
      run.text += PARAGRAPH;
      run.starts.push(run.text.length);
      run.passages.push(p);
      run.text += p.text;
    } else {
      run = { text: p.text, passages: [p], starts: [0] };
      out.push(run);
    }
  }
  return out;
}

/**
 * Which passage of lines read as one a place in them is in, and where in
 * it. A place just after a paragraph separator is at the beginning of the
 * passage after it; one just before, at the end of the passage before.
 */
export function placeIn(j: Joined, offset: number): { passage: number; offset: number } {
  let low = 0;
  let high = j.starts.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (j.starts[mid] <= offset) low = mid;
    else high = mid - 1;
  }
  return { passage: j.passages[low].index, offset: offset - j.starts[low] };
}

/**
 * How far into a text each of its passages begins, all its lines read one
 * after the other with a paragraph separator between them. A place counted
 * so moves by the length of what is put in before it, whether paragraphs
 * are joined or split by it. A note stands in a line, and is counted for
 * nothing.
 */
export function startsOf(passages: Passage[]): number[] {
  let far = 0;
  return passages.map((p) => {
    const start = far;
    if (!p.within) far += p.text.length + 1;
    return start;
  });
}

/** Which passage a place so far into a text is in (`startsOf`), and where in it. */
export function placeAt(passages: Passage[], far: number): { passage: number; offset: number } {
  let at = { passage: 0, offset: 0 };
  startsOf(passages).forEach((start, passage) => {
    const { within, text } = passages[passage];
    if (!within && start <= far) at = { passage, offset: Math.min(far - start, text.length) };
  });
  return at;
}

/** Which piece of a passage a place in it is in: the last that begins at or before it. */
export function pieceAt(passage: Passage, offset: number): number {
  let low = 0;
  let high = passage.pieces.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (passage.pieces[mid].start <= offset) low = mid;
    else high = mid - 1;
  }
  return low;
}

/**
 * A place of a passage read without what stands outside the text, in the
 * same passage read with it: the pieces are the same, and only what is no
 * text is longer.
 */
export function translate(plain: Passage, shown: Passage, offset: number): number {
  if (!plain.pieces.length || plain.pieces.length !== shown.pieces.length) return offset;
  const k = pieceAt(plain, offset);
  const a = plain.pieces[k];
  const b = shown.pieces[k];
  if (a.kind === 'text' || a.kind === 'break')
    return b.start + Math.min(offset - a.start, b.length);
  return offset <= a.start ? b.start : b.start + b.length;
}
