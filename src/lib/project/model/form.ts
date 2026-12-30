/**
 * The version of the file format of a document, which is called its form here: a number that rises each time a
 * document may hold something that an earlier version of the application does not know, or that a later one must
 * know that it lacks. It is no version of Glaukopis, and does not rise with each release.
 *
 * **Every document says it, always**: from when it is made, converted or joined (`migrate.ts`). So whoever opens one knows
 * what it meets: the form of this version; a later one, which it does not open; or an earlier one, or none said, which is
 * converted (`earlier/`) or, where that cannot be, not opened. The versions before 0.4.0 said a form only of a document
 * that held something of it, and most said none: a form under the ninth, or none, is a document of theirs.
 *
 * Why it must be known before a text is shown: the binding of the editor to
 * the document (y-prosemirror) takes out of the document whatever its
 * schema cannot make, the block or the words with the mark, and what it
 * takes out is gone for everyone who shares the project. So a document of a
 * later form is never given to an editor of this version: it is not opened
 * (`projects/projects.svelte.ts`, `notebook/converting.ts`), and what the
 * others send of it is not taken in (`sharing/connection.svelte.ts`).
 *
 * A document says its form in a map of its own, `form`, with the number as
 * the key and nothing told by the value. A key and not a value, each set
 * once and never again: only what is set for the first time names its map
 * and its key in the change it travels in, so that the form of a change
 * can be read from its bytes, before anything of it is taken in.
 */

import type { Fragment, Node } from 'prosemirror-model';
import { Plugin, type Transaction } from 'prosemirror-state';
import { AddMarkStep, ReplaceAroundStep, ReplaceStep } from 'prosemirror-transform';
import * as Y from 'yjs';

/**
 * The form of the texts this version writes and reads. The second came with
 * the ground of words, a highlight, and the sheets of rich text,
 * which are no more: one in a document is made ordinary text before a text
 * is shown (`project/model/sheets.ts`). The third is the notebook reshaped into
 * snippets: no mark came with it, so nothing below names it; the document of
 * Snippets says it before the first snippet of the new shape is in it
 * (`notebook/model/notebook.svelte.ts`, `SNIPPETS_FORM`), since what an
 * earlier version must not do is write notes of the old shape into such a
 * document, or read its snippets as notes. A project never says it. The
 * fourth came with the fields in a text: the number of the page, the title, a count.
 * The fifth came with captions that are paragraphs: a table without what was said
 * of it in it, and a row that has them among its things. The sixth came with words
 * that are made a target. The seventh came with images in the cells of a table,
 * with what a list has for a caption, with words that go with a field, and with the marks of what stands
 * among the words and is none: a cross-reference, a citation, a formula. The eighth came with the numberings
 * of a text: numbers at places, and what is said of them at a line and of a paragraph.
 * The ninth is that of 0.4.0, the first that every document says: a document that says it has been converted, or was
 * never of an earlier version.
 *
 * The core has the same number, `FORM` in `projects.rs`, which is raised with it: a test there holds the two alike.
 */
export const FORM = 9;

/** That of the captions that are paragraphs. */
export const FORM_OF_CAPTIONS = 5;
/** That of the numberings of a text, with all that is said of them. */
const FORM_OF_NUMBERINGS = 8;

/** The marks of words that an earlier form does not know, by their names in the schema, each with the form it came with. */
const SINCE_MARKS: Readonly<Record<string, number>> = { ground: 2, target: 6 };

/** The form a mark of words needs, by its name; the first for one every form knows. */
export const formOfMark = (name: string): number => SINCE_MARKS[name] ?? 1;

/** So with what stands in a text and is not words. */
const SINCE_NODES: Readonly<Record<string, number>> = {
  field: 4,
  tabular: FORM_OF_CAPTIONS,
  row: FORM_OF_CAPTIONS,
  place: FORM_OF_NUMBERINGS,
};

export const formOfNode = (name: string): number => SINCE_NODES[name] ?? 1;

/** That of an image in a cell of a table, which held paragraphs alone. */
export const FORM_OF_IMAGE_IN_CELL = 7;

const isCell = (node: Node | null | undefined): boolean =>
  node?.type.name === 'table_cell' || node?.type.name === 'table_header';

