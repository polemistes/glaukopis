/**
 * What the ways into Snippets share (`docs/plans/snippets-and-stacks.md`,
 * stage 3, *The ways in*): what is known of an image taken in as a file,
 * when a photograph was taken, a text written into a text snippet as plain
 * words or as a document, a document parted into its texts and its
 * pictures in their order, and a file that is neither text nor image put in
 * Files, said in a message with **Show** (decision 3).
 */

import { Fragment, type Node as PMNode } from 'prosemirror-model';
import type { FileView } from '$lib/api/files';
import { filesFolderCreate, filesMove } from '$lib/api/files';
import { notebookToLibrary, type NotebookFile } from '$lib/api/notebook';
import { withCaptions } from '$lib/project/model/captions';
import { bodySchema } from '$lib/project/model/schema';
import { files } from '$lib/files/store.svelte';
import { t } from '$lib/i18n';
import { router } from '$lib/state/router.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import type { Snippets } from './tree/snippets.svelte';
import type { About } from './model/types';

/** What the core read of an image taken in as a file, as what is known of its snippet keeps it. */
export function aboutOfFile(taken: NotebookFile): Omit<About, 'way'> {
  const about: Omit<About, 'way'> = {};
  const camera: NonNullable<About['camera']> = {};
  if (taken.camera?.make) camera.make = taken.camera.make;
  if (taken.camera?.model) camera.model = taken.camera.model;
  if (camera.make || camera.model) about.camera = camera;
  if (taken.pixels) about.pixels = { width: taken.pixels.width, height: taken.pixels.height };
  if (typeof taken.turned === 'number') about.turned = taken.turned;
  return about;
}

/**
 * When a photograph was taken, as a snippet keeps its time, where it says
 * so (of no time zone: as a time of this device); else `fallback`, when it
 * was collected.
 */
export function madeOfFile(taken: NotebookFile, fallback: string): string {
  if (!taken.taken) return fallback;
  const time = new Date(taken.taken);
  return Number.isNaN(time.getTime()) ? fallback : time.toISOString();
}

/** Words as a text snippet keeps them as they first read: a line to each paragraph, none empty. */
export function plainLines(text: string): string {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n');
}

/** The words of a paragraph as they read: a line break as a new line, none at its ends. */
export function paragraphWords(paragraph: PMNode): string {
  let out = '';
  paragraph.forEach((child) => {
    if (child.isText) out += child.text ?? '';
    else if (child.type.name === 'hard_break') out += '\n';
  });
  return out.replace(/^\n+|\n+$/g, '');
}

/** The words of a text as they read, plain: a paragraph to a line, those that hold none left out. */
export function wordsOfDoc(doc: PMNode): string {
  const out: string[] = [];
  doc.descendants((node) => {
    if (!node.isTextblock) return true;
    const words = paragraphWords(node);
    if (words.trim()) out.push(words);
    return false;
  });
  return out.join('\n');
}

/** Writes paragraphs into a text snippet just made, in the place of the empty one it was made with. */
export function writeParagraphs(notebook: Snippets, snippet: string, paragraphs: PMNode[]) {
  if (!paragraphs.length) return;
  notebook.fillFrom(snippet, bodySchema.topNodeType.create(null, Fragment.from(paragraphs)));
}

/** A picture of a document, as an image snippet is made of it. */
export interface PicturePart {
  kind: 'picture';
  /** The file a figure shows, by its hash. */
  hash: string;
  extension: string;
  name: string;
  alt: string;
  /** What was said under it, where anything was. */
  caption: string;
}

/** A part of a document, parted for snippets of one kind each: a text, a picture, or a file that is neither. */
export type DocPart =
  { kind: 'text'; doc: PMNode } | PicturePart | { kind: 'file'; hash: string; name: string };

/** The captions that stand after a figure among the parts of a document. */
function captionsOf(parent: PMNode, at: number): PMNode[] {
  const kindOf = (n: number) => {
    const node = parent.child(n);
    return node.type.name === 'paragraph' ? String(node.attrs.kind) : null;
  };
  const { to } = withCaptions(parent.childCount, at, kindOf);
  return Array.from({ length: to - at - 1 }, (_, n) => parent.child(at + 1 + n));
}

