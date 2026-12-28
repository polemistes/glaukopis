/**
 * The numberings of a text: what is numbered along it, and how. An element has as many as the writer wants, and
 * each holds for the element and all that is under it; a document type can have some too (`numberings` in its
 * design). `crates/document/src/numberings.rs` has the same. How they are counted is in
 * `project/model/numberings.ts`.
 *
 * Nothing here is named for a kind of text or made for one: every setting is the same for every numbering.
 */

/**
 * What a numbering numbers: each passage as a whole, each paragraph, each line as the writer broke it, each line as it
 * falls on the page, or the places in the text where the writer puts a number.
 */
export const NUMBERS = ['passages', 'paragraphs', 'lines', 'page-lines', 'places'] as const;
export type Numbers = (typeof NUMBERS)[number];

/** Where a number stands: in a margin, in the text before what it is of, or on a line of its own above that. */
export const NUMBER_POSITIONS = ['left', 'right', 'inner', 'outer', 'text', 'above'] as const;
export type NumberPosition = (typeof NUMBER_POSITIONS)[number];

/** Where the count begins again: nowhere, or at each of these; or at each number of another numbering, by its id. */
export type NumbersAgain = 'never' | 'page' | 'element' | 'passage' | { at: string };

/** How a number is written, by an example of it. */
export const NUMBER_FORMS = ['1', 'a', 'A', 'i', 'I'] as const;

/** What stands in `kinds` for the names of elements that are printed, and for what is in tables. */
export const HEADINGS = 'heading';
export const TABLES = 'table';
/** The same for the notes that stand at the end of the text, whose lines only a numbering of the lines of the page can count. */
export const NOTES = 'note';

/** A numbering. What is not said is as `numberingWith` in `project/model/numberings.ts` has it. */
export interface Numbering {
  /** By which the text says what is said of it. The nearest over a text with an id is the one that is meant. */
  id: string;
  /** What the writer calls it; nothing where that is what it numbers. */
  name?: string;
  numbers: Numbers;
  /** A number is printed where it can be divided by this: 5 of lines and 1 of the others where nothing is said. */
  every?: number;
  /** The left margin where nothing is said, and in the text for places. */
  position?: NumberPosition;
  /** It holds only for the paragraphs where it is turned on, and of these counts those of its kinds. */
  chosen?: true;
  /** The kinds of paragraph that are counted or not where that is otherwise than the kinds themselves say, by their ids; and `HEADINGS`, `TABLES` and `NOTES`, which are not. So it is also for a paragraph that the numbering is turned on for. */
  kinds?: Record<string, boolean>;
  /** Empty lines are counted too. */
  empty?: true;
  /** How a number is written, by an example of it: `1` where nothing is said. */
  form?: string;
  /** What is printed, with `%n` for the number and `%{id}` for that of another numbering: `%n` where nothing is said. */
  text?: string;
  /** The same for a cross-reference to it. */
  refers?: string;
  /** What the count begins with: 1 where nothing is said. */
  begin?: string;
  /** How much each number is raised by: 1 where nothing is said. */
  step?: number;
  again?: NumbersAgain;
  /** Whether the first number, where the count begins, is always or never printed; nothing where it is as the others. */
  first?: 'always' | 'never';
  /** From the number to the text, in points; nothing where that is as the style of numbers has it. */
  distance?: number;
  /** The distance is from the paragraph, and not from the column it stands in. */
  fromParagraph?: true;
  /** How its characters look otherwise than the style of numbers: what can be said of words in a design. */
  look?: Record<string, unknown>;
}

/**
 * What the writer said by hand of one number, or of a line that has none. For a passage and a paragraph it stands at the
 * first line of it. What is not said is left out.
 */
export interface NumberSaid {
  /** What was typed in its place, from which the count goes on. */
  number?: string;
  /** Whether it is numbered, whatever else says. */
  counted?: boolean;
  /** Whether it is printed, whatever else says. */
  shown?: boolean;
  position?: NumberPosition;
  /** Whether the count begins again here, whatever else says. */
  again?: boolean;
  /** Counted together with the one before, as one. */
  joined?: true;
}

/** What is said by hand at a line, by the ids of the numberings. */
export type NumbersSaid = Record<string, NumberSaid>;

/** Which numberings are turned on and off for a paragraph alone, by their ids: where they hold, while its kind says whether it is counted there. */
export type NumberingsHeld = Record<string, boolean>;
