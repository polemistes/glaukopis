/**
 * The text of a snippet written in a window of its own, on both
 * sides of the notebook's inbox: as the window hands it over
 * (`snippetTextOf`), and as the application reads it again, with care
 * (`readSnippetDoc`), since what comes through the inbox is a file that
 * anything could have written. The snippet is a text of the body schema, as
 * the snippets of the notebook are; what is read of it is all that a text
 * holds. The window has no tools for a table, a formula, a note or a
 * citation, but one that was pasted stands in it and can be written in, and
 * so it is in the document too.
 *
 * An earlier version may have written it, and let it wait: what that wrote
 * otherwise is brought forward as in a document (`earlier/alone.ts`).
 * Nothing in it is left out without a word: one that cannot be read whole
 * is not read, and lies where it lay.
 */

import { Node } from 'prosemirror-model';
import type { NotebookFile } from '$lib/api/notebook';
import type { NoteText } from '$lib/api/notewindow';
import type { Numbering } from '$lib/api/numberings';
import { t } from '$lib/i18n';
import { textForward } from '$lib/project/model/earlier/alone';
import { bodySchema, citeItems, safeHref } from '$lib/project/model/schema';
import { fileEnding } from '$lib/util/file-name';

/** The marks of words read of a snippet: not those by which a document knows words of its own. */
const MARKS = new Set([
  'em',
  'strong',
  'underline',
  'strike',
  'code',
  'sup',
  'sub',
  'smallcaps',
  'kind',
  'lang',
  'link',
  // The ground of words: what was marked where the snippet was taken.
  'ground',
]);

/** The endings of the files a snippet shows as pictures: those a figure shows as they are. */
const PICTURES = new Set(['png', 'jpg', 'jpeg', 'svg']);

/** Whether a file of a snippet stands in it as a picture, by the ending of its name. */
export function isPictureEnding(extension: string): boolean {
  return PICTURES.has(extension.toLowerCase());
}

/** How deep the text of a snippet is read: deeper is no text the window made. */
const DEEPEST = 32;

/** What stands in the plain words for what is no word: a line break, and a formula as it is written. */
function leafWords(leaf: Node): string {
  const { name } = leaf.type;
  if (name === 'hard_break') return '\n';
  return name === 'math' || name === 'equation' ? String(leaf.attrs.tex) : '';
}

/** The words of a text as plain text: paragraphs parted by line breaks, and lines within them so; none at its ends. */
function wordsOf(doc: Node): string {
  return doc.textBetween(0, doc.content.size, '\n', leafWords).replace(/^\n+|\n+$/g, '');
}

/** The text of a snippet as the window hands it over: the document, its words, the files it holds, each once, and its name, where one was written. */
export function snippetTextOf(doc: Node, title = ''): NoteText {
  const files = new Map<string, string>();
  doc.descendants((node) => {
    if (node.type.name === 'figure' && node.attrs.file)
      files.set(String(node.attrs.file), String(node.attrs.name ?? ''));
    else if (node.type.name === 'file' && node.attrs.hash)
      files.set(String(node.attrs.hash), String(node.attrs.name ?? ''));
    return true;
  });
  return {
    doc: doc.toJSON(),
    words: wordsOf(doc),
    files: [...files].map(([hash, name]) => ({ hash, name })),
    title: title.trim(),
  };
}

/** Whether a snippet holds nothing: no words, and no file. */
export function isEmptySnippet(text: Pick<NoteText, 'words' | 'files'>): boolean {
  return !text.words.trim() && !text.files.length;
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The marks of a piece of text that are read, a link only where it may be followed. */
function keptMarks(marks: unknown): Json[] {
  if (!Array.isArray(marks)) return [];
  return marks.filter((mark): mark is Json => {
    if (!isObject(mark) || typeof mark.type !== 'string' || !MARKS.has(mark.type)) return false;
    if (mark.type !== 'link') return true;
    const href = isObject(mark.attrs) ? mark.attrs.href : null;
    return typeof href === 'string' && safeHref(href);
  });
}

/**
 * A node of the JSON of a snippet as it is read: a picture or a file
 * pointing to what was taken into the store; none where nothing is left.
 * Fails at one of a kind that no text holds.
 */
function kept(
  value: unknown,
  files: ReadonlyMap<string, NotebookFile>,
  depth: number,
): Json | null {
  const type = isObject(value) ? String(value.type) : '';
  if (depth > DEEPEST || !isObject(value) || !Object.hasOwn(bodySchema.nodes, type))
    throw new RangeError(`no text holds ${type || typeof value} at this place`);
  const attrs = isObject(value.attrs) ? { ...value.attrs } : {};
  if (type === 'text') {
    if (typeof value.text !== 'string' || !value.text) return null;
    return { type, text: value.text, marks: keptMarks(value.marks) };
  }
  if (type === 'figure') {
    const taken = files.get(String(attrs.file ?? ''));
    const shown = taken?.shown;
    if (!shown) return null;
    attrs.file = shown.hash;
    attrs.extension = fileEnding(shown.path);
    attrs.name = shown.name;
  }
  if (type === 'file') {
    const taken = files.get(String(attrs.hash ?? ''));
    if (!taken) return null;
    attrs.hash = taken.file.hash;
    attrs.name = taken.file.name;
    attrs.extension = fileEnding(taken.file.path);
    return { type, attrs };
  }
  if (type === 'citation') {
    const items = citeItems(attrs.items);
    if (!items?.length) return null;
    attrs.items = items;
  }
  if (type === 'math' || type === 'equation') attrs.tex = String(attrs.tex ?? '');
  const content = Array.isArray(value.content)
    ? value.content.flatMap((child) => kept(child, files, depth + 1) ?? [])
    : [];
  // A row of pictures side by side that has lost them all is no row; a cell that has is an empty one.
  if (type === 'row' && !content.length) return null;
  if ((type === 'table_cell' || type === 'table_header') && !content.length)
    content.push({ type: 'paragraph' });
  return { type, attrs, content };
}

/** A text as it was read, and the numberings that its numbers are of, for the element that is to have it. */
export interface SnippetRead {
  doc: Node;
  numberings: readonly Numbering[];
}

/**
 * The text of a snippet that came through the inbox, read with care: only
 * what a text can hold, its pictures and files pointing to what was taken
 * into the store (by the hash the snippet names each by; a picture to what a
 * figure shows of it). None where there is no text, or nothing is left of
 * it: the words, line by line, are what is had then. Fails where there is
 * one, and it cannot be read with all that is in it.
 */
export function readSnippetDoc(
  json: unknown,
  files: ReadonlyMap<string, NotebookFile>,
): SnippetRead | null {
  if (!isObject(json) || json.type !== 'doc') return null;
  try {
    const { text, numberings } = textForward(json);
    const read = kept(text, files, 0);
    if (!(read?.content as unknown[]).length) return null;
    const doc = Node.fromJSON(bodySchema, read);
    doc.check();
    return { doc, numberings };
  } catch (error) {
    console.error('the text of a note could not be read whole', error);
    throw new Error(t('notebook-note-unreadable'), { cause: error });
  }
}