/** A figure among the parts of a document, with the words of the captions it has there. */
function pictureOf(parent: PMNode, at: number): PicturePart {
  const figure = parent.child(at);
  return {
    kind: 'picture',
    hash: String(figure.attrs.file ?? ''),
    extension: String(figure.attrs.extension ?? ''),
    name: String(figure.attrs.name ?? ''),
    alt: String(figure.attrs.alt ?? ''),
    caption: captionsOf(parent, at)
      .map((node) => node.textContent.trim())
      .filter(Boolean)
      .join(' '),
  };
}

/**
 * A document of the body schema parted into what snippets of one kind are
 * made of, in the order it holds them: each run of text between pictures a
 * text, each picture (one of a row too) a picture, each file a file. A text
 * that holds no words is left out.
 */
export function partsOfDoc(doc: PMNode): DocPart[] {
  const parts: DocPart[] = [];
  let run: PMNode[] = [];
  const endRun = () => {
    const text = bodySchema.topNodeType.create(null, Fragment.from(run));
    if (run.length && text.textContent.trim()) parts.push({ kind: 'text', doc: text });
    run = [];
  };
  /** Takes the pictures among some parts, and gives how far the captions of the last of them go. */
  const picture = (parent: PMNode, at: number): number => {
    if (parent.child(at).attrs.file) parts.push(pictureOf(parent, at));
    return captionsOf(parent, at).length;
  };
  for (let at = 0; at < doc.childCount; at++) {
    const node = doc.child(at);
    if (node.type.name === 'figure') {
      endRun();
      at += picture(doc, at);
    } else if (node.type.name === 'row') {
      endRun();
      node.forEach((item, _, n) => {
        if (item.type.name === 'figure') picture(node, n);
      });
    } else if (node.type.name === 'file') {
      endRun();
      if (node.attrs.hash)
        parts.push({ kind: 'file', hash: String(node.attrs.hash), name: String(node.attrs.name) });
    } else run.push(node);
  }
  endRun();
  return parts;
}

// ---- files put in Files ----

/** A file that is neither text nor image, to be put in Files, with where it came from. */
export interface ForFiles {
  hash: string;
  name: string;
  /** Where it came from, as Files says it: an address, or the file's name. */
  origin: string | null;
}

/** A file taken in that is to go to Files, with its own name as where it came from. */
export function forFiles(taken: NotebookFile): ForFiles {
  return { hash: taken.file.hash, name: taken.file.name, origin: taken.file.name };
}

/**
 * Puts files the notebook took into the store among the library's files
 * (`notebookToLibrary`), in a new folder of Files where a name for one is
 * given; says it in a message with **Show**, which opens Files at the first
 * of them. What could not be put there is said; it is held by nothing, and
 * leaves the store at the next start. Gives the files put there.
 */
export async function putInFiles(
  given: ForFiles[],
  folder: string | null = null,
): Promise<FileView[]> {
  if (!given.length) return [];
  const moved: FileView[] = [];
  for (const file of given) {
    try {
      moved.push(await notebookToLibrary(file.hash, file.origin));
    } catch (error) {
      notifyError(t('notebook-ways-in-not-put', { name: file.name }), error);
    }
  }
  if (!moved.length) return moved;
  if (folder?.trim()) {
    try {
      const made = await filesFolderCreate(folder.trim(), null);
      await filesMove(
        moved.map((f) => f.hash),
        made.id,
      );
    } catch (error) {
      console.warn('the folder of the files put in Files could not be made', error);
    }
  }
  void files.reload();
  sayPutInFiles(moved);
  return moved;
}

/** Says that files were put in Files, with Show, which opens Files at the first of them. */
export function sayPutInFiles(moved: FileView[]) {
  if (!moved.length) return;
  const first = moved[0].hash;
  toasts.show({
    kind: 'ok',
    message: t('notebook-ways-in-put', { count: moved.length }),
    action: { label: t('common-show'), run: () => router.go({ view: 'files', file: first }) },
  });
}
