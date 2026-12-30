/**
 * Templates: what a document of a kind consists of. Mirrors
 * `commands/templates.rs` and `crates/core/src/templates/`.
 */

import { call } from './backend';
import type { OwnKind } from './documents';
import type { DesignChanges, Design } from './pages';
import type { Block } from './text';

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
  /** Whether the words of the notes are counted in the limit of words; not where nothing is said. */
  withNotes?: boolean;
  abstractWords: number | null;
  keywords: number | null;
  /** The authors are not to be named: for review. */
  anonymous: boolean;
  note: string;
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

/**
 * An element that a document type brings with it, for a box of its design: a document that is given the type is
 * given it, under one element.
 */
export interface ElementOfType {
  /** The boxes of the design name it so. */
  id: string;
  /** What it is called in the document: words, or `@` and one of the words of documents, in the language of that. */
  name: string;
  /** What is written in it, with fields; nothing where that is the writer's to write. */
  blocks?: Block[];
  /** What stands under it, each as an element of its own. */
  under?: ElementOfType[];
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
  /** What it calls parts that the program makes, the bibliography and the notes, by the name of the part. */
  called?: Record<string, string>;
  /** How its text looks and its pages are made, where it has a design of its own. */
  design?: Design;
  /** The elements that the boxes of its design show, and those of what it is based on. */
  elements?: ElementOfType[];
  contents: ContentsItem[];
  /** The kinds of elements it puts in hand, by catalogue id. */
  kinds: string[];
  /** The kinds that stand in its menu of paragraphs, by id. Its design has them (`kinds/<id>/menu`), and that is what a document reads. */
  passageKinds: string[];
  /**
   * The kinds of paragraph Ctrl+Alt with a digit gives, by the digit, "1"
   * to "9"; Ctrl+Alt+0 is text, said or not. Nothing where no
   * digit gives a kind. Its design has them (`keys/<digit>`), and that is what a document reads.
   */
  kindKeys?: Record<string, string>;
  requirements: Requirements;
  outputs: Output[];
  /** The few choices it names for itself, offered where it is chosen. */
  choices?: Choice[];
  /**
   * The files of the fonts it carries, by their hashes among the library's
   * files: those of a type of one's own that its design is set in and that do
   * not come with Glaukopis.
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
 * the form of what a type says otherwise than its base. The option a document
 * has is the one whose design it has whole; none where it has none.
 */
export interface Choice {
  id: string;
  /** What the writer calls it; else its words are `type-choice-<id>`. */
  name?: string;
  options: ChoiceOption[];
  /** The writer made or changed it in this document: it stays where the type is taken anew. No type is saved with this. */
  own?: boolean;
}

export interface ChoiceOption {
  id: string;
  /** What the writer calls it; else its words are `type-choice-<choice>-<id>`. */
  name?: string;
  design: Record<string, unknown>;
  /** What the design does not have where it is taken, by the paths of that: a box, say, which another option has. */
  without?: string[];
}

/**
 * What a type brings of kinds of paragraph and of words, for one of them to be brought into a document of another type: as
 * much of its design as they are and look by, `kinds`, `ordinary`, their `styles` with those that these are based on, and the
 * `colours` and `fonts`; and the writer's own kinds, which a type of theirs carries beside its design.
 */
export interface KindsOfType {
  id: string;
  design: Design;
  ownKinds: OwnKind[];
}

// ---- the catalogue of kinds of elements that make a document ----

export type PartPlace = 'front' | 'back' | 'here' | 'cover' | 'none';
export type PartGroup = 'front' | 'back' | 'cover';

/** A kind of element of the catalogue, as the core has it: see `crates/document/src/parts.rs`. */
export interface PartKindEntry {
  id: string;
  group: PartGroup;
  place: PartPlace;
  /** The name of its style in Word and Writer. */
  style: string;
}

export const templatesList = () => call<TemplateSummary[]>('templates_list');
/** The kinds that each type of the list brings, in the order of the list. */
export const templatesKinds = () => call<KindsOfType[]>('templates_kinds');
export const templatesGet = (id: string) => call<Template>('templates_get', { id });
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
 * writer's own holds it whole, with its row of pages: without what is said of
 * the pages of one element by its id, which is given back apart. The plain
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
