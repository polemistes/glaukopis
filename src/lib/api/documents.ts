/** Printing and export, reference styles, how documents look. Mirrors `commands/documents.rs`. */

import type { Block, Inline } from './text';
import { call } from './backend';
import type { Numbering, NumberPosition, Numbers } from './numberings';
import type { FontFamily, PagesRequest } from './pages';
import type { Contributor } from './people';
import type { Template } from './templates';

export interface Tool {
  path: string;
  version: string;
  /** Where it is older than what Glaukopis needs: the least that will do. */
  least?: string;
}

export interface ToolsInfo {
  pandoc: Tool | null;
  pandocApi: number[];
  /** Reads text in pictures: see `api/ocr.ts`. */
  tesseract: Tool | null;
  /** The languages Tesseract has data for, by its names for them: `eng`, `nor`. */
  ocrLanguages: string[];
  /** Draws the pages of PDFs that cannot be drawn otherwise. */
  pdftoppm: Tool | null;
  /**
   * The programs found that are made for a newer macOS than this Mac has,
   * and are not run (`pandoc`, `tesseract`, `pdftoppm`), with the least
   * macOS each needs: `14.8`.
   */
  needsNewerSystem?: Record<string, string>;
  resources: string;
}

export interface StyleSummary {
  id: string;
  title: string;
  /** note, author-date, numeric, label, author, or empty. */
  kind: string;
  own: boolean;
  bibliography: boolean;
}

export interface StyleFound {
  id: string;
  title: string;
  kind: string;
  parent: string | null;
  fields: string[];
  installed: boolean;
}

/** Of paragraphs, or of words within them. */
export type KindFamily = 'paragraph' | 'words';

/**
 * A kind that comes with the application, as the core has it: see
 * `crates/document/src/kinds.rs`. How it is set is said by the design of a document.
 */
export interface KindEntry {
  id: string;
  family: KindFamily;
  /** How the document groups paragraphs of it, `words` for a kind of words only (`project/model/families.ts`). */
  group: string;
  /** The id of the kind it is based on; nothing for text, or plain words. */
  basedOn: string | null;
  /** The name of its style in Word and Writer; empty where it has none. */
  style: string;
  /** Whether it may also stand on words, as a speaker and a direction may. */
  words: boolean;
  /** Whether it is no part of the text that is printed. */
  unprinted: boolean;
  /** Whether every space and sign of it stays as it is typed, and nothing typed or pasted in it is made into anything else. */
  asWritten: boolean;
}

/** A kind in the list that a document carries, as one of the writer's own. What is said of it here holds before what the core's own list says. */
export interface OwnKind {
  id: string;
  name: string;
  family: KindFamily;
  /** The id of the kind it is based on; empty where it is based on none. */
  basedOn: string;
  /** Whether it is part of the text that is printed. What is not said, here and below, is as what it is based on says. */
  printed?: boolean;
  /** Whether every space and sign of it stays as it is typed, and nothing typed or pasted in it is made into anything else. */
  asWritten?: boolean;
}

export interface ExportSection {
  level: number;
  heading: Inline[] | null;
  blocks: Block[];
  element: string | null;
  /** What the element is set as (*Set as*): a level or an other part of the design, by its id, never read as a word. */
  as?: string;
  /** What the document type that it came with calls it, by which the boxes of the design name it. */
  given?: string;
  /** Whether the element says its name is printed, which wins over its level. */
  printed?: boolean;
  /** How deep the element stands in the tree of the document, whatever names there are. */
  depth?: number;
  /** Of a kind Glaukopis makes, deeper down than the parts: what it is about. */
  made?: ExportMade;
  /**
   * The names of the authors its own Document properties say, none of those of
   * the document over it: printed where its part or division puts them.
   */
  authors?: string[];
  /** Where the first of them is, and its own subtitle: said by the fields in it, and in the headers of its pages. */
  affiliation?: string;
  subtitle?: string;
  /** The numberings of the elements that hold in it, by their keys among those of the document (`ExportDocument.numberings`). */
  numbered?: string[];
  /** The ids of the numberings of the document type that do not hold in it. */
  numbersOff?: string[];
}

/**
 * What a part Glaukopis makes deeper down than the parts is about:
 * the sections, in the list it stands in, of everything printed of
 * the element directly over it, from one up to another; and that element's
 * details, where it is no top of a list, the document or a part, whose
 * details are the document's.
 */
export interface ExportMade {
  of: [number, number];
  about?: ExportAbout;
}

/** The details of an element that a title page, a half title or the keywords print. */
export interface ExportAbout {
  title: Inline[];
  subtitle?: string;
  contributors: ExportContributor[];
  date?: string;
  keywords: string[];
}

/**
 * An element of a matter or cover kind among the direct children of the
 * element printed: its text at level 0, its children from level 1.
 */
