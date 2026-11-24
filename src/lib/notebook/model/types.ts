/**
 * What the notebook is made of, as the interface reads it: its snippets, the
 * sources of what was taken in, the passages taken, the files its snippets
 * hold, and the boxes the snippets lie in (record 0101;
 * `docs/plans/the-notebook.md`).
 */

import type { Place } from '$lib/api/notebook';
import type { Block } from '$lib/project/model/text';

interface SourceBase {
  id: string;
  /** The reference of the library it has been made, or is. */
  reference?: string;
}

/** A page of the web. */
export interface WebSource extends SourceBase {
  sort: 'web';
  url: string;
  title: string;
  /** When the page was read: an ISO date-time. */
  read: string;
}

/** A reference of the library, with a place in it. */
export interface ReferenceSource extends SourceBase {
  sort: 'reference';
  reference: string;
  /** A place in it: what the locator of a citation takes, and what it counts. */
  locator?: string;
  label?: string;
}

/** A file, as it says of itself. */
export interface FileSource extends SourceBase {
  sort: 'file';
  name: string;
  /** Its own time, when it was last changed. */
  time?: string;
  /** Of a photograph, when it was taken, as it says itself. */
  taken?: string;
  /** Of a photograph, where it was taken. */
  place?: Place;
  /** A place in it, where something was taken from a page of it read in Glaukopis: a page, as a citation's locator takes one. */
  locator?: string;
}

/** Words of the writer's: a broadcast and its day, a place, a person. */
export interface WordsSource extends SourceBase {
  sort: 'words';
  words: string;
}

export type Source = WebSource | ReferenceSource | FileSource | WordsSource;

/** A source to be made: all but its id. */
export type NewSource =
  | Omit<WebSource, 'id'>
  | Omit<ReferenceSource, 'id'>
  | Omit<FileSource, 'id'>
  | Omit<WordsSource, 'id'>;

/** A change to a source: what is given is set, what is given as undefined is taken away. Its sort stays. */
export type SourceChange =
  | Partial<Omit<WebSource, 'id' | 'sort'>>
  | Partial<Omit<ReferenceSource, 'id' | 'sort'>>
  | Partial<Omit<FileSource, 'id' | 'sort'>>
  | Partial<Omit<WordsSource, 'id' | 'sort'>>;

/** Words taken in from elsewhere: where they came from, how they read when they were taken, and when. */
export interface Passage {
  id: string;
  /** None, where that has not been given. */
  source: string | null;
  text: string;
  taken: string;
}

/** A file a snippet holds, by its hash. */
export interface HeldFile {
  hash: string;
  name: string;
  extension: string;
  source: string | null;
  taken: string;
  /**
   * Of a copy made to be shown in a figure (turned upright, or made into
   * PNG), the file it was made from, which the notebook holds with it.
   */
  madeFrom?: string;
  /** Of an image, the words read in it by the reading of text, as plain text, where it has been read. */
  text?: string;
}

/** What became of a piece of a snippet. */
export interface Went {
  what: 'text' | 'quotation' | 'figure' | 'reference' | 'file';
  /** The project it went into, and what it was called then. */
  project?: string;
  name?: string;
  element?: string;
  when: string;
}

/**
 * A piece of a snippet: what is dragged and what goes somewhere. `from` and
 * `to` are the places among the parts at the top of its text, `[from, to)`.
 */
export type Piece =
  | { kind: 'own'; from: number; to: number; blocks: Block[] }
  | { kind: 'passage'; from: number; to: number; blocks: Block[]; passage: string }
  | {
      kind: 'figure';
      from: number;
      to: number;
      blocks: Block[];
      hash: string;
      extension: string;
      name: string;
    }
  | { kind: 'file'; from: number; to: number; hash: string; name: string; extension: string };

/** What a snippet holds, for the filters. */
export interface Holds {
  /** Words of the writer's own, or anything else that was not taken in. */
  own: boolean;
  passages: boolean;
  pictures: boolean;
  files: boolean;
  links: boolean;
}

/** A snippet as the interface reads it. */
export interface SnippetRecord {
  id: string;
  /** Given by the writer; empty where none is. */
  name: string;
  /** When it was collected: an ISO date-time. */
  made: string;
  pieces: Piece[];
  /** Its words for finding: its name and its text, in lower case. */
  words: string;
  /** How it begins: its first words, for the lists, where it has no name. */
  begins: string;
  holds: Holds;
  /** The sources of what it holds, in the order met, each once; null among them where something taken in has no source. */
  sources: (string | null)[];
  /** The first picture it holds, for the lists. */
  picture: { hash: string; extension: string } | null;
  went: Went[];
  /**
   * The box it lies in: `FIRST_BOX` where it was given none, or its box is
   * gone; where it lies in a stack, the box of the stack at the top of it.
   */
  box: string;
  /**
   * The stack it lies in, as the rules of reading have it (`stacks.ts`): none
   * where it lies loose, or the stack it was said to lie in is gone.
   */
  in: string | null;
  /** Where its card lies on the surface of its box, its top left corner; none where it is not yet put, and stands in the strip, and none where it lies in a stack. */
  at: Point | null;
  /** The width of its card, in pixels of the surface; none for the usual (`CARD_WIDTH`). */
  width: number | null;
  /** The most its card is high, in pixels of the surface; none where it is as high as what it holds, up to the usual. */
  height: number | null;
  /** Its tags, sorted as words are sorted. */
  tags: string[];
  /** Whether it has been looked at: a snippet taken in from elsewhere is not, until it is chosen. */
  seen: boolean;
}

/**
 * A stack as the interface reads it (`docs/plans/snippets-and-stacks.md`,
 * stage 2): a name and what lies in it in order, its snippets first and then
 * the stacks in it, as an element's text stands before its sub-elements.
 */
export interface StackRecord {
  id: string;
  /** Given by the writer; empty where none is given, and the interface says *Stack*. */
  name: string;
  /** When it was made: an ISO date-time. */
  made: string;
  /** The box it lies in, the box of the stack at the top of it where it lies in a stack. */
  box: string;
  /** Where its column lies on the surface of its box, its top left corner; none where it is not yet put, and stands at the edge, and none where it lies in a stack. */
  at: Point | null;
  /** The width of its column, in pixels of the surface; none for the usual (`CARD_WIDTH`). */
  width: number | null;
  /** Whether its head was folded on the surface. */
  folded: boolean;
  /** The stack it lies in, as the rules of reading have it; none where it lies loose. */
  in: string | null;
  /** The snippets that lie directly in it, in their order. */
  snippets: string[];
  /** The stacks that lie directly in it, in their order. */
  stacks: string[];
  /** The snippets in it at every depth. */
  count: number;
}

/** A place on the surface of a box, in its pixels. */
export interface Point {
  x: number;
  y: number;
}

/** A box of the notebook, which snippets lie in. */
export interface BoxRecord {
  id: string;
  /** Given by the writer; empty for the first box while it has none, which the interface names. */
  name: string;
  /** What it sorts by among the boxes; empty for the first, which stands first. */
  order: string;
}

/** A tag, with how many snippets have it. */
export interface TagCount {
  tag: string;
  count: number;
}

/** A starting text of a new snippet: its name, its lines, and the kind of paragraph they are. */
export interface StartRecord {
  id: string;
  name: string;
  /** Its lines, each a paragraph, apart by a line break. */
  text: string;
  /** The kind of paragraph its lines are: an id of the editor's catalogue; empty for text. */
  begins: string;
  /** What it sorts by among the starting texts. */
  order: string;
}
