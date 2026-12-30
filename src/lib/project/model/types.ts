import type { HeldType } from './changing/held-types';
import type { About } from './sources';
import type { KindFamily } from '$lib/api/documents';
import type { CompositionChanges } from './composition';
import type { Numbering } from '$lib/api/numberings';
import type { When } from './solve';
import type { PlacedNotes, SetOff, TargetWords } from './text';
import type { Role, Contributor } from '$lib/api/people';
import type { Block } from '$lib/api/text';
/** The records of a project, as the interface reads them from the document. */

/**
 * The id of the element at the top of every project: the project itself,
 * whose name is the project's name and whose text its preamble. It has no
 * parent, and everything else stands under it.
 */
export const PROJECT = 'project';

export interface Position {
  x: number;
  y: number;
}

export type Side = 'left' | 'right';

/** The roles, in the order their persons are printed and written. */
export const ROLES: readonly Role[] = ['author', 'editor', 'translator', 'illustrator', 'other'];

/**
 * What belongs to an element as a document. Shown only with
 * what is made of it. What an element does not set it takes from the
 * nearest element over it that does (`Project.documentOf`), but for what is
 * its own: see `OWN_SETTINGS`.
 */
export interface DocumentSettings {
  /** When empty, the name of the element is the title. */
  title?: string;
  subtitle?: string;
  /** The authors and all others who had a part in it, in their order. */
  contributors?: Contributor[];
  keywords?: string[];
  date?: string;
  /** Id of the template: what the document consists of. */
  template?: string;
  /** Id of the reference style; nothing for that of the template. */
  style?: string;
  /** Language of the text, as a BCP 47 tag: en-GB, nb, de, el. */
  language?: string;
  /** What the file formats carry as metadata: isbn, edition, publisher, place, doi. */
  identifiers?: Record<string, string>;
  /**
   * Whether everything made of the document is without its contributors.
   * The document itself keeps them. What holds is what holds
   * for the element that is typeset.
   */
  anonymous?: boolean;
  /**
   * What a PDF of the document was last made for where it was exported, so
   * that it is asked the same the next time, on any computer.
   */
  print?: PrintAsked;
  /**
   * What the document requires otherwise than its template, laid over what
   * the elements above it say. The name is kept in projects:
   * never change it.
   */
  composition?: CompositionChanges;
}

/**
 * What a PDF of a document is made for where it is exported: a screen, a
 * printing press, an archive or a booklet; for a press, which, and what is
 * printed outside its pages; and how it is made a booklet, which printing it
 * as one asks too. What is not said is as `print/made.ts` and
 * `print/booklet.ts` have it.
 */
export interface PrintAsked {
  for?: 'screen' | 'print' | 'archive' | 'booklet';
  /** How the document is made a booklet, where it is printed as one and where a PDF is made for one. */
  booklet?: BookletKept;
  /** One of the presses that come with Glaukopis, by its name; or one of the writer's own that the project carries, by its hash. */
  press?: { included: string } | { own: string };
  /** Marks where the pages are cut. */
  cut?: boolean;
  /** Marks where they are folded, where any is. */
  folds?: boolean;
  /** What is black ink alone is printed over what is under it. */
  blackOver?: boolean;
}

/**
 * How a document is made a booklet: on which paper, by the name `papers.ts`
 * gives it or as `size:<width>x<height>` in points; and whether the pages of
 * the inner sheets are moved towards the fold, by the paper's weight in grams
 * a square metre or by its thickness in millimetres, as is said.
 */
export interface BookletKept {
  paper?: string;
  moved?: boolean;
  by?: 'weight' | 'thickness';
  grams?: number;
  millimetres?: number;
}

/** The settings an element has of its own, never from one over it: a chapter printed alone is not titled as the book. */
export const OWN_SETTINGS: readonly (keyof DocumentSettings)[] = ['title', 'subtitle'];

/**
 * A lane of a timeline: an element, whose branch the lane holds, or each of
 * its children a lane of their own; or a kind of element, every element of
 * which is a lane.
 */
export interface Lane {
  element?: string;
  each?: boolean;
  kind?: string;
}

/** How an element is shown as a timeline, when it is the element in view: its axis, and its lanes. */
export interface TimelineSettings {
  /** Dates of the world, or the units of an invented one. */
  axis?: 'dates' | 'units';
  /** What a unit is called, on the axis of units: "year", "day", or a word of the writer's. */
  unit?: string;
  /** The lanes; none for each child of the element in view a lane. */
  lanes?: Lane[];
}

/**
 * How far the writing of an element has come, as its writer says: an idea,
 * a draft, done. So that a map shows how far the book has come.
 */
export type Status = 'idea' | 'draft' | 'done';

export const STATUSES: readonly Status[] = ['idea', 'draft', 'done'];

/**
 * A kind of element, as the project's writer names it: character, place,
 * event, source, argument, or what the work needs. A name and a colour, and
 * perhaps a text that an element of the kind begins with.
 */