export interface ExportPart {
  /** What the element is set as: an other part of the design, by its id. */
  as: string;
  element: string | null;
  title: Inline[];
  sections: ExportSection[];
  /** Whether the element says its name is printed, which wins over its kind. */
  printed?: boolean;
  /** Which numberings hold in it, as of a section. */
  numbered?: string[];
  numbersOff?: string[];
}

/**
 * One thing of a document, in the order it is printed, which is the order
 * of the tree: a part, by where it stands among the parts, or a
 * run of the sections of the text, from one up to another.
 */
export type ExportPlaced = { part: number } | { sections: [number, number] };

/** A person of the document, with what they did for it. */
export type ExportContributor = Contributor;

export interface ExportReference {
  id: string;
  key: string;
  type: string;
  fields: Record<string, string>;
  names: Record<string, unknown[]>;
}

export interface ExportDocument {
  title: Inline[];
  subtitle?: string;
  /** The authors and all others who had a part in it, in their order. */
  contributors: ExportContributor[];
  /** Whether nothing made of it names a contributor. */
  anonymous?: boolean;
  date?: string;
  keywords: string[];
  language?: string;
  /** What the file formats carry as metadata: isbn, edition, publisher, place, doi. */
  identifiers: Record<string, string>;
  /** The elements of a matter or cover kind among the direct children of the element printed. */
  parts: ExportPart[];
  sections: ExportSection[];
  /**
   * What only boxes on its pages show, and is in none of its texts: elements in *Boxes*, or that stand under one
   * that is not printed. Each stands `depth` 1 and `level` 0, with those under it after it, whose headings are from level 1.
   */
  boxed?: ExportSection[];
  /** Where the parts stand among the runs of the text; without it, the order is that of the template's contents. */
  order?: ExportPlaced[];
  references: ExportReference[];
  /** The kinds of paragraph and of words that are the writer's own, which the project carries. */
  kinds?: OwnKind[];
  /** The numberings of its elements that hold in it, the outermost first, each with a key of its own: a copy of one has the same id. */
  numberings?: NumberingHanded[];
}

/** A numbering as it is handed over with a document. */
export interface NumberingHanded extends Numbering {
  key: string;
}

/** A document to be made a file of, in the design that its pages are made by, and with all that is said of them. */
export interface DocumentRequest extends Pick<
  PagesRequest,
  'design' | 'changes' | 'within' | 'types' | 'kindsWithin' | 'adjusted'
> {
  document: ExportDocument;
  style: string;
  /** The reference style as the document holds it: used in place of the computer's of the id where it is given. */
  styleXml?: string;
  /** The template whole; the plain one where nothing is given. */
  template?: Template;
  /** Which of the template's outputs: `document` where nothing is given. */
  output?: string;
  key: string;
}

/** A part of a document as it is sent to be set: its text is sent once, and named by its stamp from then on. */
export interface LeanSection {
  level: number;
  heading: Inline[] | null;
  element: string | null;
  as?: string;
  given?: string;
  printed?: boolean;
  depth?: number;
  made?: ExportMade;
  authors?: string[];
  affiliation?: string;
  subtitle?: string;
  numbered?: string[];
  numbersOff?: string[];
  /** Tells the text from every other, and from itself as it was before it was changed. */
  stamp: string;
  /** The text. Nothing, where it was sent before. */
  blocks: Block[] | null;
}

export interface LeanDocument extends Omit<ExportDocument, 'sections' | 'boxed'> {
  sections: LeanSection[];
  boxed?: LeanSection[];
}

export type Target = 'pdf' | 'docx' | 'odt' | 'latex' | 'markdown' | 'html' | 'epub';

export interface Exported {
  path: string;
  also: string[];
  warnings: string[];
  missing: string[];
}

export const toolsInfo = (again = false) => call<ToolsInfo>('tools_info', { again });
/** The fonts that pages can be set in on this computer, whatever a document carries. */
export const fontsList = () => call<FontFamily[]>('fonts_list');
/** The scripts that a font can be chosen for, where no pages tell which of them a document has letters of (`pagesScripts`). */
export const fontsScripts = () => call<string[]>('fonts_scripts');

export const stylesList = () => call<StyleSummary[]>('styles_list');
export const stylesSearch = (query: string) => call<StyleFound[]>('styles_search', { query });
export const stylesFetch = (id: string) => call<StyleSummary>('styles_fetch', { id });
export const stylesImport = (path: string) => call<StyleSummary>('styles_import', { path });
export const stylesRead = (id: string) => call<string>('styles_read', { id });
/** A shape a new style begins from, as its CSL. */
export type StyleShape = 'author-date' | 'numeric' | 'note';
export const stylesShape = (name: StyleShape) => call<string>('styles_shape', { name });
export const stylesSave = (id: string, title: string, xml: string) =>
  call<StyleSummary>('styles_save', { id, title, xml });
