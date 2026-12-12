/**
 * The pages of a document, made by Glaukopis itself and kept by a child of
 * the core while they are shown. Mirrors `commands/pages.rs`.
 *
 * A document is sent for its pages whenever something in it changes, lean:
 * the texts that were sent before are named by their stamps alone. Back come
 * how many pages there are and which of them are others than before; the
 * pictures of those in view, and their maps, are then asked for.
 */

import { call } from './backend';
import type { LeanDocument } from './documents';

/** One step of the way to a text within an element: see `Step` in `crates/core/src/pages/reading.rs`. */
export type Step =
  /** The name of the element. */
  | 'name'
  /** A paragraph or another thing, by its number in the text it stands in. */
  | { block: number }
  /** What is said of a figure or a table. */
  | 'caption'
  /** A cell of a table, by its row and its number there. */
  | { cell: [number, number] }
  /** One of two texts that stand beside each other: 0 the left, 1 the right. */
  | { side: number }
  /** One of several things in a row. */
  | { of: number }
  /** The note that stands at a place in a paragraph. */
  | { note: number };

/** Where a text stands in the document: the element it is of, and the way to it there. */
export interface TextPlace {
  element: string | null;
  steps: Step[];
}

/**
 * A letter of a text: so far into it in units of UTF-16, where each thing
 * that is no text counts one, as the positions of an editor do.
 */
export interface Spot extends TextPlace {
  at: number;
}

/** The design of a document: how its text looks and its pages are made. The core's to read (`pages/design.rs`). */
export type Design = Record<string, unknown>;

/**
 * What a document says otherwise than its design, each by its path in it,
 * `styles/text/size`; in a name of the path `~1` is a `/` and `~0` a `~`.
 */
export type DesignChanges = Record<string, unknown>;

export interface PagesRequest {
  /** Tells the pages from others that are shown at the same time. */
  key: string;
  document: LeanDocument;
  /** The reference style by its id, and as the document holds it. */
  style: string;
  styleXml?: string;
  /** The design the document holds; the plain one where nothing is given. */
  design?: Design;
  changes?: DesignChanges;
}

/** A page, as far as the window must know it before it is drawn. Lengths in points. */
export interface PageOf {
  /** Another where anything on the page that is seen is another than it was. */
  stamp: number;
  width: number;
  height: number;
  /** Its number as it is printed, in roman where they are so; empty where its pages are not numbered. */
  label: string;
  /** The element whose pages these are, where that has pages of its own. */
  on?: string;
}

/** Something the writer is to know of the pages. */
export type Trouble =
  /** The file of a picture is not there, and its place is left grey. */
  | { kind: 'picture'; page: number; name: string; place: TextPlace }
  /** A box has more to carry than it has room for, and nothing after it takes the rest. */
  | { kind: 'over'; page: number; box: string }
  /** A work that is cited and nothing is known of, by its id. */
  | { kind: 'work'; id: string }
  /** What else was said while the document was read. */
  | { kind: 'said'; words: string };

export interface PagesMade {
  pages: PageOf[];
  /** No page faces another. Else the first is at the right, and the second and the third face each other. */
  single: boolean;
  trouble: Trouble[];
}

/** A page drawn, as it is when it is cut. */
export interface PageDrawn {
  /** Counted from 1. */
  number: number;
  stamp: number;
  svg: string;
}

/**
 * Some letters of a line that stand together, a word or what is made of one
 * thing: from where on the page and how wide, and the first place in the
 * writer's text that it came from and the one after it. What was made of one
 * thing, as a citation, has that thing's place in all its words.
 */
export type MapWord = [x: number, width: number, from: number, to: number];

export interface MapLine {
  x: number;
  /** Where its letters stand. */
  base: number;
  /** The top of the line, and how high it is. */
  y: number;
  width: number;
  height: number;
  /**
   * How far its spaces are from their best: 1 the widest they are to be, -1
   * the closest. Nothing where they are as wide as they are in the font.
   */
  spaces?: number;
  words: MapWord[];
}

/** What stands in a box. */
export interface MapThing {
  kind: 'text' | 'note' | 'caption' | 'picture' | 'formula';
  /** The text it is, or the thing that stands in one. */
  place: TextPlace;
  /** The name of its style in the design. */
  style: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** By how many degrees it is turned about its middle. */
  turn?: number;
  /** Of a text: those of its lines that stand here. */
  lines?: MapLine[];
}

export interface MapBox {
  /** Its name in the design of its page. */
  name: string;
  carries: 'text' | 'beside' | 'part' | 'name' | 'picture' | 'notes' | 'words' | 'nothing';
  /** Which part, by its name; which words, with their fields, `{page}`, as they are written. */
  said?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** By how many degrees it is turned about its middle, with all that is in it: what is in it is told of as if it were not. */
  turn?: number;
  things: MapThing[];
}

/** What stands where on a page, in points from its top left corner, what is in front last. */
export interface PageMap {
  number: number;
  stamp: number;
  /** It stands at the left of the spine. */
  left: boolean;
  /** How wide its margins are, the inner being that at the spine. None of a page that is left empty. */
  margins?: Record<Margin, number>;
  boxes: MapBox[];
}

export type Margin = 'inner' | 'outer' | 'top' | 'foot';

/** A text on a page whose look is asked for, as its map tells of it. */
export interface LookAsked extends Spot {
  kind: MapThing['kind'];
  style: string;
  /** What is asked for is how the letter there looks, and not the text. */
  letter?: boolean;
}

/**
 * How a text is set, by the names that a style of the design says it with
 * (`Look` in `crates/core/src/pages/settings.rs`), also what nobody said.
 * Lengths in points. Named here is what the window speaks of.
 */
export interface TextLook {
  /** The family of the font. */
  font: string;
  size: number;
  /** From one line to the next. */
  lineSpacing: number;
  align: string;
  [name: string]: unknown;
}

/** Where a letter of the text stands on the pages. */
export interface Found {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The kind of the error that says that texts were not sent and are not kept: the document is then to be sent whole. */
export const LACKING = 'lacking';

/** Makes the pages of a document, or has those made before for its key follow what has changed. */
export const pagesMake = (request: PagesRequest) => call<PagesMade>('pages_make', { request });

/** The pages drawn, those asked for that there are. */
export const pagesDrawn = (key: string, numbers: number[]) =>
  call<PageDrawn[]>('pages_drawn', { key, numbers });

export const pagesMaps = (key: string, numbers: number[]) =>
  call<PageMap[]>('pages_maps', { key, numbers });

/**
 * Where a letter stands, or else the nearest that is printed of the same
 * text, or else its element: the first place at or after the page `from`
 * where it is printed more than once. Nothing where none of it is printed.
 */
export const pagesFind = (key: string, spot: Spot, from?: number) =>
  call<Found | null>('pages_find', { key, spot, from });

/** How a text that stands on the pages is set, or a word of it; nothing of what is no text. */
export const pagesLook = (key: string, asked: LookAsked) =>
  call<TextLook | null>('pages_look', { key, asked });

/** Lets go of the pages of a key, which are no longer shown. */
export const pagesStop = (key: string) => call<void>('pages_stop', { key });
