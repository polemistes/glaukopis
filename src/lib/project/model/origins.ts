/**
 * Where the changes to a project come from, which says how they are saved
 * and undone; and the small things the parts of a project share.
 */

import type * as Y from 'yjs';

/** Origin of changes made by this user outside the editors. */
export const LOCAL = 'local';
/** Origin of changes read from disk: not to be saved again, nor undone. */
export const LOAD = 'load';

/**
 * Origin of what another window of this program wrote into a project open in
 * both: that window saved it, and it is not undone here.
 */
export const WINDOW = 'window';

/** Origin of what the history writes into the document: who is who, and what they deleted. */
export const HISTORY = 'history';

/** Origin of what is put in order when a project is read: saved, but not undone. */
export const TIDY = 'tidy';

/**
 * Origin of what is written in the comments themselves: begun, answered,
 * changed, taken back, settled, moved. Saved, but not undone: Ctrl+Z while
 * one writes must not take a comment away, and the comments have an undo of
 * their own where a note is taken back. What a change of the elements does
 * to the comments, such as the threads of an element removed, is LOCAL and
 * is undone with it.
 */
export const COMMENTS = 'comments';

/**
 * Origin of what is written in the chat of a project: a
 * message said, taken back, or the conversation deleted. Saved, but not
 * undone; the chat is not in the scope of undo at all, so that Ctrl+Z in
 * the text never takes a message back.
 */
export const CHAT = 'chat';

/**
 * Origin of a document type an element is given to hold where the document
 * lacked it: saved, but not undone. It is no change of the
 * writer's to the document, as a work cited is not. A type chosen is held in
 * the change that chose it, and is undone with it.
 */
export const TYPE_HELD = 'type-held';

/**
 * Origin of the copy of a reference style the project holds:
 * saved, but not undone, as a type held where it was lacking is.
 */
export const STYLE_COPY = 'style-copy';

/**
 * Origin of the copy of a work that takes the place of an older one, since
 * the reference was changed: saved, but not undone, as the copy of a style is.
 */
export const REFERENCE_COPY = 'reference-copy';

/**
 * Origin of what a project says of the fonts it carries: saved, but not
 * undone, as the copy of a style is.
 */
export const FONT_CARRIED = 'font-carried';

/** Origin of what a project says of the profiles of presses it carries: saved, but not undone, as its fonts are. */
export const PROFILE_CARRIED = 'profile-carried';

/**
 * Origin of what a project records of itself, which is saved and not undone:
 * that an element was looked at, what was read in a picture, a file a text
 * was found to hold.
 */
export const RECORD = 'record';

/**
 * Origin of where things came from taken out of a project's document and
 * kept here, or put back: saved, and not undone.
 */
export const WHENCE = 'whence';

/**
 * Origin of what a move had taken out of a project, given back to it as the
 * move is undone in the other: saved, and not undone here, since it is there
 * that the move is undone and done again.
 */
export const GIVEN_BACK = 'given-back';

/** An element, or a map, or an association, as the document holds it. */
export type YNode = Y.Map<unknown>;

export function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

export function nowIso(): string {
  return new Date().toISOString().replace(/\.\d+Z$/, 'Z');
}