/** So with what is said of such a thing or of a paragraph: an editor of an earlier form takes it away as soon as that is changed. */
const SINCE_SAID: Readonly<Record<string, number>> = {
  short: 7,
  before: 7,
  after: 7,
  marks: 7,
  numberings: FORM_OF_NUMBERINGS,
  numbers: FORM_OF_NUMBERINGS,
};

export function formOfSaid(attrs: Readonly<Record<string, unknown>>): number {
  let form = 1;
  for (const name in SINCE_SAID) if (attrs[name]) form = Math.max(form, SINCE_SAID[name]);
  // A cross-reference to the number that a numbering gives a place.
  return attrs.form === 'numbering' ? FORM_OF_NUMBERINGS : form;
}

/** The map of a document that says its form. */
const NAME = 'form';

/** A key of the map as the form it stands for; 0 for a key that is none. */
function number(key: unknown): number {
  if (typeof key !== 'string' || !/^[1-9][0-9]{0,8}$/.test(key)) return 0;
  return Number(key);
}

/** The form of a document: the highest it says, and the first where it says none. */
export function formOf(doc: Y.Doc): number {
  let form = 1;
  for (const key of doc.getMap(NAME).keys()) form = Math.max(form, number(key));
  return form;
}

/**
 * Says that the document is of the form `to` from now on, where it is not
 * already. In a change of its own, to be made before the first thing of
 * that form is put into a text: a server that knows of forms lets those go
 * who do not know this one when it is told, before the thing itself comes.
 */
export function raiseForm(doc: Y.Doc, to: number): void {
  if (to <= 1 || !Number.isInteger(to)) return;
  const said = doc.getMap<boolean>(NAME);
  if (said.has(String(to))) return;
  doc.transact(() => said.set(String(to), true));
}

/** The form that what stands in a piece of a text needs, and the marks of its words; `inCell`, where the piece itself stands in a cell. */
function formIn(piece: Node | Fragment, inCell = false): number {
  let form = 1;
  piece.descendants((node, _pos, parent) => {
    form = Math.max(form, formOfNode(node.type.name), formOfSaid(node.attrs));
    if (node.type.name === 'figure' && (inCell || isCell(parent)))
      form = Math.max(form, FORM_OF_IMAGE_IN_CELL);
    for (const mark of node.marks) form = Math.max(form, formOfMark(mark.type.name));
    return form < FORM;
  });
  return form;
}

/** The form a text is of by what it holds: the first where it holds nothing a later form brought. */
export const formOfText = (text: Node): number => formIn(text);

/**
 * The form of what a change puts into a text: of the things and the marks the change
 * itself brings, on words it puts in or on words that were there. The words
 * that were there already are not gone through: this is asked of every
 * change, and a text may be long.
 */
function formOfChange(tr: Transaction): number {
  let form = 1;
  for (const [n, step] of tr.steps.entries()) {
    if (form >= FORM) break;
    if (step instanceof AddMarkStep) form = Math.max(form, formOfMark(step.mark.type.name));
    else if (step instanceof ReplaceStep || step instanceof ReplaceAroundStep) {
      const { from, slice } = step as ReplaceStep & { from: number };
      const $at = slice.size ? tr.docs[n].resolve(from) : null;
      const inCell =
        !!$at && Array.from({ length: $at.depth }, (_, d) => $at.node(d + 1)).some(isCell);
      form = Math.max(form, formIn(slice.content, inCell));
    }
  }
  return form;
}

/**
 * Has the document of a text say the form of what is put into the text,
 * before it is put in: asked of every change of the text in the editor,
 * whoever makes it, a command, a paste, a drop or an undo. The binding
 * writes the change into the document only after it has been made here, so
 * the form is said first, in a change of its own.
 */
export function saysForm(text: Y.XmlFragment): Plugin {
  return new Plugin({
    filterTransaction(tr) {
      const doc = text.doc;
      if (!tr.docChanged || !doc) return true;
      // Nothing more to say where the document is of this version's form already.
      const said = formOf(doc);
      if (said >= FORM) return true;
      const form = formOfChange(tr);
      if (form > said) raiseForm(doc, form);
      return true;
    },
  });
}

/** The name of the map as a change names it: its length, then its letters. */
const NAMED = [NAME.length, ...new TextEncoder().encode(NAME)];

