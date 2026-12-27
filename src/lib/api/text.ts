/**
 * A text as it goes over to the core and comes back from it: its blocks, and what stands in their lines.
 * `crates/document/` has the same. How the project keeps it is in `project/model/schema.ts`, and how it is
 * read from there in `project/model/text.ts`.
 */

/** One work cited, with what is said about the place in it. */
export interface CiteItem {
  /** The id of the reference in the library. */
  id: string;
  /** Page numbers or another place in the work: "45", "45–67", "3.2". */
  locator?: string;
  /** What the locator counts, when not pages: chapter, line, verse, … */
  label?: string;
  /** Words before: "see", "cf." */
  prefix?: string;
  /** Words after: "and passim". */
  suffix?: string;
  /** The author is named in the sentence; the citation gives the year only. */
  suppressAuthor?: boolean;
}

export type CiteMode = 'normal' | 'intext';

/** How a stretch numbers its lines: not at all, counted from the first number given, or only by the numbers given. */
export type Numbering = 'none' | 'counted' | 'given';

/** The side the numbers stand on; nothing for the design's. */
export type Side = 'left' | 'right';

export interface InlineText {
  kind: 'text';
  text: string;
  marks: Record<string, Record<string, unknown> | true>;
}

export interface InlineCitation {
  kind: 'citation';
  items: CiteItem[];
  mode: CiteMode;
  /** The marks it has, as words have them. */
  marks?: InlineText['marks'];
}

export interface InlineFootnote {
  kind: 'footnote';
  content: Inline[];
  /** Where the note stands, when not where the design has its notes. */
  place?: 'foot' | 'end';
}

export interface InlineBreak {
  kind: 'break';
}

/** Mathematics in the line, in the notation of TeX. */
export interface InlineMath {
  kind: 'math';
  tex: string;
  /** The marks it has, as words have them. */
  marks?: InlineText['marks'];
}

/** How words point to what they point to: as it is called, by its number alone, by its name, or by the number of the page it stands on. */
export type RefForm = 'full' | 'number' | 'name' | 'page';

/**
 * Words that point to something that stands in the document: a figure, an
 * equation, or a part of it. What they say is what the document calls it.
 */
export interface InlineCrossRef {
  kind: 'crossref';
  /** The id of the figure or the equation, or of the element the part is made from. */
  target: string;
  form: RefForm;
  /** The marks it has, as words have them. */
  marks?: InlineText['marks'];
}

/**
 * A reference mark: a verse of the Bible, a page of Stephanus, a number of
 * Bekker. No part of the words; the design says how it is set.
 */
export interface InlineRefMark {
  kind: 'refmark';
  label: string;
  /** The marks it has, as words have them. */
  marks?: InlineText['marks'];
}

/** What a field says: `Says` in `crates/document/`, which tells what each is. */
export const SAYS = [
  'page',
  'pages',
  'title',
  'subtitle',
  'author',
  'date',
  'place',
  'affiliation',
  'email',
  'publisher',
  'edition',
  'isbn',
  'doi',
  'name',
  'number',
  'count',
  'next',
  'previous',
  'notes',
] as const;
export type Says = (typeof SAYS)[number];

/**
 * A name or a number that follows when what it says is another: the number
 * of the page, the title, the name of the chapter, how many figures there
 * have been. One letter of its text, and no part of the words.
 */
export interface InlineField {
  kind: 'field';
  says: Says;
  /** Of a name or a number of an element: which one, by the id of a level, or by how deep its name stands (`1`). */
  of?: string;
  /** How a count is written, by an example: `i`, `a`; nothing for figures. */
  written?: string;
  /** Of a count, by which words in the text point to it; nothing until some do. */
  id?: string;
  /** The marks it has, as words have them. */
  marks?: InlineText['marks'];
  /** The words that go with it, right before it and right after it: they are printed only where it says something. */
  before?: string;
  after?: string;
}

