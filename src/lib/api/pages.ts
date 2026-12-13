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

/**
 * A length that was asked to be more or less, and not fixed: so much more
 * than it would be if nothing were said here, less where it is below nought.
 * So it follows what it is laid over, the design or what is said of more. A
 * plain number in its place is fixed: so much, whatever else is said.
 * Wherever a length is said, in a change of a design and in an adjustment,
 * it may be said in either way.
 */
export interface More {
  by: number;
}

/** In what surroundings something was asked for: without them it does nothing. */
export interface AskedIn {
  /** The words as they are printed. */
  words: string;
  /** How wide the room of their line was. */
  width: number;
  font: string;
  size: number;
}

/**
 * What is said of one place alone (`project/model/changing/designs.ts`), as
 * the core is told of it. What is said, by what it is made at:
 *
 * - `paragraph`, also a heading, a note or a caption, from its first letter
 *   to the place after its last: settings as a style says them, `size`.
 * - `words`: the same, of the words from the one place to the other.
 * - `space`, the letters between two words: its `width`.
 * - `line`, from its first letter to the place after its last: `spaces`, as
 *   `{ over: r }`, wider than in a line whose spaces are `r` from their best
 *   (`MapLine.spaces`), or `{ under: r }`, closer; or `whole`, true: these
 *   words are a line of their own, as they were. The first is always asked.
 * - `picture`, its place: its `width`.
 * - `page`, by the first letter of its text (`PageMap.from`), with which it
 *   goes: `width`, `height` and the margins by their names.
 * - `box`, the same with the name of the box: `width` and `height`.
 */
export interface AdjustedAt {
  id: string;
  element: string;
  on: 'paragraph' | 'line' | 'words' | 'space' | 'picture' | 'box' | 'page';
  from?: Omit<Spot, 'element'>;
  to?: Omit<Spot, 'element'>;
  box?: string;
  said: Record<string, unknown>;
  /** It was asked for in these surroundings, and does nothing in others. */
  asked?: AskedIn;
}

export interface PagesRequest {
  /** Tells the pages from others that are shown at the same time. */
  key: string;
  document: LeanDocument;
  /** The reference style by its id, and as the document holds it. */
  style: string;
  styleXml?: string;
  /** The design the document holds; the plain one where nothing is given. */
  design?: Design;
  /**
   * What is said otherwise than the design has it, each laid on what those
   * before it came to: by the element that holds the design, by those
   * between that and the document, by the document.
   */
  changes?: DesignChanges[];
  /** The same by elements of the document, by their ids: it holds in each and in all that stands under it. */
  within?: Record<string, DesignChanges>;
  adjusted?: AdjustedAt[];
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
  /** What was asked for in surroundings that are no more, by its id: it does nothing now. */
  asleep?: string[];
  /** What elements without a name are called, by their ids: the division of the document that each is, a scene. */
  called?: Record<string, string>;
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
  /** How wide the room is that it was set in, where that is another than its own width. */
  room?: number;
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
  /** Where the design says it, for all pages like this: `pages/text/boxes/number`. */
  path?: string;
  /** There is one of it for each thing it carries, beside its line. */
  byLine?: boolean;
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
  /** Where the design says its size and its margins, each by its path: `pages/text/inner`. Those of `pages/text/` hold for all pages that say nothing else. */
  paths?: Record<Margin | 'width' | 'height', string>;
  /**
   * The elements that this is a page of, by their ids, the nearest first:
   * each begins a page, and nothing of what stands after it is on this one.
   * What is said of the pages within one of them holds for all of its.
   */
  within?: string[];
  /** The first letter of the text that stands on it, with which what is said of this page alone goes. */
  from?: Spot;
  boxes: MapBox[];
}

export type Margin = 'inner' | 'outer' | 'top' | 'foot';

/** A text on a page whose look is asked for, as its map tells of it. */
export interface LookAsked extends Spot {
  kind: MapThing['kind'];
  style: string;
  /** What is asked for is how the letter there looks, and not the text. */
  letter?: boolean;
  /** The place after the last letter that is asked about, where the words are to be told. */
  to?: number;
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

/** How a text is set, and where the design says it. */
export interface LookTold {
  look: TextLook;
  /**
   * Where a setting is said for everything like this: what stands before its
   * name in the path of a change, `styles/heading-1`. Nothing of a word that
   * looks as the text it stands in.
   */
  path?: string;
  /** The settings that are said elsewhere, nearer than that, each by its whole path: by the box the text stands in. */
  paths?: Record<string, string>;
  /** The words that were asked about, as they are printed. */
  words?: string;
  /** Of the name of an element: which division of the document that is, by its name. */
  division?: string;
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
  call<LookTold | null>('pages_look', { key, asked });

/** Lets go of the pages of a key, which are no longer shown. */
export const pagesStop = (key: string) => call<void>('pages_stop', { key });
