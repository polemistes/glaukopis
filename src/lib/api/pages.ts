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
import type { KindFamily, LeanDocument, OwnKind } from './documents';
import type { NumberPosition } from './numberings';

/** One step of the way to a text within an element: see `Step` in `crates/pages/src/read/reading.rs`. */
export type Step =
  /** The name of the element. */
  | 'name'
  /**
   * Its number, where that stands in a box by itself apart from its name
   * (`together: apart`): the program's, and no letter of it the writer's.
   */
  | 'number'
  /** A paragraph or another thing, by its number in the text it stands in. */
  | { block: number }
  /** A cell of a table, by its row and its number there. */
  | { cell: [number, number] }
  /** One of two texts that stand beside each other: 0 the left, 1 the right. */
  | { side: number }
  /** One of what stands in a row: the things beside each other, with the captions among them. */
  | { of: number }
  /** The note that stands at a place in a paragraph. */
  | { note: number }
  /**
   * A paragraph that the program makes there, as an entry of a contents, a
   * work in a bibliography or a line of a title page, by its number among
   * those. It is no text of the writer's: nothing can be said of it alone.
   */
  | { made: number }
  /** A line that a box prints itself, in no element: 0 where its text goes on on another page, 1 where it comes from one. */
  | { onward: number };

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

/**
 * The design of a document: how its text looks and its pages are made. The core's to read (`crates/pages/src/read/design.rs`).
 * Its `kinds` has what is said of each kind (`KindOfDesign`), by its id, and its `ordinary` is the id of the ordinary kind of
 * the document, which is text where nothing is said.
 */
export type Design = Record<string, unknown>;

/**
 * What a design says of a kind of paragraph or of words besides how it looks, `kinds/<id>` in it. A kind is there in a
 * document where its design says a name of it. A change can say each to be null, and it is then not said.
 */
export interface KindOfDesign {
  /** What it is called. */
  name?: string;
  /** The id of the kind that it is based on. */
  basedOn?: string;
  /** What a paragraph that is given the kind begins with: words with fields in them, and the kind of words that they are of. */
  begins?: { text: string; kind: string };
  /** Whether it stands in the menu of the kinds of paragraph, where nothing of the document is of it either. */
  menu?: boolean;
  /** The same of the menu of the kinds of words. */
  wordsMenu?: boolean;
  /** Whether it is part of the text that is printed. It is where nobody says it. */
  printed?: boolean;
  /**
   * Whether every space and sign of it stays as it is typed, and nothing typed or pasted in it is made into anything else. It
   * is not so where nobody says it.
   */
  asWritten?: boolean;
}

/**
 * What a document says otherwise than its design, each by its path in it,
 * `styles/text/size`; in a name of the path `~1` is a `/` and `~0` a `~`.
 */
export type DesignChanges = Record<string, unknown>;

/** In what surroundings something was asked for: without them it does nothing. */
export interface AskedIn {
  /** The words as they are printed: of a paragraph all of them. */
  words: string;
  /** How wide the room of their line was; nought of a paragraph, whose lines may each have another. */
  width: number;
  font: string;
  size: number;
}

/**
 * What is said of one place alone (`project/model/changing/designs.ts`), as
 * the core is told of it. What is said, by what it is made at:
 *
 * - `paragraph`, also a heading, a note or a caption, from its first letter
 *   to the place after its last: settings as a style says them, `size`;
 *   among them `moreLines`, so many lines more than it would have, or fewer,
 *   which it comes to as far as its spaces and letters may give. That is asked
 *   in the words of the paragraph (`asked`), and stands by itself, apart from
 *   what else is said of it.
 * - `words`: the same, of the words from the one place to the other.
 * - `space`, the letters between two words: its `width`.
 * - `line`, from its first letter to the place after its last: `spaces`, as
 *   `{ over: r }`, wider than in a line whose spaces are `r` from their best
 *   (`MapLine.spaces`), or `{ under: r }`, closer; or `whole`, true: these
 *   words are a line of their own, as they were. The first is always asked.
 * - `picture`, its place: its `width`.
 * - `table`, its place: what the style `table` says, its `width` among it. The
 *   same of a column, a row or a cell of it alone, counted from 1, a cell by
 *   its row and its number there: `column-1:columnWidth`, `row-2:weight`,
 *   `cell-2-3:align`, each laid over the one before it in that order. After
 *   the colon stands any setting of a text, of which a ground, a border and
 *   the room within them are of the cell as a whole; or one of those that only
 *   cells have (`SettingsKnown.cell`): `columnWidth`, the least `height`
 *   of a row, where what is in it `stands`, and the `point` its figures are
 *   lined up by. What is said of a column is of the cells that stand in it
 *   alone, and what is said of a row of those that are written in it.
 * - `page`, by the first letter of its text (`PageMap.from`), with which it
 *   goes: `width`, `height` and the margins by their names.
 * - `box`, the same with the name of the box: `width` and `height`.
 * - `kept`, the first letter of a page when the pages were kept, one for
 *   each page that has text: `page`, the number it had then. The pages are
 *   held to begin there as far as paragraphs near can give a line (`Given`).
 *
 * A box that was drawn on one page, which no design has, is such an
 * adjustment too, `drawn`: its name is its own, and `said` is all of it, as a
 * design says a box (`BoxSaid`). It stands on the page that has the letter it
 * is made at. Without one, or with one that is in what it names, it goes
 * with what it names: it stands on the page where the text comes to the
 * place where that was written. What it names, an element or a picture, is
 * out of the text it was written in, and begins in the first such box that
 * comes; what has no room there goes on in the next that names it.
 */
export interface AdjustedAt {
  id: string;
  element: string;
  on:
    | 'paragraph'
    | 'line'
    | 'words'
    | 'space'
    | 'picture'
    | 'table'
    | 'box'
    | 'page'
    | 'after'
    | 'tie'
    | 'kept'
    | 'numbers';
  from?: Omit<Spot, 'element'>;
  to?: Omit<Spot, 'element'>;
  box?: string;
  /** The box is this, and no design has it. */
  drawn?: true;
  said: Record<string, unknown>;
  /** It was asked for in these surroundings, and does nothing in others. */
  asked?: AskedIn;
}

/**
 * What a box carries, as a design says it and as it is said of one that was
 * drawn (`Carries` in `crates/pages/src/read/sheet.rs`): nothing; the running
 * `text`, which then goes on in it; the `notes` of that; the `name` of the
 * element whose pages these are, or its `number` where that stands by itself;
 * one `element` of the document, by its id or by what the document type that
 * brought it calls it (`given`), with an image in it or a text; or one `figure` of a
 * text (a picture, a table or a formula), by its id. With an empty id it waits
 * for one, a `figure` for an image.
 */
