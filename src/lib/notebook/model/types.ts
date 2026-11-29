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

/** What became of a snippet or a stack, or of a piece of a note of the old shape. */
export interface Went {
  /** Of `element`, it went into a map as an element, or into the text of one made of a stack it lay in. */
  what: 'text' | 'quotation' | 'figure' | 'reference' | 'file' | 'element';
  /** The project it went into, and what it was called then. */
  project?: string;
  name?: string;
  element?: string;
  /** Of `element`, what the element was called when it was made. */
  called?: string;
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

/**
 * The two kinds of snippet (`docs/plans/snippets-and-stacks.md`, stage 3): a
 * piece of text, written in the editor of the texts, and an image of the
 * store.
 */
export type SnippetKind = 'text' | 'image';

/** The image an image snippet is: a file of the store, by its hash, and its name as it came. */
export interface SnippetImage {
  hash: string;
  extension: string;
  name: string;
  /** What the writer said the image shows, where a figure it was once said so. */
  alt?: string;
}

/** The way a snippet came. */
export type Way =
  | 'written'
  | 'pasted'
  | 'file'
  | 'selection'
  | 'area'
  | 'image'
  | 'page'
  | 'window'
  | 'shared'
  | 'camera'
  | 'read'
  | 'import';

/**
 * What is known of a snippet, collected when it was collected and never
 * asked for: a plain record, of which every part may be missing.
 */
export interface About {
  way?: Way;
  /** Of an import, the program its notes were written in. */
  program?: string;
  /** The device it was collected on, by its name. */
  device?: string;
  /** The writer's name, as the settings have it. Never the email. */
  writer?: string;
  /** Of what was shared on a phone, the app it was shared from, where Android says it. */
  app?: string;
  /** Of an image that stood in a figure, or on a page, what was said under it. */
  caption?: string;
  /** Of a photograph, the camera it was taken with, each part where it says. */
  camera?: { make?: string; model?: string };
  /** Of an image, how large it is in its pixels, as it was kept. */
  pixels?: { width: number; height: number };
  /** Of a photograph, which way the camera was held: its Exif orientation, 1 to 8. */
  turned?: number;
  /**
   * Of a text made of the words read in an image, the id of the image
   * snippet it was read from: its words are those under the image's page
   * in a PDF made of the stack, and are not made pages of their own
   * (`book.svelte.ts`).
   */
  readFrom?: string;
  /** Of what came from a page of the web, what the page said of itself, and what more was found of what was taken. */
  page?: AboutPage;
}

/**
 * What a page of the web said of itself in its head, and of what was taken
 * from it what more the plugin found: each where it was said.
 */
export interface AboutPage {
  author?: string;
  /** When it was published, as the page wrote it. */
  published?: string;
  /** The name of the site. */
  site?: string;
  /** Its language, as its tag says it. */
  language?: string;
  doi?: string;
  /** Of a selection, the page's address that leads back to its very words (a text fragment). */
  back?: string;
  /** Of an image, its own address. */
  image?: string;
}

/**
 * A file of a note of the old shape that is neither text nor image, waiting
 * for a computer to put it in Files (the document's `toFiles`).
 */
export interface ToFile {
  hash: string;
  name: string;
  extension: string;
  /** Its source, where it had one. */
  source: string | null;
}

/** A snippet as the interface reads it. */
export interface SnippetRecord {
  id: string;
  /**
   * Of the new shape always given (*Names*); of a note of the old shape,
   * which the rule of reading has not yet brought to the new, empty where
   * none was given.
   */
  name: string;
  /** When it was collected: an ISO date-time; of a photograph that says when it was taken, that time. */
  made: string;
  /** Text or image. A note of the old shape not yet reshaped is read as text. */
  kind: SnippetKind;
  /** Of an image snippet, its image; none for a text. */
  image: SnippetImage | null;
  /**
   * Of a text snippet taken in, its words as they read when it was
   * collected, paragraphs by a line break; none where it has no first reading.
   */
  first: string | null;
  /** What is known of it. */
  about: About;
  /**
   * What it holds, as `pieces.ts` reads it: of a text snippet its runs, as
   * of a note; of an image snippet one figure, its image.
   */
  pieces: Piece[];
  /** Its words for finding: its name and its text, in lower case. */
  words: string;
  /** How it begins: its first words, for the lists, where it has no name. */
  begins: string;
  holds: Holds;
  /**
   * Its sources. Of the new shape, the snippet's own, as it keeps them, in
   * their order. Of a note of the old shape, the sources of what it holds,
   * in the order met, each once; null among them where something taken in
   * has no source.
   */
  sources: (string | null)[];
  /** The first picture it holds, for the lists: of an image snippet, its image. */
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
  /** What became of it: of a stack a note of several things became, what became of the note. */
  went: Went[];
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
