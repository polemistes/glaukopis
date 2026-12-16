/**
 * Templates: what a document of a kind consists of (ADR 0038). Mirrors
 * `commands/templates.rs` and `crates/core/src/templates/`.
 */

import { call } from './backend';
import type { OwnKind } from './documents';
import type { DesignChanges, Design } from './pages';

export type TemplateGroup =
  | 'plain'
  | 'article'
  | 'book'
  | 'fiction'
  | 'stage'
  | 'poetry'
  | 'other'
  | 'journal'
  | 'publisher'
  | 'style-guide'
  | 'own';

/** The parts of a document the core makes itself, by what the settings and the text hold. */
export type GeneratedPart =
  | 'half-title'
  | 'title-page'
  | 'keywords'
  | 'contents'
  | 'list-of-figures'
  | 'list-of-tables'
  | 'body'
  | 'notes'
  | 'bibliography';

/** One item of the order of a document: a generated part, or every element of a kind. */
export type ContentsItem = { part: GeneratedPart } | { kind: string };

export interface Requirements {
  words: number | null;
  abstractWords: number | null;
  keywords: number | null;
  /** The authors are not to be named: for review. */
  anonymous: boolean;
  note: string;
  /** From how many words, or lines, a quotation is to stand by itself. */
  quoteWords?: number;
  quoteLines?: number;
}

export type OutputTarget = 'pdf' | 'docx' | 'odt' | 'latex' | 'markdown' | 'html' | 'epub';

/** A file the template makes: the document itself, or a cover (a later piece). */
export interface Output {
  id: string;
  /** Nothing for the document itself, which is named by the interface. */
  name?: string;
  targets: OutputTarget[];
  /** The places it prints: nothing for front, body and back. */
  places?: PartPlace[];
}

/** What a list says of the pages of a type, as its design has them. */
export interface TemplatePages {
  /** The paper: a4, letter, a5, b5, legal, or custom, with its width and height in millimetres. */
  paper: string;
  width: number;
  height: number;
  /** The font of the text, and its size in points. */
  font: string;
  size: number;
  lineSpacing: number;
  /** The reference style, by id. */
  style?: string;
}

export interface TemplateSummary {
  id: string;
  name: string;
  group: TemplateGroup;
  description: string;
  confidence: string;
  checked: string;
  /** What it was made from: the template it is based on. */
  basedOn?: string;
  /** What it brings, for a list to say of each: its pages, as its design has them. */
  pages: TemplatePages;
  /** Its parts in their order. */
  contents: ContentsItem[];
  requirements: Requirements;
}

/** A template whole: what a built-in one leaves to its base is filled in by the core on reading. */
export interface Template {
  id: string;
  name: string;
  group: TemplateGroup;
  description: string;
  source?: { name: string; url: string; checked: string; confidence: string; notes: string };
  /** What it was made from. */
  basedOn?: string;
  /** The reference style, by id. */
  style?: string;
  /** The lines of its pages are numbered. */
  lineNumbers?: boolean;
  /** What it calls parts that the program makes, the bibliography and the notes, by the name of the part. */
  called?: Record<string, string>;
  /** How its text looks and its pages are made, where it has a design of its own. */
  design?: Design;
  contents: ContentsItem[];
  /** The kinds of elements it puts in hand, by catalogue id. */
  kinds: string[];
  /** The kinds of paragraph and of words it puts in hand, by id. */
  passageKinds: string[];
  /**
   * The kinds of paragraph Ctrl+Alt with a digit gives, by the digit, "1"
   * to "9" (ADR 0066); Ctrl+Alt+0 is text, said or not. Nothing where no
   * digit gives a kind.
   */
  kindKeys?: Record<string, string>;
  requirements: Requirements;
  outputs: Output[];
  /** The few choices it names for itself, offered where it is chosen (sketch 1 of the typesetting). */
  choices?: Choice[];
  /**
   * The files of the fonts it carries, by their hashes among the library's
   * files: those of a type of one's own that its design is set in and that do
   * not come with Glaukopis. The pictures of its design are named where they are said.
   */
  fonts?: string[];
  /**
   * The writer's own kinds of paragraph and of words that the document it was
   * saved of had: a document that is given it is given those it has none of
   * the same id of. Of a type of one's own.
   */
  ownKinds?: OwnKind[];
}

