/** Documents that are brought in, to become maps. Mirrors `commands/reading.rs`. */

import type { Numbering } from './numberings';
import type { Block, Inline } from './text';
import type { Contributor } from './people';
import { fileEnding } from '$lib/util/file-name';
import { call } from './backend';

/** A part of the document: a heading with what stands under it. */
export interface ImportedSection {
  /** 1 for the parts directly under the title; 0 for what stands before the first heading. */
  level: number;
  heading: Inline[];
  /** How many of the signs its heading begins with are a number written into it, with what ends it; not said where it has none. */
  numbered?: number;
  blocks: Block[];
}

export interface ImportedCounts {
  /** The parts that have a heading. */
  parts: number;
  words: number;
  notes: number;
  figures: number;
  tables: number;
  equations: number;
  /** Works cited that are in the library, as often as they are cited. */
  cited: number;
  /** Works cited by keys that the library does not have, as often as they are cited. */
  notFound: number;
  /** Citations that were found and are not yet tied to references: see `api/found.ts`. */
  found: number;
  /** Those of them that were made by a program that keeps references. */
  foundMade: number;
}

/** A document as it was read. See `crates/core/src/import/document.rs`. */
export interface Imported {
  /** What the file is called. */
  file: string;
  /** The kind of file, in words. */
  kind: string;
  title: Inline[];
  subtitle: string | null;
  /** Who wrote it: contributors in the role of author. */
  authors: Contributor[];
  date: string | null;
  abstract: string | null;
  keywords: string[];
  language: string | null;
  sections: ImportedSection[];
  /** The numberings of the places in its text, for the element that is made of it. */
  numberings?: Numbering[];
  /**
   * The styles that recur beside the body, where the shape of the pages was
   * kept: paragraphs of style `n` are named `style:n` until the writer says
   * what each is.
   */
  styles: StyleFoundView[];
  /** Whether its parts are the document's own headings, read from the shape of a PDF's pages: its outline is shown before it is made. */
  structured: boolean;
  /** What the one who brings the document in should know. */
  remarks: string[];
  counts: ImportedCounts;
  /** What captions begin with that is a word and a number, in the order they come (`captions.rs`). */
  captions?: CaptionFound[];
  /** The pictures that were taken into the store for this document and were not there before. */
  pictures: string[];
}

/**
 * What a caption begins with that is a word and a number, *Figure 1:*, as it is
 * written. The caption keeps them until the writer lets the numbers be left
 * out, and has a count then (`documents/numbers.ts`).
 */
export interface CaptionFound {
  written: string;
}

/** The endings of the files that are taken for documents when they are dropped. */
export const DOCUMENT_ENDINGS = [
  'docx',
  'odt',
  'md',
  'markdown',
  'mdown',
  'mkd',
  'html',
  'htm',
  'xhtml',
  'tex',
  'latex',
  'ltx',
  'rtf',
  'epub',
  'org',
  'rst',
  'typ',
];

/** Those that can be chosen besides: read, and less often met. */
export const OTHER_ENDINGS = [
  'txt',
  'text',
  'adoc',
  'asciidoc',
  'dbk',
  'docbook',
  'jats',
  'fb2',
  'opml',
  'mediawiki',
  'wiki',
  'textile',
  'dj',
  'djot',
  'muse',
  'ipynb',
];

/** Whether a file is taken for a document by its name. */
export function isDocumentPath(path: string): boolean {
  return DOCUMENT_ENDINGS.includes(fileEnding(path));
}

/** Text without marks: a document when nothing else claims the file. */
export function isPlainTextPath(path: string): boolean {
  return ['txt', 'text'].includes(fileEnding(path));
}

/**
 * Reads a document. With a ticket, the reading can be stopped while it goes on;
 * with `stored`, the path is that of a file of the library, in its store.
 */
export const documentRead = (path: string, ticket?: string, stored = false) =>
  call<Imported>('document_read', { path, ticket, stored });

export const documentReadStop = (ticket: string) => call<void>('document_read_stop', { ticket });

/** Takes out of the store the pictures that were taken in for a document of which no map is made. */
export const documentForget = (pictures: string[]) => call<void>('document_forget', { pictures });

/** A style found beside the body of a PDF, as the one who brings it in is shown it. */
export interface StyleFoundView {
  /** The number its paragraphs are named by: `style:<id>`. */
  id: number;
  /** The font's family, where it is known. */
  family: string;
  italic: boolean;
  bold: boolean;
  /** Its size, the body's being 1. */
  size: number;
  /** Whether its paragraphs begin indented. */
  indent: boolean;
  /** Whether its lines are kept as lines. */
  kept: boolean;
  /** The beginning of its first paragraph. */
  sample: string;
  /** How many paragraphs or blocks of lines are in it, and on how many pages. */
  count: number;
  pages: number;
}
