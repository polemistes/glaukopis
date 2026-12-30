/**
 * The window of a snippet as the holder of its one text: what
 * an editor asks of whatever holds its text (`editor/holder.ts`), answered
 * for what is written before it is sent, beside the project's
 * (`editor/project-holder.ts`). The text
 * is a Yjs document of its own, kept by the window until it is sent. It
 * belongs to no element and to no document, cites nothing, has no
 * comments and no words to pass over; its pictures and files are copied
 * beside it (`api/notewindow.ts`), and a figure shows its picture from
 * there (`files/pictures.svelte.ts`).
 */

import { Fragment, Slice, type Node } from 'prosemirror-model';
import { Awareness } from 'y-protocols/awareness';
import { ySyncPluginKey } from 'y-prosemirror';
import * as Y from 'yjs';
import {
  noteWindowAddBytes,
  noteWindowAddFiles,
  noteWindowAddStored,
  type Added,
} from '$lib/api/notewindow';
import type { FigureOf } from '$lib/project/model/picture-width';
import type { TextHolder } from '$lib/editor/holder';
import { documents } from '$lib/document/documents.svelte';
import { kindsOfAllTypes } from '$lib/document/kinds-of-types';
import { kindKeysOf } from '$lib/editor/base/kinds';
import { newTextLanguage, t } from '$lib/i18n';
import type { RefRecord, Thread } from '$lib/project/model/types';
import { notifyError } from '$lib/ui/toast.svelte';
import { toBase64 } from '$lib/util/base64';
import { isPictureEnding } from './text';

const NO_REFS: ReadonlyMap<string, RefRecord> = new Map();
const NO_WORDS: ReadonlySet<string> = new Set();
const NO_THREADS: readonly Thread[] = [];

/** What a figure shows of a file added to the snippet, where it is a picture it shows as it is. */
export function figureOfAdded(file: Added): FigureOf | null {
  if (!isPictureEnding(file.extension)) return null;
  return { hash: file.hash, extension: file.extension, name: file.name, width: file.width };
}

/** Says what could not be added, in one message. */
export function sayNotAdded(problems: string[]) {
  if (problems.length) notifyError(t('notebook-files-not-taken'), problems.slice(0, 4).join('\n'));
}

/** Adds files of this computer to the snippet; what could not be added is said. */
export async function addPaths(paths: string[]): Promise<Added[]> {
  if (!paths.length) return [];
  try {
    const added = await noteWindowAddFiles(paths);
    sayNotAdded(added.problems);
    return added.files;
  } catch (error) {
    notifyError(t('notebook-files-not-taken'), error);
    return [];
  }
}

/** Adds a file the window holds to the snippet: a picture pasted. Nothing where it could not be, which is said. */
export async function addBlob(blob: Blob, name: string): Promise<Added | null> {
  try {
    const content = toBase64(new Uint8Array(await blob.arrayBuffer()));
    return await noteWindowAddBytes(name, content);
  } catch (error) {
    notifyError(t('notebook-files-not-taken'), error);
    return null;
  }
}

/** The file that a node of a text shows or holds, by what it holds; none for one that has none. */
const fileOf = (node: Node): string =>
  String((node.type.name === 'figure' ? node.attrs.file : node.attrs.hash) ?? '');

/** What was pasted without the images and the files that could not be added to the snippet. */
function without(content: Fragment, gone: ReadonlySet<string>): Fragment {
  const kept: Node[] = [];
  content.forEach((node) => {
    if (gone.has(fileOf(node))) return;
    if (node.isText || node.isAtom || node.isTextblock) return void kept.push(node);
    const inner = without(node.content, gone);
    if (inner.eq(node.content)) return void kept.push(node);
    // A cell of a table that has lost its image is an empty one; a row of images that has lost them all is none.
    const filled = inner.size ? inner : node.type.contentMatch.fillBefore(inner, true);
    if (node.type.name === 'row' && !inner.size) return;
    kept.push(node.copy(filled ?? inner));
  });
  return Fragment.from(kept);
}

/**
 * What is pasted, with the images it shows copied beside the snippet: what
 * was copied in a document of Glaukopis names them as the library does,
 * and the snippet cannot be sent with an image that is not beside it. One
 * that the library here does not have is left out, which is said. Nothing,
 * where what is pasted shows none.
 */
function withItsFiles(slice: Slice): Promise<Slice> | null {
  const names = new Map<string, string>();
  slice.content.descendants((node) => {
    if (fileOf(node)) names.set(fileOf(node), String(node.attrs.name || fileOf(node)));
  });
  if (!names.size) return null;
  return (async () => {
    let added: string[] = [];
    try {
      added = await noteWindowAddStored([...names.keys()]);
    } catch (error) {
      console.warn('the images of what was pasted could not be added', error);
    }
    const gone = new Set([...names.keys()].filter((hash) => !added.includes(hash)));
    if (!gone.size) return slice;
    sayNotAdded([...gone].map((hash) => names.get(hash)!));
    const content = without(slice.content, gone);
    const most = Slice.maxOpen(content);
    return new Slice(
      content,
      Math.min(slice.openStart, most.openStart),
      Math.min(slice.openEnd, most.openEnd),
    );
  })();
}

/**
 * What the snippet is cleared by in its name: the name is typed
 * in a field, with its own undo, and is undone with the text only where the
 * whole snippet was cleared.
 */
export const CLEARED = Symbol('the snippet cleared');

/**
 * The holder of the one text of the window, kept in `fragment` of `doc`; with
 * `name`, the name written over it, of which the clearing alone is undone.
 */
export function snippetHolder(doc: Y.Doc, fragment: Y.XmlFragment, name?: Y.Text): TextHolder {
  // What the editor writes is undone; what was there when the window opened is not.
  const undoManager = new Y.UndoManager(name ? [fragment, name] : fragment, {
    trackedOrigins: new Set<unknown>([ySyncPluginKey, CLEARED]),
    captureTimeout: 600,
  });
  const awareness = new Awareness(doc);
  // The text is in no document, and can be of every kind that a document type brings.
  if (!documents.listed) void documents.loadTypes();
  /** A picture added, as a figure shows it; nothing where it is no picture, which is said. */
  const pictured = (file: Added | null): FigureOf | null => {
    if (!file) return null;
    const figure = figureOfAdded(file);
    if (!figure) notifyError(t('figures-picture-not-taken'), file.name);
    return figure;
  };
  return {
    undo: () => undoManager.undo(),
    redo: () => undoManager.redo(),
    undoManager,
    awareness,
    refs: NO_REFS,
    ignored: NO_WORDS,
    ownerOf: () => null,
    has: () => false,
    languageOf: () => newTextLanguage(),
    kindsOf: kindsOfAllTypes,
    shownOf: () => undefined,
    kindKeysOf: () => kindKeysOf(null),
    topOf: () => '',
    threadsOf: () => NO_THREADS,
    // Nothing is cited here, and so nothing is copied as a style writes it.
    citationWritten: () => Promise.reject(new Error('a snippet of its own window cites nothing')),
    cites: false,
    // The window has no tools for a table or a formula. One that is pasted is kept (`text.ts`).
    tablesAndFormulas: false,
    pictureFromFile: async (path) => pictured((await addPaths([path]))[0] ?? null),
    pictureFromBlob: async (blob, name) => pictured(await addBlob(blob, name)),
    received: withItsFiles,
  };
}