/**
 * One of the few choices a type names for itself: *Page*, *Chapters begin*.
 * Each option is a piece of design laid over the type's when it is taken, in
 * the form of what a type says otherwise than its base. Their words are
 * `type-choice-<id>` and `type-choice-<id>-<option>`. The option a document
 * has is the one whose design it has whole; none where it has none.
 */
export interface Choice {
  id: string;
  options: ChoiceOption[];
}

export interface ChoiceOption {
  id: string;
  design: Record<string, unknown>;
}

// ---- the catalogue of kinds of elements that make a document ----

export type PartPlace = 'front' | 'back' | 'here' | 'cover' | 'none';
export type PartGroup = 'front' | 'back' | 'cover';

/** A kind of element of the catalogue, as the core has it: see `templates/kinds.rs`. */
export interface PartKindEntry {
  id: string;
  group: PartGroup;
  basedOn: string | null;
  place: PartPlace;
  /** Whether a document has one of it, or many. */
  one: boolean;
  /** The name of its style in Word and Writer. */
  style: string;
}

export const templatesList = () => call<TemplateSummary[]>('templates_list');
export const templatesGet = (id: string) => call<Template>('templates_get', { id });
/** A document type of the writer's own that an earlier version kept, as a document that says it is to have it now. */
export interface TypeBefore {
  /** The type that comes with Glaukopis nearest to it, by its id. */
  type: string;
  /** The reference style it said, where that is another than the nearest type's. */
  style?: string;
}

/** The types of the writer's own that an earlier version kept, each by its id. */
export const templatesBefore = () => call<Record<string, TypeBefore>>('templates_before');
/** The design of a type: its own, or that of the nearest it is based on, or the plain one. */
export const templatesDesign = (id: string) => call<Design>('templates_design', { id });
/** The design of a type with options of the choices it names taken, by the ids of the choices. */
export const templatesDesignWith = (id: string, chosen: Record<string, string>) =>
  call<Design>('templates_design_with', { id, chosen });
/**
 * Which option of each choice of a type a design has: the first whose design
 * it holds whole; a choice of which it has none is not named.
 */
export const templatesChosenIn = (id: string, design: Design) =>
  call<Record<string, string>>('templates_chosen_in', { id, design });
/**
 * Saves a type of the writer's own, whole: under its id where it is one of
 * theirs, else under a new one made of its name. Returns it as the list has it.
 */
export const templatesSaveOwn = (template: Template) =>
  call<TemplateSummary>('templates_save_own', { template });
/** Takes a type of the writer's own away. */
export const templatesDeleteOwn = (id: string) => call<void>('templates_delete_own', { id });
/**
 * A design with what a document says otherwise laid in, as a type of the
 * writer's own holds it whole: without the pages laid by hand, and what is
 * said of one element by its id, which are given back apart. The plain
 * design where none is given.
 */
export const templatesDesignForType = (design: Design | null, changes: DesignChanges[]) =>
  call<DesignForType>('templates_design_for_type', { design, changes });

/** A design as a type of one's own holds it, and what of the document's pages alone it has not. */
export interface DesignForType {
  design: Design;
  /** Changes by their paths, which give the document's pages as they were where they are laid over the design. */
  kept: DesignChanges;
}

// ---- a type of one's own as a file ----

/** What the name of a type's file ends in. */
export const TYPE_ENDING = 'glaukopis-type';
/**
 * Writes a type of the writer's own as one file at `path`, with the fonts and
 * pictures it carries and its reference style where that is one of their own.
 */
export const templatesWriteFile = (id: string, path: string) =>
  call<void>('templates_write_file', { id, path });
/**
 * Takes in a type from its file, among the writer's own, with its fonts,
 * pictures and style; under a new id where one of theirs has its id and is
 * another. Returns it as the list has it.
 */
export const templatesTakeIn = (path: string) =>
  call<TemplateSummary>('templates_take_in', { path });