export type CarriesSaid =
  'nothing' | 'text' | 'notes' | 'name' | 'number' | { element: string } | { figure: string };

/**
 * A box as it is said (`BoxDesign` in `sheet.rs` has all of it; named here
 * is what the window says when one is drawn or moved). Its place is from the
 * margins: `inner` from that at the spine, `top` from that at the top, below
 * nought past them; `from: 'page'` has them from the edges of the page.
 */
export interface BoxSaid {
  carries?: CarriesSaid;
  /** On which of two pages that face each other it is, and how it stands on them: each other's mirror image where nothing is said. */
  onFacing?: 'mirrored' | 'same' | 'left' | 'right';
  /** Of one that was drawn and has a figure of a text: it goes with the text after that, and not with the text before it. */
  with?: 'after';
  from?: 'margins' | 'page';
  inner?: number;
  outer?: number;
  top?: number;
  foot?: number;
  width?: number;
  height?: number;
  /** The texts of other boxes give room for it, and keep so far from it; nothing where they take no heed of it. */
  away?: number | null;
  /** Where it comes among the boxes that one text goes through on a page. */
  textOrder?: number;
  /** Its text is the same on every page that has it, and does not go on from one to the next. */
  same?: boolean;
  /** Its page comes again for as long as its text has more to come, where that may come again, unless it says not. */
  adds?: boolean;
  /** What is said of all text in it. */
  style?: Record<string, unknown>;
  [name: string]: unknown;
}

/**
 * A box that something named stands in, an element or a picture: on which
 * page, counted from 1, by which name, and where on the page.
 */
export interface BoxOn {
  page: number;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** It was drawn on that page alone. */
  drawn?: boolean;
  /** Nothing of it has room there: what it names has ended before, or has not come so far. */
  empty?: boolean;
}

/** The other side of it is `KindsWithin` in `crates/pages/src/read/adjusting.rs`. */
export interface KindsWithin {
  kinds: OwnKind[];
  said: DesignChanges;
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
   * What is said otherwise than the design has it, for all the pages, each
   * laid on what those before it came to: of their lines in Document
   * properties, and then on the pages.
   */
  changes?: DesignChanges[];
  /** The same by elements of the document, by their ids: it holds in each and in all that stands under it. */
  within?: Record<string, DesignChanges>;
  /**
   * The elements of the document that are typeset with a type of their own,
   * by their ids, each with the design it holds and what it says of its own
   * pages, and with its kinds where those are not the document's: it is set by
   * the one and read by the others where a box shows it as a text of its own.
   */
  types?: Record<string, { design?: Design; changes?: DesignChanges[]; kinds?: OwnKind[] }>;
  /**
   * What the text of the document has of kinds that the document itself has not, by the ids of the elements that bring them,
   * which are typeset by themselves too: all such kinds that the element and what stands under it is read by, after those of
   * the document, and how those look that none over it brings, as changes of the design. They hold under what is said
   * `within` it, and not where a box shows an element that is among `types`.
   */
  kindsWithin?: Record<string, KindsWithin>;
  adjusted?: AdjustedAt[];
  /** The paragraph that the writer is in, who writes on the pages: it has its line there though nothing is written in it. */
  writes?: TextPlace;
  /** The files of the fonts that the document carries, by their hashes. */
  fonts?: string[];
}

/** A page, as far as the window must know it before it is drawn. Lengths in points. */
export interface PageOf {
  /** Another where anything on the page that is seen is another than it was. */
  stamp: number;
  width: number;
  height: number;
  /** Where it is folded, in points from its left edge; none where it is not. */
  folds?: number[];
  /** So far past its edges it is printed, to be cut; nothing where it is not. */
  past?: number;
  /** Its number as it is printed, in roman where they are so; empty where its pages are not numbered. */
  label: string;
  /** The element whose pages these are, where that has pages of its own. */
  on?: string;
  /** What it is among the pages it is one of, where it can be laid by hand. */
  laid?: PageLaid;
  /** What was adjusted by hand and acts on it, by the ids of the adjustments (`AdjustedAt.id`). */
  adjusted?: string[];
  /** Where its running text begins, where it has any: what the pages are kept by, when the writer has them kept. */
  begins?: Spot;
  /** Paragraphs on it set a line shorter or longer than they would be, so that it ends where it is to. */
  given?: Given[];
  /** The pages are kept, and this one does not begin where a page began then, or that page had another number. */
  moved?: true;
  /** The boxes on it of which nothing is printed: those that wait for an image or an element, and those that have nothing in them. */
  waits?: Waiting[];
  /** How it is numbered (`crates/pages/src/set/numbered.rs`). */
  numbers?: NumbersOf;
}

/**
 * What is said of the numbers of pages (`PageNumbers` in `crates/pages/src/read/design.rs`): what is not said goes on
 * as before it. As the design says it under `numbering/<all | levels | id>`, and as an adjustment `on: 'numbers'` says
 * it, with `holds` besides: of a page (with its first letter) `page` or `on`, of an element (with no place) `on` or `in`,
 * or `page`, of the one that it begins on alone.
 */
export interface PageNumbers {
  shown?: boolean;
  counted?: boolean;
  /** The number of the first page it holds on. */
  from?: number;
  /** How it is written, by an example: `1`, `i`, `I`, `a`, `A`, `A-1`. */
  written?: string;
}

/** Where what is said of the numbers of pages holds: on one page, from there on, in an element. */
export type NumbersHold = 'page' | 'on' | 'in';

/** What says how pages are numbered: the design, by what `numbering` has it under, or an adjustment, by its id. */
export type NumbersBy = { by: 'design'; key: string } | { by: 'adjusted'; id: string };

/** How a page is numbered. */
export interface NumbersOf {
  shown: boolean;
  counted: boolean;
  /** Its number as a count, which it has though it is not counted. */
  number: number;
  written: string;
  /** The last said of what holds on it. */
  by?: NumbersBy;
  /** The outermost element over its first letter that is a level or an other part, and what that is, by its id. */
  within?: string;
  is?: string;
}

/** A place where something is said of the numbers of pages. */
export interface NumbersTold {
  by: NumbersBy;
  /** The first page it holds on, counted from 1. */
  page: number;
  /** The element that begins there, where it is said of one or of what one is. */
  element?: string;
  said: PageNumbers;
  holds?: NumbersHold;
  /** How its first page and the two after it are numbered: `i, ii, iii`. */
  shows: string;
}