/**
 * What the writer said of one line by hand, where lines are numbered:
 * a mark at the start of the line — the first thing in its
 * paragraph, or the first after a line break. A number or label given by
 * hand, from which the count goes on (`lines.ts`); `counted: false` for a
 * line the count passes over; `hidden: true` for one that is counted and
 * never shows its number, `shown: true` for one that always does (never
 * both); words in the margin, the annotation; the line's indent, for verse;
 * and `continues: true` for a line that begins where the line before ended,
 * as the second part of a line shared by two speakers. What is
 * not said is left out. A mark that says nothing is not written.
 */
export interface InlineLineMark {
  kind: 'linemark';
  number?: string;
  counted?: false;
  hidden?: true;
  shown?: true;
  margin?: string;
  indent?: number;
  continues?: true;
}

export type Inline =
  | InlineText
  | InlineCitation
  | InlineFootnote
  | InlineBreak
  | InlineMath
  | InlineCrossRef
  | InlineRefMark
  | InlineField
  | InlineLineMark;

/** Where something stands, when it is not where the design has it: see `project/model/schema.ts`. */
export type Stand = 'left' | 'center' | 'right';

/**
 * A paragraph, of a kind. `name` is the id of its kind, `text`
 * for plain text; `indent` its steps of indentation, for items of lists and
 * any paragraph that is indented. A paragraph is lines, parted by line
 * breaks (`InlineBreak`); what is said of one line stands in a line mark at
 * its start. `numbering`, `every`, `side` and `only` are the settings of
 * the stretch it stands in: consecutive paragraphs with the same settings
 * are one stretch, numbered together, whatever their kinds (`lines.ts`).
 * `new` begins a new run of its kind, where two runs of one kind stand
 * together. `done` is said of a point to tick that is ticked, and of no
 * other paragraph; `short` of a caption. What is not said is left out when written.
 */
export interface ParagraphBlock {
  kind: 'paragraph';
  name: string;
  indent: number;
  /** Absent for a paragraph that is not numbered. */
  numbering?: Numbering;
  /** Every how many a number shows; absent for the design's. */
  every?: number;
  /** The side the numbers stand on; absent for the design's. */
  side?: Side;
  /** The one kind whose lines are counted, by its id; absent for every kind that is counted. */
  only?: string;
  /** The number the count of the stretch begins from, taken up at its first counted line; absent where it begins at the first number given. */
  from?: string;
  /** Begins a new run of its kind. */
  new?: true;
  /** A point to tick that is ticked. */
  done?: true;
  /** What a list of figures or of tables has for a caption, instead of what it says. */
  short?: string;
  content: Inline[];
}

/** A break of the page or of the column: the next text stands at the top of the next. */
export interface BreakBlock {
  kind: 'break';
  what: 'page' | 'column';
}

/** A picture. It is a file of the project. A caption is a paragraph after it. */
export interface FigureBlock {
  kind: 'figure';
  /** By which words in the text point to it. */
  id: string;
  /** Where it stands, when not where the design has figures. */
  align?: Stand;
  /** Whether the text flows around it, when not as the design says. */
  wrap?: boolean;
  /** The SHA-256 of what the file holds. */
  file: string;
  extension: string;
  name: string;
  alt: string;
  /** In hundredths of the width of the text. */
  width: number;
}

export interface EquationBlock {
  kind: 'equation';
  id: string;
  tex: string;
  align?: Stand;
}

/** Two texts side by side: an original and its translation. Each side holds paragraphs. */
export interface ParallelBlock {
  kind: 'parallel';
  left: Block[];
  right: Block[];
}

/** Figures, tables and equations that stand beside each other, each with its captions: after a figure or an equation, before a table. */
export interface RowBlock {
  kind: 'row';
  items: Block[];
}

export type Block =
  ParagraphBlock | BreakBlock | ParallelBlock | EquationBlock | FigureBlock | TableBlock | RowBlock;

/** A cell of a table. */
export interface TableCell {
  content: Block[];
  colspan: number;
  rowspan: number;
  /** Whether it is a heading of its column or its row. */
  header: boolean;
  align?: Stand;
}

/** A table. A caption is a paragraph before it. */
export interface TableBlock {
  kind: 'table';
  id: string;
  rows: TableCell[][];
  align?: Stand;
  wrap?: boolean;
  /** In hundredths of the width of the text; nought for as wide as it needs to be. */
  width: number;
}
