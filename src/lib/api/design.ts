/**
 * What the window shows of the design of a document where its text is
 * written: how tables and figures stand there, the numbers of its
 * headings, figures, tables, formulas and counts, and what fields say, told by what makes its pages.
 * Mirrors `commands/design.rs` and `crates/core/src/export/form/window.rs`.
 */

import { call } from './backend';
import type { Numbering } from './numberings';
import type { OutlineDocument, OwnKind } from './documents';
import type { Design, DesignChanges, PagesRequest } from './pages';
import type { TemplatePages } from './templates';

/** Where something stands across the page of which nothing is said. */
export type Stands = 'left' | 'center' | 'right';

/** A design as it is asked with: the plain one where none is given, and what is said otherwise, one laid on the other. */
export interface DesignSaid {
  design?: Design;
  changes?: DesignChanges[];
  /** The kinds of paragraph and of words of the writer's own, for how each is set. */
  kinds?: OwnKind[];
}

/** What a text shows of how a kind is set on the pages: only what is otherwise than the running text. */
export interface ShownKind {
  italic?: boolean;
  bold?: boolean;
  caps?: 'none' | 'small' | 'upper';
  /** `#rrggbb`, as the pages have it. */
  colour?: string;
  /** What stands before its words and after them, as it is said: `@quotation-mark` is that of the language of the text. */
  signBefore?: string;
  signAfter?: string;
  /** Of a kind that makes a list, what stands before its points, by how deep they stand: the last holds for those deeper too. */
  signs?: ShownSign[];
}

/** What stands before a point of a list: a sign; or a number as `form` writes one, by an example, and what is about it. */
export interface ShownSign {
  before: string;
  form?: string;
  after?: string;
}

/** How pictures stand, or tables, of which nothing is said. */
export interface ShownThings {
  stand: Stands;
  /** The text goes round one that stands at a side. */
  around: boolean;
}

/** How far from the text its numbers in a margin stand where it is shown without its pages, and the writer's words there. */
export interface ShownVerse {
  /** The side the words in the margin stand at; nothing for the other side than the numbers. */
  annotations?: 'left' | 'right';
  /** How far from the text the numbers stand, and the words: across from the numbers, and at their side. */
  numbersGap: number;
  acrossGap: number;
  besideGap: number;
}

/** What a text shows of the design of its document. Lengths are in points. */
export interface DesignShown {
  /** The pages, as a list tells of them. */
  pages: TemplatePages;
  /** How far each step of Tab sets a paragraph in. */
  step: number;
  verse: ShownVerse;
  figures: ShownThings;
  tables: ShownThings;
  /** Which lines a table has, and whether its headings are bold. */
  lines: {
    top: boolean;
    head: boolean;
    foot: boolean;
    rows: boolean;
    columns: boolean;
    sides: boolean;
    bold: boolean;
  };
  /** Where a formula on a line of its own stands. */
  equations: Stands;
  /** The styles of the design that a paragraph can be set in, as the text of a box is, by their names. */
  styles: string[];
  /** How each kind of paragraph and of words is set, by its id, where that is otherwise than the running text. */
  kinds: Record<string, ShownKind>;
  /** The numberings of the document type, in their order. */
  numberings?: Numbering[];
}

/**
 * A number as it is written: before the thing, *Figure 2.*; where it is spoken of, *Figure 2*; and alone, *2*. Of an
 * image that is called by the count in its caption nothing stands before it, and `whole` is empty.
 */
export interface Written {
  whole: string;
  called: string;
  number: string;
  /** Of an image, a table or a formula, the label it has: `figure`, `table`, `equation` or a name of the writer's own; none where it is left out. */
  label?: string;
}

/** The numbers of a document as its pages print them. */
export interface DesignNumbers {
  /** Of every element that has one, by its id. */
  elements: Record<string, Written>;
  /** Of every figure, table, formula and count, by its id; one without a number has what such things are called. */
  things: Record<string, Written>;
  /** What every other field says, by its id; one that only the pages can tell of is not there. */
  fields: Record<string, string>;
  /** The elements that have a name which is not printed, by their ids. */
  unprinted?: string[];
  /** What every element is that is of a level or an other part, by the id of that: `chapter`. */
  is: Record<string, string>;
  notes: NotesCounted;
  /** What the program prints in every half title, title block and contents, line by line, by its id. */
  made: Record<string, MadeLine[]>;
}

/** How the pages count the notes. */
export interface NotesCounted {
  /** Where they stand of which nothing is said. Those that are said to stand at the other place are counted by themselves. */
  at: 'foot' | 'end';
  /** The elements that they are counted from 1 again in, by their ids. Where that is on every page none is told: only the pages know it. */
  anew: string[];
}

/** A line that the program makes, as it is printed, but for the number of a page. */
export interface MadeLine {
  words: string;
  /** Of an entry of a contents: how deep the name that it tells of stands, 1 for the first; nought of all else. */
  level: number;
  /** The id of that element. */
  element?: string;
}

/** A document of which the numbers are asked for, without its texts, and the design it has. */
export interface NumbersAsked extends DesignSaid {
  document: OutlineDocument;
  /** What is said of the design within elements of it, by their ids. */
  within?: Record<string, DesignChanges>;
  /** The designs of elements of it that have a document type of their own, by their ids, and their kinds. */
  types?: PagesRequest['types'];
  /** What there is within elements of it of kinds that it has not itself, by their ids. */
  kindsWithin?: PagesRequest['kindsWithin'];
  /** What is said of the name of one element alone: that it is to have no number, or how it is written. */
  adjusted?: PagesRequest['adjusted'];
}

/** What a text shows of a design. */
export const designShown = (said: DesignSaid) => call<DesignShown>('design_shown', { said });

/** The numbers of a document. */
export const designNumbers = (asked: NumbersAsked) =>
  call<DesignNumbers>('design_numbers', { asked });
