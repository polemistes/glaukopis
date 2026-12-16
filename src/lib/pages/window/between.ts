/**
 * The pages of a document in a window of their own, and what that window and
 * the one it belongs to say to each other. The shell makes it, labelled
 * `pages-<the label of the window it belongs to>`, and tells its page by a
 * script run before it what it is to show (`madeWith`). The window it belongs
 * to tells it of another document, as the side it follows comes to one
 * (`SHOW`), and of a place to go to (`PLACE`). It tells that window that it is
 * ready to be told (`READY`), what to show in the text (`TEXT`), and that the
 * pages are to be shown in the side again (`BACK`); and the shell tells that
 * window when it is gone, however it was closed (`CLOSED`). Each is sent to
 * the one window it is for.
 */

import { emitTo } from '@tauri-apps/api/event';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { inTauri } from '$lib/api/backend';
import type { Spot } from '$lib/api/pages';
import type { PagesLeft } from '$lib/project/layout';
import type { KindOf } from '../ways';

/** What the window shows: a document, by its project and the element whose branch it is. */
export interface Shown {
  project: string;
  at: string;
  /** Where its pages are to stand, where that is said. */
  left?: PagesLeft | null;
}

/** What the page of the window is told before it runs: the window it belongs to, and what it is to show. */
export interface MadeWith {
  of: string;
  shown: Shown;
}

/** A place on the pages to go to. */
export interface PlaceAsked {
  project: string;
  spot: Spot;
}

/** A kind of paragraph or of words whose look is to be said, in the panel of everything about it. */
export interface KindAsked {
  project: string;
  kind: KindOf;
}

/** Where the pages are to go: a place, or how a kind looks. */
export type GoAsked = PlaceAsked | KindAsked;

/** What to show in the text: the letters of a word, from a spot up to `to`. */
export interface TextAsked extends PlaceAsked {
  to: number;
}

export const SHOW = 'pages-show';
export const PLACE = 'pages-place';
export const READY = 'pages-ready';
export const TEXT = 'pages-text';
export const BACK = 'pages-back';
export const CLOSED = 'pages-closed';

/** The label of the window of the pages of the window labelled `of`. */
export const pagesLabel = (of: string) => `pages-${of}`;

/** What this window was made to show, where it is one of pages; nothing otherwise. */
export function madeWith(): MadeWith | null {
  const made = (window as { __glaukopisPagesWindow?: Partial<MadeWith> }).__glaukopisPagesWindow;
  const { of, shown } = made ?? {};
  return typeof of === 'string' &&
    typeof shown?.project === 'string' &&
    typeof shown.at === 'string'
    ? { of, shown }
    : null;
}

/** Whether this is a window of pages. */
export const isPagesWindow = () => madeWith() !== null;

/** The label of this window. */
export const ownLabel = () => (inTauri ? getCurrentWebviewWindow().label : 'main');

/** Tells one window something; what cannot be sent is said in the log, not to the writer. */
export function tell(to: string, event: string, payload: unknown = null) {
  if (!inTauri) return;
  emitTo(to, event, payload).catch((error) =>
    console.warn(`${event} could not be told to ${to}`, error),
  );
}

/** Hears what is told to this window alone. Gives what stops it. */
export async function hear<T>(event: string, heard: (payload: T) => void): Promise<() => void> {
  if (!inTauri) return () => {};
  return getCurrentWebviewWindow().listen<T>(event, (e) => heard(e.payload));
}