/**
 * A box of which nothing is seen on paper, by its name, where it stands in points, and by how many degrees it is
 * turned: one that waits for an image or an element, or one with nothing in it, no ground and no line about it.
 */
export interface Waiting {
  name: string;
  waits?: 'image' | 'element';
  x: number;
  y: number;
  width: number;
  height: number;
  turn?: number;
}

/**
 * A paragraph set a line shorter or longer than it would be: for the pages
 * that are kept (`kept`), so that a page ends where it ended when they were;
 * or so that a division does not end with a line or two on a page of their
 * own (`end`), or so that two pages that face each other end at one height
 * (`even`), which are done whether the pages are kept or not.
 */
export interface Given {
  /** Its first letter. */
  at: Spot;
  /** So many lines more, or fewer. */
  lines: number;
  why: 'kept' | 'end' | 'even';
}

/**
 * What a page is among the pages it is one of: those of the document, or of
 * an element that has pages of its own (`crates/pages/src/tell/laying.rs`).
 */
export interface PageLaid {
  /** The name of its design. */
  design: string;
  /** What the writer called that, where it was made of a page. */
  called?: string;
  /** Its design is its own alone, laid by hand: what is said of this page alone is said there, `pages/<design>/…`. */
  own?: boolean;
  /** The design that its own is made on, where it has one: what is said of every page like it is said there. */
  based?: string;
  /** It has a place of its own among its pages, and is not one of those that come after all of them: it can be taken away and moved. */
  once?: boolean;
  /** It is the first of its pages. */
  first?: boolean;
  /** It comes again for as long as anything on it has more to come: alone, or together with the one that faces it. */
  repeats?: 'one' | 'two';
  /** It was added so, and is not the first of those: it goes when what is on it does. */
  added?: boolean;
  /**
   * There is no page like it: it was laid by hand and does not come again, nor is it one of those that do. A box that is
   * to be on every page like it has it come again (`Laying`, `again`).
   */
  noneLike?: boolean;
  /** Something goes on from page to page on those that come again with it: a page can be put after this one, or after all of them. */
  runs?: boolean;
  /** It can come again together with the one that faces it. */
  faces?: boolean;
  /**
   * It has no place in a row of pages, but follows the text: an adjustment `on: 'after'` says after which letter it
   * stands, and which design is its own. This is the element that has the letter.
   */
  follows?: string;
  /** It cannot be taken away: it is the only page of an element that has pages of its own, and has a box for the text of that. */
  stays?: boolean;
  /** It has a place in the row, and there is text before it that it can follow instead. */
  canFollow?: boolean;
  /** Where another design is said for every page like it, and those are of every element of a division: what that is called in the document's words. */
  every?: string;
}

/** What is done to a page by hand. An `id` names a design that is made, and is new: `newId()`. */
export type Laying =
  /** An empty page after it, or before it; where there are none, the first. */
  | { do: 'after' | 'before'; id: string }
  /** The same, after the last of the pages that come again with it, however many they become. */
  | { do: 'afterRun'; id: string }
  /** A page after it with the same boxes, each that named something waiting to be told what it carries. */
  | { do: 'copy'; id: string }
  /**
   * It is taken away with its boxes, and never a text: one that comes again
   * with all that came of it, and of two that do so together this one alone.
   * Where it was the last there are none, until one is added.
   */
  | { do: 'away' }
  /**
   * It, or it and the page after it (`count` 2), stands before the page `to`,
   * or after the last of its pages where `to` is one past that. One that comes
   * again takes all that came of it along; and two that do so together change
   * sides where one of them is moved past the other.
   */
  | { do: 'move'; count: number; to: number }
  /** It follows the text, with a design of its own by the id where it has none; or one that does so is always this page. */
  | { do: 'follow'; id: string }
  | { do: 'stay' }
  /**
   * It comes again for the text in a box of it, by the `name` of that, alone or together with the one that faces it, and
   * what was said of it alone holds for all that come of it then, in a design by the id; or it does not for that box, nor
   * for any where none is named.
   */
  | { do: 'repeat'; repeats: 'not' | 'one' | 'two'; name?: string; id: string }
  /**
   * A box of it is to be on every page like it, of which there are none (`PageLaid.noneLike`): it comes again from now
   * on, with the page that faces it where that does so. The box is then to be said on `page-<id>`, which it is made on.
   */
  | { do: 'again'; id: string }
  /**
   * An element has pages of its own: a first made on this one, `design-<id>`,
   * and one that comes again, `design-<id>-2`, said under `uses/#<element>`.
   */
  | { do: 'pagesOf'; element: string; id: string; names: [string, string] }
  /** Another of the document's designs for it: for it alone, or for every page like it. */
  | { do: 'design'; name: string; every: boolean; id: string }
  /** A design of the document made of it, its boxes and how they look without what they carry, by the name the writer gives. */
  | { do: 'make'; id: string; name: string }
  /**
   * The number and the name of an element on it each by itself, in a box of
   * its own on its first page: of every element like it, or of it alone. That
   * page is given a design of its own made on the one it had, `design-<id>`,
   * with a box `number` and, where it has none, a box `name`. Of it alone,
   * whoever asks says by hand of its name that they stand apart.
   */
  | {
      do: 'apart';
      element: string;
      every: boolean;
      id: string;
      /**
       * Where no element of it is on the pages, `element` is empty and this is
       * the level or the other part, of every one: its first page is the
       * design its pages begin with, or that of the running text.
       */
      level?: string;
    };

/**
 * What is to be said of the design for a page to be laid so: written by
 * `layPages` (`src/lib/pages/laying.ts`) as one step of undo.
 */
export interface Laid {
  /** The designs of pages of which all that the document says is let go first: every path `pages/<name>` and under it. */
  letGo?: string[];
  /** Changes of the design, by their paths. */
  say: Record<string, unknown>;
  /** The page, counted from 1, on which what was done is to be seen. */
  page: number;
  /** The pages of which what was said of them alone is said in a design now, and is let go of where it was; boxes that were drawn on them stay. */
  alone?: number[];
  /** The pages that are taken away: a box that was drawn on one of them and has no text to follow goes with it. */
  gone?: number[];
  /**
   * A page follows the text, so: which design is its own, the letter that it stands after, and where it stands among
   * those that follow the same letter. One that followed it and was moved, taken away or put into the row does so no
   * longer.
   */
  follows?: { design: string; from: Spot; order: number };
}