export interface KindRecord {
  id: string;
  name: string;
  /** One of `KIND_COLOURS`, by its name. */
  colour: string;
  /** What the text of a new element of the kind begins with: lines, one paragraph each. */
  template: string;
  /** The kind of paragraph the text of an element of the kind is written in (`model/families.ts`); nothing for text. */
  begins?: string;
  order: string;
}

/**
 * A kind of paragraph or of words of the writer's own: a name and what it is
 * based on. How it looks is the design's, under its id (`styles/<id>`), as
 * every kind's is. Kept in the project, as the kinds of elements are.
 */
export interface PassageKindRecord {
  id: string;
  name: string;
  family: KindFamily;
  /** The id of the kind it is based on: of the document, or what every text can have. */
  basedOn: string;
  order: string;
}

/** Where an element was copied from: another element of the project. */
export interface Origin {
  node: string;
  /**
   * What the original was when the copy was made, or when its change was
   * last seen, in few signs (`Project.fingerprint`). Not there in copies
   * made before this was kept.
   */
  print?: string;
}

export interface NodeRecord {
  id: string;
  /** The element it stands under; nothing for the project itself. */
  parent: string | null;
  order: string;
  /**
   * Where the user put the element, relative to its parent. Null when the
   * element is placed automatically. The element in view stands at the
   * origin whatever this says.
   */
  pos: Position | null;
  collapsed: boolean;
  /**
   * Whether its name is printed as a heading: as the document says where
   * nothing is said (null), else as said here, which wins.
   */
  printed: boolean | null;
  /**
   * What the writer set it as (*Set as*): a level or an other part of its
   * document's type, by its id, which is never shown and never read as a word;
   * nothing where it is as it stands, the level as deep as it is.
   */
  as: string | null;
  /** *Not printed*: neither it nor anything under it is, in a box neither. */
  excluded: boolean;
  /** *Only in boxes*: it and all under it are in no running text, and each is printed where a box shows it. An element is one of the two or neither. */
  onlyInBoxes: boolean;
  /**
   * It is *Boxes* of what is typeset over it, whatever it is called: what boxes on the pages show stands in it, where
   * the writer does not say otherwise (`document/boxes.ts`).
   */
  boxes: boolean;
  /** It holds what a document type brought for what is typeset over it, whatever it is called (`document/boxes.ts`). */
  ofType: boolean;
  /**
   * What the document type that it came with calls it, by which the boxes of the design name it; nothing where the writer
   * made it.
   */
  given: string | null;
  /** Of what is typeset: the element that new texts of its boxes go in, by its id; nothing where that is *Boxes*. */
  newTextsIn: string | null;
  /** Where the element was copied from. */
  origin: Origin | null;
  /** How far its writing has come; nothing where that is not said. */
  status: Status | null;
  /** The id of its kind (`KindRecord`); nothing where it has none. */
  kind: string | null;
  /** When it is, in time; nothing where that is not said. See `project/model/solve.ts`. */
  when: When | null;
  /** What is said of it as a document, of its own: see `Project.documentOf` for what it inherits. */
  document: DocumentSettings;
  /**
   * The document type it holds, as the type was when it was chosen:
   * read where the element says that type, or is the top; nothing
   * where it holds none.
   */
  heldType: HeldType | null;
  /** How it is shown as a timeline, when it is the element in view. */
  timeline: TimelineSettings;
  /** Its numberings, in their order: each holds for its text and for all that is under it. */
  numberings: readonly Numbering[];
  /** The numberings from over it, or of the document type, that are turned off for it and all that is under it, by their ids. */
  numberingsOff: string[];

  // Read from the content.
  title: string;
  titleHtml: string;
  empty: boolean;
  words: number;
  cited: string[];
  /** Of the works cited, those that are cited in draft notes alone. */
  citedInDrafts: string[];
  notes: number;
  /** Of the notes, those said to stand at the foot of the page, and those at the end of the text. */
  placedNotes: PlacedNotes;
  /** The citations that stand in no note, of which a reference style may make one each. */
  citations: number;
  /** The words that stand in notes, which are among the words. */
  noteWords: number;
  /** The figures, the equations and the counts of the text, in the order they stand in. */
  set: SetOff[];
  /** As much of the text as their numbers go by, and what its fields ask for: see `outline.ts`. */
  outline: Block[];
  asks: string[];
  /** The words in its text that are made a target, each target once, in the order they stand in. */
  targets: TargetWords[];
  /** The ids of the kinds of paragraph and of words the text uses, each once, in the order of first use. */
  uses: string[];

  // Where it came from.
  /** Its sources, by their ids in the document's map `sources`, in order. */
  sources: string[];
  /** What is known of how it came. */
  about: About;
  /**
   * Where the things of a surface lie, by their ids, kept with its top
   * (`surfaces/model/cards.ts`). An element of a document written while the
   * surface was a view of every element may hold such a map
   * still: it is left where it is, and nothing reads it.
   */
  surface: Record<string, Position>;