export const stylesDelete = (id: string) => call<void>('styles_delete', { id });
export const styleSample = (xml: string, references: ExportReference[], language?: string) =>
  call<string>('style_sample', { xml, references, language: language ?? null });

/** A citation as it stands in a text: its works, with what is said of each, and whether the author is named in the sentence. */
export interface Cited {
  items: {
    id: string;
    locator?: string;
    label?: string;
    prefix?: string;
    suffix?: string;
    suppressAuthor?: boolean;
  }[];
  mode: 'normal' | 'intext';
}

/**
 * What the reference style of an id writes of works, or of one citation of
 * them, as HTML: the citation alone in the block `gk-sample-1`, as the
 * first of a document; without one, the works as the entries of `refs`,
 * and each cited once in a block `gk-sample-…`. A work given by its id
 * alone is the library's. With `xml`, the style as a document holds it,
 * which is used in place of the computer's of the id.
 */
export const styleWritten = (
  style: string,
  references: ExportReference[],
  citation: Cited | null,
  language?: string,
  xml?: string,
) =>
  call<string>('style_written', {
    style,
    xml: xml ?? null,
    references,
    citation,
    language: language ?? null,
  });

/** Works as a reference style writes them in a bibliography: the HTML, and the key each was given, by its id. */
export interface StyleEntries {
  html: string;
  keys: Record<string, string>;
}

/** Works as a reference style writes them, each entry the block `ref-<key>` of the HTML; a work by its id alone is the library's. */
export const styleEntries = (style: string, references: ExportReference[], language?: string) =>
  call<StyleEntries>('style_entries', { style, references, language: language ?? null });

/** How what stands in a margin is in a file: left out, in its line, in a small text box, or counted by Word or Writer. */
export type Way = 'out' | 'line' | 'frames' | 'counted';
/** Where it stands in its line. */
export type InLine = 'before' | 'after';

/** An annotation, or a number of a numbering that stands in a margin. */
export interface Beside {
  way: Way;
  /** Where nothing is said it is at the side of the margin that it stands in. */
  place?: InLine;
  /** So many spaces part it from the words; a tab where nothing is said. */
  spaces?: number;
}

/** What of the pages goes into a file for Word or Writer. */
export interface Choices {
  look: 'design' | 'plain';
  /** The size of the pages and their margins, what stands at their head and foot, and where an element begins one. */
  page: 'pages' | 'none';
  edges: 'pages' | 'none';
  breaks: 'pages' | 'none';
  columns: 'one' | 'pages';
  fields: 'fields' | 'words';
  /** Of notes that stand beside the text. */
  notes: 'footnotes' | 'frames';
  boxes: 'out' | 'near' | 'text';
  annotations: Beside;
  /** The numberings that stand in a margin, by their keys in the document: what is not said of one is left out. */
  numberings: Record<string, Beside>;
}

/** A numbering of a document whose numbers stand in a margin. */
export interface NumberingOffered {
  key: string;
  /** Nothing where it is called what it numbers. */
  name?: string;
  numbers: Numbers;
  position: NumberPosition;
}

/** Which of the choices a document has something for. */
export interface Offered {
  edges: boolean;
  breaks: boolean;
  columns: boolean;
  fields: boolean;
  notes: boolean;
  boxes: boolean;
  annotations: boolean;
  numberings: NumberingOffered[];
  /** The text has a field that says what the pages alone know, and that Word and Writer have none for. */
  byPages: boolean;
}

/** Makes a document a file of any kind but a PDF, which is its pages as they are shown (`print/document.ts`). */
export const documentExport = (
  request: DocumentRequest,
  target: Exclude<Target, 'pdf'>,
  path: string,
  options: { biblatex?: boolean; choices?: Choices } = {},
  ticket?: string,
  /** The key of pages made of the same document, for what was chosen of what is set on them. */
  pages?: string,
) => call<Exported>('document_export', { request, target, path, options, ticket, pages });
/** What of the pages a document has that can be chosen of a file for Word or Writer. */
export const documentOffered = (request: DocumentRequest) =>
  call<Offered>('document_offered', { request });
/** Stops the making of a file that was asked for with a ticket: it then fails with the kind `stopped`. */
export const documentExportStop = (ticket: string) =>
  call<void>('document_export_stop', { ticket });
export const openPath = (path: string, reveal = false) => call<void>('open_path', { path, reveal });

/**
 * A document without its texts: its elements, how they stand, and what in them may be numbered, with the
 * kinds of the writer's own; and what is told of it, where a field in a text says that.
 */
export type OutlineDocument = Pick<
  ExportDocument,
  'language' | 'parts' | 'sections' | 'boxed' | 'order' | 'kinds'
> &
  Partial<
    Pick<
      ExportDocument,
      'title' | 'subtitle' | 'contributors' | 'anonymous' | 'date' | 'identifiers'
    >
  >;