/** Something the writer is to know of the pages. */
export type Trouble =
  /** The file of a picture is not there, and its place is left grey. */
  | { kind: 'picture'; page: number; name: string; place?: TextPlace }
  /**
   * A box has more to carry than it has room for, and nothing after it takes the rest: what it
   * contains, the element or the picture by its id; so many lines of it left over, and so many
   * pictures and tables; a word in it is wider than its line.
   */
  | {
      kind: 'over';
      page: number;
      box: string;
      contains?: string;
      lines?: number;
      others?: number;
      wide?: boolean;
    }
  /**
   * A page breaks a rule of how pages end, at a place in the text: one of the least lines anywhere,
   * the others where something adjusted by hand on the page, or on the one before or after it, has it
   * do so; `room` is how much more the page would need for it to be kept, where that is known.
   */
  | { kind: 'broken'; page: number; rule: RuleBroken; place: TextPlace; room?: number }
  /**
   * Something of the running text that nothing can hold stands past the foot of its page all the
   * same, or a table turned on its side whose head and first row are higher than the page is wide
   * past its side (`turned`), or a formula is wider than its box (`wide`): what it is, and its place (`Past` in `crates/pages/src/tell/on_pages.rs`).
   */
  | {
      kind: 'past';
      page: number;
      thing: PastThing;
      place: TextPlace;
      turned?: boolean;
      wide?: boolean;
    }
  /**
   * An image on the page `by` reaches over the fold onto text of another part on the page that faces
   * it: the page of that text, and the place of the first of it.
   */
  | { kind: 'covered'; page: number; by: number; place: TextPlace }
  /** A font that is not there, and what is set in its place. */
  | { kind: 'font'; family: string; instead: string }
  /**
   * Letters that a font has not, the first of them, and the fonts they are set in; and the scripts that all of
   * them are of, by the four letters that Unicode has for each, where they are of any.
   */
  | { kind: 'letters'; family: string; letters: string; set_in: string[]; scripts?: string[] }
  /** A work that is cited and nothing is known of, by its id. */
  | { kind: 'work'; id: string }
  /** What else was said while the document was read. */
  | { kind: 'said'; words: string };

/**
 * A rule of how pages end (`Rule` in `crates/pages/src/tell/on_pages.rs`): what is to stand with
 * what follows it, as a heading, at the foot without it; too few lines of a paragraph at the foot,
 * or at the head; a paragraph kept together, divided; a picture or a table on a later page; too few
 * lines alone on the last page before what begins a page.
 */
export type RuleBroken = 'heading' | 'foot' | 'head' | 'divided' | 'later' | 'end';

/** What stands past the foot of its page: a line of text, a picture, a table or a formula. */
export type PastThing = 'text' | 'picture' | 'table' | 'formula';

/**
 * A tie made by hand whose two words do not stand where it says, or two texts that are not in step on
 * some pages, by the ids of the two halves: the other text has no box on the pages where one of them
 * stands (`box`), or another tie asks for what cannot be at the same time (`ties`).
 */
export interface Untied {
  halves: [string, string];
  why: 'box' | 'ties';
  /** Of two texts in step: the pages on which they are not, counted from 1. */
  pages?: number[];
}

/** Whose a font is: it comes with Glaukopis on every computer, the document carries its files, or it is installed on this computer. */
export type Whose = 'glaukopis' | 'document' | 'computer';

/**
 * A font as it is said (`FontSaid` in `crates/pages/src/read/scripts.rs`): the name of its family; or that with the fonts
 * that stand beside it for single scripts, each by the four letters that Unicode has for its script. They are one thing,
 * and go together wherever the font goes.
 */
export type FontSaid = string | { family: string; scripts: Readonly<Record<string, string>> };

/** A family of fonts that can be chosen. */
export interface FontFamily {
  name: string;
  whose: Whose;
  /** It is made for formulas. */
  formulas?: boolean;
}

/** A font that pages are set in, or that letters which another has not are set in, where it does not come with Glaukopis. */
export interface FontUsed {
  family: string;
  whose: Whose;
  /** The files of it that the document lacks, and is to carry: of a font of the computer. */
  files?: string[];
  /** Its maker does not let it be handed on: it is carried only where the writer says so. */
  restricted?: boolean;
  /** The size of its largest file, carried or not, in bytes; nothing of one that comes with Glaukopis. */
  largest?: number;
}

export interface PagesMade {
  pages: PageOf[];
  /** No page faces another. Else the first is at the right, and the second and the third face each other. */
  single: boolean;
  /** The first page stands at the left, where pages face each other; and the book is bound at the right. */
  firstLeft?: boolean;
  boundRight?: boolean;
  trouble: Trouble[];
  /**
   * The fonts they are set in, by name, and those of the computer or the
   * document that letters which a font has not are set in; not what stands in
   * for one that is not there.
   */
  fonts?: FontUsed[];
  /** What was asked for in surroundings that are no more, by its id: it does nothing now. */
  asleep?: string[];
  /** What elements without a name are called, by their ids: the division of the document that each is, a scene; or what the fields in it say. */
  called?: Record<string, string>;
  /**
   * The elements and the pictures that boxes name, by their ids: the first
   * and the last page that each stands on in such a box.
   */
  boxed?: Record<string, [first: number, last: number]>;
  /** The ties made by hand that do not hold, and the texts in step that are not so everywhere. */
  untied?: Untied[];
  /** Every place where something is said of the numbers of pages, in the order of the pages. */
  numbering?: NumbersTold[];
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
  /**
   * How wide the room is that it was set in, where that is another than its own width. This and
   * `over` are in the measure of its text, which may have been made smaller on the page (`scale`).
   */
  room?: number;
  /** How much more room there is over it than it would have, where that was said of it. */
  over?: number;
  words: MapWord[];
}