  // What a snippet had, and every element now may.
  /** When it was collected: an ISO date-time; none for an element written where it stands. */
  made: string | null;
  /** Its tags, sorted as words are sorted. */
  tags: string[];
  /** Whether it has been looked at: what was taken in from elsewhere is not, until it is chosen. */
  seen: boolean;
  /** Of a text taken in, its words as they read when it was collected; none where it has no first reading. */
  first: string | null;
  /** The width and the most height of its card on a surface, in pixels; none for the usual. */
  card: { width: number | null; height: number | null };
  /**
   * Whether its card is expanded on a surface of cards (`surfaces/model/cards.ts`),
   * and the size it has expanded where the writer gave it one: kept with the
   * element as `card` is, so that a surface looks the same on the writer's
   * other computers.
   */
  expanded: { on: boolean; width: number | null; height: number | null };
}

/**
 * The arrow of an association: at the end it goes to, at the end it comes
 * from, or at both. None is no arrow, which is what a new association has.
 * The program gives the direction no meaning; it is the writer's.
 */
export type LinkArrow = 'to' | 'from' | 'both';

export const LINK_ARROWS: readonly LinkArrow[] = ['to', 'from', 'both'];

export interface LinkRecord {
  id: string;
  from: string;
  to: string;
  /** Its words, in lines (see `cleanLinkLabel`). */
  label: string;
  /** Absent for none. */
  arrow?: LinkArrow;
  /** The name of one of the colours of kinds (`KIND_COLOURS`); absent for the gold of an association. */
  colour?: string;
}

/** What of an association is carried when it is made anew elsewhere: all but its ends and its id. */
export type LinkLook = Pick<LinkRecord, 'label' | 'arrow' | 'colour'>;

/** A reference as the project carries it, so that a shared project is complete. */
export interface RefRecord {
  id: string;
  key: string;
  type: string;
  fields: Record<string, string>;
  names: Record<
    string,
    { family: string; given?: string; prefix?: string; suffix?: string; literal?: boolean }[]
  >;
  modified: string;
  authors: string;
  year: string;
  title: string;
  container: string;
}

/**
 * A comment on an element, or on a passage of its text: a thread of notes,
 * each by one person, which others answer under it. Never part of the text,
 * nor of any document made from it.
 */
export interface Thread {
  id: string;
  element: string;
  /**
   * The passage it is on, where it is on one: two positions in the text
   * that follow it through every change (Yjs's relative positions), and
   * the words that were there when the comment was made.
   */
  passage: { from: Uint8Array; to: Uint8Array; text: string } | null;
  resolved: boolean;
  /** Where its card stands in the diagram, from its element; where it was moved. */
  card: Position | null;
  /** The first note, and the answers to it, in order. */
  notes: Note[];
}

export interface Note {
  id: string;
  author: { id: string; name: string };
  /** When it was written, and when it was last changed. */
  created: string;
  edited?: string;
  text: string;
}

/** The ways a stretch of a message of the chat can be set. */
export type ChatMarkKind = 'strong' | 'em' | 'underline' | 'strike' | 'code';

/** How a stretch of a message's words is set: from a sign of `text` up to another (UTF-16 offsets). */
export interface ChatMark {
  from: number;
  to: number;
  mark: ChatMarkKind;
}

/** The words of a message, plain with their line breaks, and how stretches of them are set. */
export interface ChatWords {
  text: string;
  marks?: ChatMark[];
}

/**
 * Words of another message quoted at the top of a message:
 * the message they are from, and the words themselves, plain,
 * kept in the message that quotes, so that they stay as they were quoted
 * when the message they are from is changed or taken back.
 */
export interface ChatQuote {
  id: string;
  text: string;
}

/**
 * A message of the chat of a project: kept in the
 * project's document as a note of a comment is, with who wrote it and when.
 * Its author may change it, or take it back. What it has not is left out,
 * so that a message of an earlier version is read as before, and an earlier
 * version shows a later message as its plain words.
 */
export interface ChatMessage {
  id: string;
  author: { id: string; name: string };
  /** When it was written. */
  created: string;
  /** When its author last changed it, where they did. */
  edited?: string;
  /** The message it answers: one that answers none itself. */
  to?: string;
  /** Words of another message it quotes, which stand at its top. */
  quote?: ChatQuote;
  /** Its words, plain, with their line breaks. */
  text: string;
  marks?: ChatMark[];
}

/**
 * Who has read the chat of a project, and how far: kept in
 * the project, so that the others see it. `read` is the message they read
 * last, by its id and when it was written, as the mark on their computer
 * has it.
 */
export interface ChatReader {
  id: string;
  name: string;
  read: { id: string; created: string };
  /** When they read it. */
  when: string;
}

/** One person's one emoji on one message of the chat. */
export interface ChatReaction {
  /** The id of the message. */
  message: string;
  person: { id: string; name: string };
  emoji: string;
  when: string;
}