/**
 * Whether the bytes hold the name of the map at all. A change that sets a
 * form for the first time names the map so; most changes, and every project
 * that says no form, do not, and are not read further: a whole project is
 * many thousands of pieces, and this is asked of each one that is opened.
 */
function namesTheMap(update: Uint8Array): boolean {
  for (let at = update.indexOf(NAMED[0]); at >= 0; at = update.indexOf(NAMED[0], at + 1)) {
    let same = at + NAMED.length <= update.length;
    for (let i = 1; same && i < NAMED.length; i++) same = update[at + i] === NAMED[i];
    if (same) return true;
  }
  return false;
}

/**
 * The highest form a change says, read from its bytes with nothing taken
 * in; 0 where it says none. Bytes that are no change say none: what takes
 * them in says what is wrong with them.
 */
export function formInUpdate(update: Uint8Array): number {
  if (!namesTheMap(update)) return 0;
  let form = 0;
  try {
    for (const struct of Y.decodeUpdate(update).structs) {
      const item = struct as { parent?: unknown; parentSub?: unknown };
      if (item.parent === NAME) form = Math.max(form, number(item.parentSub));
    }
  } catch {
    return 0;
  }
  return form;
}

/** The highest form among a state and the changes after it, as they are kept on disk; the first where none is said. */
export function formOfStored(state: Uint8Array | null, updates: Uint8Array[]): number {
  let form = state ? formInUpdate(state) : 0;
  for (const update of updates) form = Math.max(form, formInUpdate(update));
  return Math.max(form, 1);
}

/** What a text says of the numbers of its lines in the shape before the eighth form: of a paragraph, and of a line. */
const OLD_NUMBERS: Readonly<Record<string, readonly string[]>> = {
  paragraph: ['numbering', 'every', 'side', 'only', 'from'],
  linemark: ['counted', 'hidden', 'shown'],
};

/** The blocks that only the texts of v0.1.0 had, with others in them. */
const OF_THE_FIRST = new Set([
  ...['blockquote', 'verse', 'verse_line', 'script', 'passage'],
  ...['bullet_list', 'ordered_list', 'list_item'],
]);

/**
 * Whether a block of a text is as only v0.1.0 had it: one of those, or two texts side by side of which one holds something
 * else than paragraphs.
 */
export const isOfTheFirst = (node: Y.XmlElement): boolean =>
  OF_THE_FIRST.has(node.nodeName) ||
  (node.nodeName === 'parallel_side' &&
    node.toArray().some((part) => part instanceof Y.XmlElement && part.nodeName !== 'paragraph'));

/**
 * Whether something in a text is of a shape that is no longer read: a block of the first version; a caption from before the
 * fifth form, as an image with words in it and a table with a part for them; or a number from before the eighth, as a
 * paragraph that says how its lines are numbered, a line that says whether it is counted, and an inline number.
 */
function isOfOldShape(node: Y.XmlElement): boolean {
  const { nodeName } = node;
  if (nodeName === 'table_caption' || nodeName === 'refmark' || isOfTheFirst(node)) return true;
  if (nodeName === 'figure') return node.length > 0;
  const said = OLD_NUMBERS[nodeName];
  if (said?.some((name) => (node.getAttribute(name) ?? null) !== null)) return true;
  return node.toArray().some((part) => part instanceof Y.XmlElement && isOfOldShape(part));
}

/**
 * Whether a document holds something of a shape that is no longer read. No editor of this version is given such a
 * text: it would take the image, the table, the number or the block out of the document.
 */
export function holdsOldShape(doc: Y.Doc): boolean {
  for (const node of doc.getMap('nodes').values())
    for (const name of ['body', 'title']) {
      const text = node instanceof Y.Map ? node.get(name) : null;
      if (!(text instanceof Y.XmlFragment)) continue;
      if (text.toArray().some((part) => part instanceof Y.XmlElement && isOfOldShape(part)))
        return true;
    }
  return false;
}

/** That a document holds what this version no longer reads. */
export class EarlierForm extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EarlierForm';
  }
}

/** That a document is of a later form than this version knows, in the words of where it was met. */
export class LaterForm extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LaterForm';
  }
}
