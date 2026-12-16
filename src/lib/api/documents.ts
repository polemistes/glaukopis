/** Printing and export, reference styles, how documents look. Mirrors `commands/documents.rs`. */

import type { Block, Inline } from '$lib/project/model/text';
import { call } from './backend';
import type { FontFamily, PagesRequest } from './pages';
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

export type Align = 'left' | 'center' | 'right' | 'justified';
export type Case = 'none' | 'upper' | 'smallcaps';
/**
 * How a kind of paragraph or of words differs from the kind it is based
 * on: what is not said is as the base has it. Lengths with their unit,
 * as `1.27cm`. See ADR 0029.
 */
export interface Look {
  /** In points. */
  size?: number;
  /** 1 is single spacing, 2 is double. */
  lineSpacing?: number;
  align?: Align;
  indentLeft?: string;
  indentRight?: string;
  /** How far the first line begins in, beyond the rest. */
  firstLine?: string;
  spaceBefore?: string;
  spaceAfter?: string;
  bold?: boolean;
  italic?: boolean;
  case?: Case;
  underline?: boolean;
  /** In letters of equal width, as code is. */
  monospace?: boolean;
  /** Kept on the page with what follows it. */
  keepWithNext?: boolean;
  newPage?: boolean;
  /** What stands in a paragraph that holds no text of its own: the sign of a break. */
  text?: string;
  /** The family of the font. */
  font?: string;
  /** `#rrggbb`. */
  colour?: string;
}

/** Of paragraphs, or of words within them. */
export type KindFamily = 'paragraph' | 'words';

/**
 * A kind that comes with the application, as the core has it: see
 * `document/kinds.rs`. How it is set is said by the design of a document.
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
  /** Whether a numbering counts its lines. */
  counted: boolean;
  /** Whether it may also stand on words, as a speaker and a direction may. */
  words: boolean;
}

/** A kind of the writer's own, as the document carries it. */
export interface OwnKind {
  id: string;
  name: string;
  family: KindFamily;
  /** The id of the kind it is based on. */
  basedOn: string;
  look: Look;
}

export interface ExportSection {
  level: number;
  heading: Inline[] | null;
  blocks: Block[];
  element: string | null;
  /** The kind of element the section was made from, where it is a kind of the catalogue (ADR 0038). */
  kind?: string;
  /** The name the writer gave the part that the element is, where it is one of their own. */
  called?: string;
  /** Whether the element says its name is printed, which wins over its level (ADR 0153). */
  printed?: boolean;
  /** How deep the element stands in the tree of the document, whatever names there are (ADR 0153). */
  depth?: number;
  /** Of a kind Glaukopis makes, deeper down than the parts: what it is about (record 0182). */
  made?: ExportMade;
  /**
   * The names of the authors its own Document properties say, none of those of
   * the document over it: printed where its part or division puts them.
   */
  authors?: string[];
}

/**
 * What a part Glaukopis makes deeper down than the parts is about (record
 * 0182): the sections, in the list it stands in, of everything printed of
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
 * element printed: its text at level 0, its children from level 1 (ADR 0038).
 */
export interface ExportPart {
  kind: string;
  element: string | null;
  title: Inline[];
  sections: ExportSection[];
  /** The name the writer gave it, where it is a part of their own. */
  called?: string;
  /** Whether the element says its name is printed, which wins over its kind (ADR 0153). */
  printed?: boolean;
}

/**
 * One thing of a document, in the order it is printed, which is the order
 * of the tree (ADR 0118): a part, by where it stands among the parts, or a
 * run of the sections of the text, from one up to another.
 */
export type ExportPlaced = { part: number } | { sections: [number, number] };

export interface ExportAuthor {
  name: string;
  affiliation?: string;
  email?: string;
  orcid?: string;
}

/** A person of the document, with what they did for it. */
export type ExportContributor = ExportAuthor & { role: 'author' | 'editor' | 'translator' };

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
  /** The authors, the editors and the translators, in their order. */
  contributors: ExportContributor[];
  /** Whether nothing made of it names a contributor (record 0191). */
  anonymous?: boolean;
  date?: string;
  keywords: string[];
  language?: string;
  /** What the file formats carry as metadata: isbn, edition, publisher, place, doi (ADR 0038). */
  identifiers: Record<string, string>;
  /** The elements of a matter or cover kind among the direct children of the element printed (ADR 0038). */
  parts: ExportPart[];
  sections: ExportSection[];
  /** Where the parts stand among the runs of the text; without it, the order is that of the template's contents. */
  order?: ExportPlaced[];
  references: ExportReference[];
  /** The kinds of paragraph and of words that are the writer's own, which the project carries. */
  kinds?: OwnKind[];
}

/** A document to be made a file of, in the design that its pages are made by, and with all that is said of them. */
export interface DocumentRequest extends Pick<
  PagesRequest,
  'design' | 'changes' | 'within' | 'adjusted'
> {
  document: ExportDocument;
  style: string;
  /** The reference style as the document holds it (record 0183): used in place of the computer's of the id where it is given. */
  styleXml?: string;
  /** The template whole (ADR 0038); the plain one where nothing is given. */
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
  kind?: string;
  called?: string;
  printed?: boolean;
  depth?: number;
  made?: ExportMade;
  authors?: string[];
  /** Tells the text from every other, and from itself as it was before it was changed. */
  stamp: string;
  /** The text. Nothing, where it was sent before. */
  blocks: Block[] | null;
}

export interface LeanDocument extends Omit<ExportDocument, 'sections'> {
  sections: LeanSection[];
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

export const stylesList = () => call<StyleSummary[]>('styles_list');
export const stylesSearch = (query: string) => call<StyleFound[]>('styles_search', { query });
export const stylesFetch = (id: string) => call<StyleSummary>('styles_fetch', { id });
export const stylesImport = (path: string) => call<StyleSummary>('styles_import', { path });
export const stylesRead = (id: string) => call<string>('styles_read', { id });
/** A shape a new style begins from, as its CSL (record 0183). */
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
 * which is used in place of the computer's of the id (record 0183).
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

/** Works as a reference style writes them in a bibliography: the HTML, and the key each was given, by its id (record 0168). */
export interface StyleEntries {
  html: string;
  keys: Record<string, string>;
}

/** Works as a reference style writes them, each entry the block `ref-<key>` of the HTML; a work by its id alone is the library's. */
export const styleEntries = (style: string, references: ExportReference[], language?: string) =>
  call<StyleEntries>('style_entries', { style, references, language: language ?? null });

/** Makes a document a file of any kind but a PDF, which is its pages as they are shown (`print/document.ts`). */
export const documentExport = (
  request: DocumentRequest,
  target: Exclude<Target, 'pdf'>,
  path: string,
  options: { biblatex?: boolean } = {},
  ticket?: string,
) => call<Exported>('document_export', { request, target, path, options, ticket });
/** Stops the making of a file that was asked for with a ticket: it then fails with the kind `stopped`. */
export const documentExportStop = (ticket: string) =>
  call<void>('document_export_stop', { ticket });
export const openPath = (path: string, reveal = false) => call<void>('open_path', { path, reveal });