/** A cell of a table, or as much of it as stands here, with the room it has between the lines about it. */
export interface MapCell {
  /** Its row, and its number there, as the step `cell` of the places of what is in it. */
  at: [row: number, cell: number];
  /** Its column, counted from nought, and how many it goes over where that is more than one. */
  column: number;
  columns?: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * A small sign in a text that has a style of its own: the number of a note, before it (`note-sign`) and where it is
 * called (`note-call`), the sign or the number of a point in a list (`item-sign`), or the first words of a paragraph
 * (`lead`). With the letters that it came from: one that stands before the text came from none, and has nought for both.
 */
export interface MapSign {
  style: string;
  from: number;
  to: number;
  /** Where it stands: the number of a line here, the first word of that which is of it, and the place after the last. */
  on: [line: number, from: number, to: number][];
}

/**
 * A number of a numbering at a text (`api/numberings.ts`), where it stands on the page. One that is counted and not printed
 * is there too, and so is a line that the numbering holds for and does not count, each with the room that a number would have:
 * in a margin, the left one where its position is in the text or above, since nothing is to be pointed at among the words.
 */
export interface MapNumber {
  /** The id of the numbering. */
  numbering: string;
  /** What tells it from every other of the document, as it was handed over (`NumberingHanded.key`): of one of the document type, `/` and its id. */
  key: string;
  /** The letter of the text that something is said of it at: that with which its line begins, or its place. */
  at: number;
  /** Nothing where it is not counted. */
  label: string | null;
  /** What is printed; nothing where it is not. */
  printed: string | null;
  position: NumberPosition;
  /** Something is said of it by hand. */
  set?: true;
  /** It is counted as one with the one before. */
  joined?: true;
  /**
   * Of a numbering that the pages alone count, that of the lines of the page and one that begins again on each: whether the
   * count begins at it, and how it would be where nothing was said of just that by hand. Of any other the window knows it.
   */
  begins?: true;
  usually?: { counted: boolean; shown: boolean; begins: boolean };
  /** The line here that it stands at, by its number. */
  line: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * What stands in a box. A table comes before what is in it: the paragraphs of
 * its cells are things of their own, each with its place, in which the steps
 * of the table come first and then that of its cell. A caption is a text as
 * any other, after a picture or a formula and before a table.
 */
export interface MapThing {
  kind: 'text' | 'note' | 'picture' | 'formula' | 'table';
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
  /**
   * How large it is on the page of what it is said to be, where its text was made smaller to have
   * room in its box: a length that is said of it is so much less there.
   */
  scale?: number;
  /** Of a text: those of its lines that stand here. */
  lines?: MapLine[];
  /** Of a text: the small signs in it that stand here. */
  signs?: MapSign[];
  /** Of a table: those of its cells that stand here, what is printed again at the head of a page among them. */
  cells?: MapCell[];
  /** The numbers of numberings at it, where there are any. */
  numbers?: MapNumber[];
}

/** A place in the room of what is cut to a shape, in parts of its width and its height. */
export interface ShapeAt {
  x: number;
  y: number;
}
/** A point of a shape that is drawn, with the handles of the curves that come to it and leave it. */
export interface ShapePoint extends ShapeAt {
  in?: ShapeAt;
  out?: ShapeAt;
}
/** Points with a line or a curve from each to the next, and from the last to the first where it is not open. */
export interface ShapeRun {
  open?: boolean;
  points: ShapePoint[];
}
/** What a box or an image is cut to; one whose runs are all open is a line, and nothing is within it. */
export type Shape = 'square' | 'round' | { runs: ShapeRun[] };

export interface MapBox {
  /** Its name in the design of its page. */
  name: string;
  carries: 'text' | 'element' | 'figure' | 'name' | 'number' | 'notes' | 'nothing';
  /** Which element, or which picture, table or formula (`figure`), by its id. */
  said?: string;
  /** Where the design says it, for all pages like this: `pages/text/boxes/number`. */
  path?: string;
  /** There is one of it for each thing it carries, beside its line. */
  byLine?: boolean;
  /**
   * It was drawn on this page, which alone has it: an adjustment says all of
   * it (`AdjustedAt.drawn`, found by its name), and `path` is where a design
   * would say it for all pages like this.
   */
  drawn?: boolean;
  /** What it shows is the same on each of its pages, as a header. */
  same?: boolean;
  /** Its page comes again for as long as the text in it has more to come, where that may come again (`PageLaid.repeats`). */
  adds?: boolean;
  /**
   * It is for an image or an element and has none yet: a frame on the pages to
   * drag one into, or to press and choose one, of which nothing is printed.
   */
  waits?: 'image' | 'element';
  /** Its columns, where it has more than one: where each begins on the page, and how wide it is. */
  columns?: [x: number, width: number][];
  /**
   * The panel of a folded page that it stands in, which its place is said from as from a page of its own: where it
   * begins from the left edge of the page, how wide it is, and its margins, the inner being that at the spine.
   */
  panel?: { x: number; width: number; inner: number; outer: number };
  x: number;
  y: number;
  width: number;
  height: number;
  /** By how many degrees it is turned about its middle, with all that is in it: what is in it is told of as if it were not. */
  turn?: number;
  /** Where it comes among the boxes of its page as they are drawn, the higher in front; nought where nothing is said. */
  order?: number;
  /**
   * The colour of its ground, of one that shades the first, and that of the line about it, as `#rrggbb`; and what it is
   * cut to where that is not the whole of its room.
   */
  ground?: string;
  border?: string;
  shape?: Exclude<Shape, 'square'>;
  things: MapThing[];
}

/** What stands where on a page, in points from its top left corner, what is in front last. */
export interface PageMap {
  number: number;
  stamp: number;
  /** It stands at the left of the spine. */
  left: boolean;
  /** The name of its design; none of a page that is left empty. */
  design?: string;
  /**
   * Its design is its own alone, laid by hand (`PageLaid.own`): what is said of
   * this page alone, a box drawn on it among it, is said there, `pages/<design>/…`,
   * and not as an adjustment that goes with a letter. Not of one that repeats: its
   * design is of all that came of it.
   */
  own?: boolean;
  /** How wide its margins are, the inner being that at the spine. None of a page that is left empty. */
  margins?: Record<Margin, number>;
  /** Of a folded page, where the margins at its folds end, from its left edge: one at each side of every fold. */
  foldMargins?: number[];
  /** Where the design says its size and its margins, each by its path: `pages/text/inner`. Those of `pages/text/` hold for all pages that say nothing else. */
  paths?: Record<Margin | 'width' | 'height', string>;
  /**
   * The elements that this is a page of, by their ids, the nearest first:
   * each begins a page, and nothing of what stands after it is on this one.
   * What is said of the pages within one of them holds for all of its.
   */
  within?: string[];
  /**
   * The elements that its text begins in, by their ids, the nearest first,
   * which need not begin a page: what one of them says of the margins holds
   * for its text where it stands, the top and the foot on the pages that
   * begin in it.
   */
  beginsIn?: string[];
  /** The first letter of the text that stands on it, with which what is said of this page alone goes. */
  from?: Spot;
  boxes: MapBox[];
  /**
   * What of the page that faces it reaches onto it past the spine, which is drawn on it too, under its own: the boxes
   * as the map of their own page has them, which on this one stand so much further to the left (`left`). What lies
   * across both is taken as the one thing it is, on its own page, wherever it is clicked.
   */
  facing?: { page: number; left: number; boxes: MapBox[] };
  /**
   * The boxes that show nothing on it, which `boxes` leaves out: one whose
   * element or picture has no room here or is not there, or says nothing on
   * this page. Told so that their borders can be shown.
   */
  empty?: EmptyBox[];
}

/** A box that shows nothing on a page: by its name, where it stands, and by how many degrees it is turned. */
export interface EmptyBox {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  turn?: number;
}

export type Margin = 'inner' | 'outer' | 'top' | 'foot';

/** A text on a page whose look is asked for, as its map tells of it; or a small sign in it, by the style and the first letter of that (`MapSign`). */
export interface LookAsked extends Spot {
  kind: MapThing['kind'];
  style: string;
  /** What is asked for is how the letter there looks, and not the text. */
  letter?: boolean;
  /** The place after the last letter that is asked about, where the words are to be told. */
  to?: number;
  /**
   * Asked of a table: which cell of it is asked about, by `MapCell.at`. What is
   * told is then how the text in it is set, with what the cell has as a whole
   * over that, its `ground`, its `width`; and `paths` says where the design
   * has that of its column, its row or itself.
   */
  cell?: [row: number, cell: number];
}

/**
 * How a text is set, by the names that a style of the design says it with
 * (`Look` in `crates/pages/src/read/settings.rs`), also what nobody said.
 * Lengths in points. Named here is what the window speaks of.
 */
export interface TextLook {
  font: FontSaid;
  size: number;
  /** From one line to the next. */
  lineSpacing: number;
  align: string;
  [name: string]: unknown;
}

/**
 * What all is asked of that is no text and stands in none: a page, counted
 * from 1, or a box on it by its name; or the document; a kind by the name of
 * its style; or the number, the name, the first paragraph after the name, the
 * text or the entry in a contents of a level or an other part, by its id,
 * whether any element is of it or not.
 */
export type AllAsked =
  | { page: number; box?: string }
  | { document: true }
  | { style: string }
  | { level: string; look: LevelLook };

/** What of a level or an other part is asked about (`OfLevel` in `everything.rs`). */
export type LevelLook = 'number' | 'name' | 'after' | 'text' | 'entry';

/**
 * All that can be said of what is taken, each setting by its name as it
 * comes to there, also what nobody said, and where the design says it. What
 * is said of the design itself has its place there as its name,
 * `notes/before`; of an element, which pages it has and whether its name is
 * printed, `uses/page` and `parts/named`; of a page, the columns of its text,
 * `boxes/text/columns`; of the document, besides, its `colours`, its `fonts`
 * and the names of the `designs` of pages that there are.
 */
export interface AllTold {
  look: Record<string, unknown>;
  /**
   * Where a setting is said for everything like this: what stands before its
   * name in the path of a change, `styles/heading-1`. Nothing of a word that
   * looks as the text it stands in.
   */
  path?: string;
  /** The settings that are said elsewhere, nearer than that, each by its whole path: by the box the text stands in. */
  paths?: Record<string, string>;
  /**
   * Of a text in a box, and of a style that nothing of the running text is of: the boxes with such text in them, each
   * by the path of what the design says there of all text in it, `pages/text/boxes/number/style`, with the settings
   * that it says.
   */
  boxes?: Record<string, string[]>;
  /** The settings that the design says by the name of one of its colours or fonts, `@accent`, where `look` has what that is. */
  named?: Record<string, string>;
  /**
   * Of a picture: how many dots to an inch it has at the size it stands in, of
   * what is seen of it; nothing of a drawing, which has no dots.
   */
  dots?: number;
}

/** The same of a text, or of a thing that stands in one, a picture or a table, which has what can be said of those besides. */
export interface LookTold extends AllTold {
  look: TextLook;
  /**
   * The words that were asked about, as they are printed, by which the
   * surroundings of a line are known again: so where the number of a page
   * stands they have the noughts that the line was chosen with, which are the
   * same whatever page that comes to be.
   */
  words?: string;
  /** The same words with the numbers of pages in them as the page shows them, where some stand in them: what is copied of them. */
  printed?: string;
  /**
   * Of a paragraph that stands right after something of another kind: where it is said how all such look that stand
   * after that, `styles/text-after-quote`.
   */
  after?: string;
  /** Of the name of an element: which division of the document that is, by its name. */
  division?: string;
  /** Where the letter that is asked about leads when it is pressed. */
  leads?: Leads;
  /**
   * The settings that do nothing where it stands, by name, which the panel
   * shows grey: of a heading on a ground, that the text after it begins on its
   * line (`runIn`).
   */
  idle?: string[];
}

/**
 * Where words lead to when they are pressed: an address elsewhere; or a place
 * in the document, where it is written and where it stands on the pages. So
 * does what points to a figure or to the page of one, an entry of a contents,
 * the sign of a note, and a citation, to its work in the bibliography.
 */
export type Leads = { address: string } | { spot: Spot; at: Found };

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

/**
 * A line of a text, with the places in it where the cursor can stand
 * (`crates/pages/src/tell/letters.rs`). It is told of upright, in points
 * from the top left corner of the page.
 */
export interface LettersLine {
  /** Counted from 1. */
  page: number;
  /** The box of the page that it stands in, by its name. */
  box: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Where its letters stand. */
  base: number;
  /** By how many degrees it is turned to the right about which points, one after another. */
  turns?: [x: number, y: number, by: number][];
  /** How wide a space is, for those at the end of a line that are not printed. */
  space: number;
  /** Each place in the text where the cursor can stand on this line, and how far from the left of the page. */
  stops: [at: number, x: number][];
}

/** The letter of the writer's text that is nearest a point: before it the cursor is to stand. */
export interface Nearest extends Spot {
  line: LettersLine;
}

/**
 * Where the letters of a text stand, line after line, for the cursor to
 * stand among them; of one that is the same on every page, on the page asked
 * for or the first after it that has it; and of a line that boxes print
 * themselves, in every box of the page that has it.
 */
export const pagesLetters = (key: string, place: TextPlace, page: number) =>
  call<LettersLine[]>('pages_letters', { key, place, page });

/** The letter that is nearest a point of a page; nothing where nothing written stands on it. */
export const pagesNearest = (key: string, page: number, x: number, y: number) =>
  call<Nearest | null>('pages_nearest', { key, page, x, y });

/** Where the first letter would stand in a box of a page that has no text yet. */
export const pagesFirstIn = (key: string, page: number, name: string) =>
  call<LettersLine | null>('pages_first_in', { key, page, name });

/** How a text that stands on the pages is set, or a word of it, or a thing in it. */
export const pagesLook = (key: string, asked: LookAsked) =>
  call<LookTold | null>('pages_look', { key, asked });

/** The same of what is no text: a page, a box on it, the document. */
export const pagesAll = (key: string, asked: AllAsked) =>
  call<AllTold | null>('pages_look', { key, asked });

/**
 * The boxes that something named stands in, an element or a picture by its
 * id, on all pages, in the order in which it goes through them.
 */
export const pagesBoxes = (key: string, id: string) => call<BoxOn[]>('pages_boxes', { key, id });

/**
 * What is to be said of the design for something to be done to a page,
 * counted from 1, as the pages of a key were made last; nothing where it
 * cannot be done there.
 */
export const pagesLay = (key: string, page: number, laying: Laying) =>
  call<Laid | null>('pages_lay', { key, page, laying });

/**
 * A design of pages that the document has, as it is shown to be chosen for a
 * page (`crates/pages/src/tell/designs.rs`): its boxes at a page at the right,
 * drawn as a small page with no text set for it. Lengths in points.
 */
export interface DesignShown {
  /** Its name in the design, by which a page is given it. */
  name: string;
  /** What the writer called it, where it was made of a page. */
  called?: string;
  width: number;
  height: number;
  /** The colour of its ground, `#rrggbb`. */
  ground?: string;
  /** Its boxes in the order they are drawn in, the last in front. */
  boxes: BoxShown[];
}

/** A box of a design, as it is shown on a small page: from the top left corner of the page. */
export interface BoxShown {
  name: string;
  /** What it carries, as a word, as `MapBox.carries` says it. */
  carries: MapBox['carries'];
  x: number;
  y: number;
  width: number;
  height: number;
  /** Its columns: where each begins on the page, and how wide it is. */
  columns: [x: number, width: number][];
  /** The colour of its ground, `#rrggbb`. */
  ground?: string;
  /** It has a line about it, or at some of its sides. */
  border?: boolean;
  /** It is there though there is nothing for it. */
  empty?: boolean;
}

/** The designs of pages that the document has, but for those that are one page's own, as its pages were made last. */
export const pagesDesigns = (key: string) => call<DesignShown[]>('pages_designs', { key });

/** A script that a document has letters of (`crates/pages/src/tell/scripts.rs`). */
export interface ScriptUsed {
  /** By the four letters that Unicode has for it: `Grek`. */
  script: string;
  /** The letters, each once, with what is over and under it. */
  letters: string[];
}

/** The scripts that a font can be chosen for: those that a document has letters of, and all there are. */
export interface Scripts {
  used: ScriptUsed[];
  all: string[];
}

/** The scripts that the document has letters of on its pages, as they were made last: all of it is gone through. */
export const pagesScripts = (key: string) => call<Scripts>('pages_scripts', { key });

/**
 * What each way of keeping two elements in step all through finds in them
 * (`crates/pages/src/set/ties.rs`, `Found`), told before a way is chosen.
 */
export interface InStepFound {
  /** How many numbers at places in the text both have, in the same order. */
  numbers: number;
  /** How many paragraphs each has, in the order they were asked of. */
  paragraphs: [number, number];
  /** How many ties were made by hand between them. */
  byHand: number;
}

/**
 * What each way finds in two elements by their ids, as the document of a key
 * was handed over last; nothing where either is not in it, or one stands
 * under the other.
 */
export const pagesInStep = (key: string, a: string, b: string) =>
  call<InStepFound | null>('pages_in_step', { key, a, b });

/** What a font has that can be chosen; nothing of one that is not there. */
export interface FontHas {
  /** The weights it comes in, 400 the usual one, and its widths, in parts of the normal. */
  weights: number[];
  widths: number[];
  italic: boolean;
  /** Its features, each by the four letters of it: `smcp`, `onum`, `ss01`. */
  features: string[];
  /** What the font itself calls some of them. */
  names: Record<string, string>;
  /** It is made for formulas. */
  formulas: boolean;
}

export const pagesFont = (family: string, carried: readonly string[] = []) =>
  call<FontHas | null>('pages_font', { family, carried });

/** The families that have every one of some letters, of those there are and of the files that a document carries, by their hashes. */
export const pagesFontsWith = (letters: readonly string[], carried: readonly string[] = []) =>
  call<string[]>('pages_fonts_with', { letters, carried });

/** Letters of a font: how bold they are, and whether they are the italic. */
export interface Letters {
  weight: 400 | 700;
  italic: boolean;
}

/** The file of such letters of a family that pages can be set in, for showing them; empty where it has not such. */
export const fontsFile = (family: string, carried: readonly string[], letters: Letters) =>
  call<ArrayBuffer>('fonts_file', { family, carried, ...letters });

/** A file of a font that was taken among the files of the library, for a document to carry. */
export interface FontFile extends CarriedFont {
  /** The file of the computer that it was taken from. */
  from: string;
}

/**
 * Takes files of fonts of this computer among the files of the library, for a
 * document to carry: those `FontUsed.files` names, and no other file. Gives
 * those that are there now.
 */
export const fontsCarry = (files: readonly string[]) => call<FontFile[]>('fonts_carry', { files });

/**
 * The files of fonts among those of the library, by their hashes: those a type
 * of the writer's own names, for a document that is given it to carry. What
 * is not there is left out.
 */
export const fontsOfLibrary = (hashes: readonly string[]) =>
  call<FontFile[]>('fonts_of_library', { hashes });

/**
 * A profile of a printing press that was taken among the files of the library, for a document to carry
 * (`project/model/changing/profiles.ts`): what it says that it is beside its file.
 */
export type ProfileFile = CarriedProfile;

/**
 * Takes a file among the files of the library as the profile of a printing press, for a document to carry.
 * Fails with what is wrong where it is no profile of a press that prints in four inks.
 */
export const pressProfileTakeIn = (path: string) =>
  call<ProfileFile>('press_profile_take_in', { path });

/** A set of settings: what each is where nobody says it, and of those that are one of some words, which. */
export interface SettingsOf {
  usual: Record<string, unknown>;
  options: Record<string, string[]>;
}

/** All settings that the core knows, by what they are said of. */
export type SettingsKnown = Record<
  | 'text'
  | 'picture'
  | 'table'
  | 'cell'
  | 'page'
  | 'box'
  | 'notes'
  | 'contents'
  | 'uses'
  | 'spine'
  | 'captions'
  | 'parts'
  | 'numbering',
  SettingsOf
>;

/**
 * Which printing press a PDF is made for (`crates/pages/src/tell/pdf/press.rs`): a profile that comes with Glaukopis, by its
 * name, or one of the writer's own, by its file; and whether what is black ink alone is printed over what is
 * under it where nothing else is said.
 */
export interface Pressed {
  profile: { included: string } | { own: string };
  blackOver: boolean;
}

/** The marks printed outside a page, past what is printed past its edge: where it is cut, and where it is folded. */
export interface Marks {
  cut: boolean;
  folds: boolean;
}

/**
 * What a PDF is made for (`Made` of `crates/pages/src/tell/pdf.rs`): a screen and one's own printer, in the colours of a screen; a
 * printing press, in its inks, as PDF/X-4, with the marks asked for; or an archive, as PDF/A-2b.
 */
export type Made =
  | { for: 'screen' }
  | { for: 'print'; press: Pressed; marks: Marks }
  | { for: 'archive' }
  | ({ for: 'booklet' } & Booklet);

/** A paper, in points. */
export interface BookletPaper {
  width: number;
  height: number;
}

/** How thick the paper of a booklet is: by its weight in grams a square metre, as the pack has it, or as it is known. */
export type Thickness = { by: 'weight'; grams: number } | { by: 'said'; millimetres: number };

/**
 * What a booklet is asked with (`Booklet` of `crates/pages/src/tell/booklet.rs`): the paper it is printed on, either way round,
 * and, where the pages of the inner sheets are to be moved towards the fold, how thick the paper is.
 */
export interface Booklet {
  paper: BookletPaper;
  moved: Thickness | null;
}

/** What is told of a booklet before it is printed (`Told` of `crates/pages/src/tell/booklet.rs`). */
export interface BookletTold {
  /** How many sheets: each has a front and a back, the front of the first sheet the side numbered 1 and its back 2. */
  sheets: number;
  /** How wide a sheet is as it lies, its long side across, and how high, in points. */
  width: number;
  height: number;
  /** How much the pages are made smaller to fit half a sheet: 1 where they are not. */
  smaller: number;
  /** So many empty pages are put at the end. */
  empty: number;
  /** How far the pages of the innermost sheet are moved towards the fold, in points. */
  moved: number;
}

/** What is told of the pages of a key, as they were made last, laid as a booklet is asked. */
export const pagesBooklet = (key: string, booklet: Booklet) =>
  call<BookletTold>('pages_booklet', { key, booklet });

/**
 * Sides of the sheets of a booklet drawn, of those asked for that there are, each as a page is: `number` is the
 * side's, the front of the first sheet 1 and its back 2.
 */
export const pagesBookletDrawn = (key: string, booklet: Booklet, sides: number[]) =>
  call<PageDrawn[]>('pages_booklet_drawn', { key, booklet, sides });

/** Writes the pages of a key as a PDF at a path, as they were made last, made for what is asked: a screen where nothing is. */
export const pagesPdf = (key: string, path: string, made?: Made) =>
  call<void>('pages_pdf', { key, path, made: made ?? null });

/** An edge of a page; `outer` is the edge away from the spine of a page that faces another. */
export type Side = 'top' | 'foot' | 'left' | 'right' | 'outer';

/** Something that a page lacks to be printed on a press (`crates/pages/src/tell/lacks.rs`). */
export interface Lack {
  /** The page, counted from 1. */
  page: number;
  /** Where on the page what lacks it stands, in points from the top left corner where it is cut: x, y, width, height. */
  at: [number, number, number, number];
  what:
    | {
        /** A picture printed with so few dots to an inch, fewer than a press wants; with the name of its file. */
        kind: 'notSharp';
        dots: number;
        /** The file it is, by its hash, where it is known. */
        file: string | null;
        name: string | null;
      }
    | {
        /** Something that reaches these edges of the page and is not printed past them. */
        kind: 'atTheEdge';
        sides: Side[];
        /** Whether the page is printed past its edges at all. */
        past: boolean;
      }
    | {
        /** Words that stand past these edges of the page, or so near them that they may be cut off. */
        kind: 'words';
        sides: Side[];
      };
}

/** What the pages of a key, as they were made last, lack to be printed on a press. */
export const pagesLacks = (key: string) => call<Lack[]>('pages_lacks', { key });

/** Lets go of the pages of a key, which are no longer shown. */
export const pagesStop = (key: string) => call<void>('pages_stop', { key });

/**
 * Shows pages in a window of their own, which belongs to this one
 * (`pages/window/`): made, and told what to show, or brought to the front
 * where it is there already.
 */
export const pagesWindow = (shown: Shown) => call<void>('pages_window', { shown });

/** A file of a font, as a project carries it. */
export interface CarriedFont {
  hash: string;
  name: string;
  /** The ending of its name, in small letters. */
  extension: string;
  /** The fonts that are in it: more than one where it is a collection. */
  families: string[];
}

/** A file of a profile of a press, as a project carries it. */
export interface CarriedProfile {
  hash: string;
  name: string;
  /** The ending of its name, in small letters. */
  extension: string;
  /** What the profile says that it is. */
  said: string;
}

/**
 * How large the pages are shown: a factor of their size on paper; as wide
 * as the view; each whole in the view; or, where nothing was chosen, as on
 * paper, and smaller where the view has no room for that.
 */
export type Zoom = number | 'width' | 'page' | null;

/** A place on a page: the page, counted from one, and how far across and down it, from 0 to 1. */
export interface Place {
  page: number;
  x: number;
  y: number;
}

/**
 * Where the pages of a document were left: the place in the middle of the
 * view, how large they were shown, and whether two beside each other, or
 * nothing of these where nothing was chosen.
 */
export interface PagesLeft {
  place: Place;
  zoom: Zoom;
  two: boolean | null;
}

/** What the window shows: a document, by its project and the element whose branch it is. */
export interface Shown {
  project: string;
  at: string;
  /** Where its pages are to stand, where that is said. */
  left?: PagesLeft | null;
}

/** A kind of paragraph or of words, of those that come with Glaukopis or of the writer's own, by its id. */
export interface KindOf {
  id: string;
  family: KindFamily;
}
