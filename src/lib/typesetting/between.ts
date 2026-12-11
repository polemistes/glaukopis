/**
 * The typesetting pane in a window of its own (record 0172), and what it and
 * the window it was taken out of tell each other. The shell makes the window,
 * labelled `typesetting-<the window's label>`, and tells its page by a script
 * run before it what it is to show (`madeWith`). The window it belongs to
 * tells it which document to set as the side it shows moves (`FOLLOW`), and
 * what Look is asked for there (`LOOK`); it
 * tells that window to show an element in the text (`GO`), that it is ready
 * to be told (`READY`); and the shell tells that window when it is closed,
 * however it was, so that the pane comes back there (`CLOSED`). Each is sent
 * to the one window it is for.
 */

import { emitTo } from '@tauri-apps/api/event';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { inTauri } from '$lib/api/backend';

/** What the window of the typesetting pane is told when it is made. */
export interface TypesettingMade {
  /** The label of the window it was taken out of. */
  of: string;
  project: string;
  /** The element whose branch is the document. */
  at: string;
}

/** What the document of the pane is: what the window it belongs to tells it as its side moves. */
export interface Followed {
  project: string;
  at: string;
  /** The name of the document, where it is not the element in view of the side. */
  named: string | null;
  /** The element the text of the side is at, so that its place in the pages can be shown. */
  current: string | null;
  /** Whether the Look column stands beside the pages. */
  look: boolean;
}

export const FOLLOW = 'typesetting-follow';
export const LOOK = 'typesetting-look';
export const GO = 'typesetting-go';
export const READY = 'typesetting-ready';
export const CLOSED = 'typesetting-closed';

/** The label of the window of the typesetting pane of the window labelled `of`. */
export const typesettingLabel = (of: string) => `typesetting-${of}`;

/** What this window was made to show, where it is the window of a typesetting pane; nothing otherwise. */
export function madeWith(): TypesettingMade | null {
  const made = (window as { __glaukopisTypesetting?: unknown }).__glaukopisTypesetting;
  if (!made || typeof made !== 'object') return null;
  const { of, project, at } = made as Record<string, unknown>;
  return typeof of === 'string' && typeof project === 'string' && typeof at === 'string'
    ? { of, project, at }
    : null;
}

/** Whether this window is that of a typesetting pane. */
export const isTypesettingWindow = () => madeWith() !== null;

/** The label of this window. */
export const ownLabel = () => (inTauri ? getCurrentWebviewWindow().label : 'main');

/** Tells one window something; what cannot be sent is said in the log, not to the writer. */
export function tell(to: string, event: string, payload: unknown = null) {
  if (!inTauri) return;
  emitTo(to, event, payload).catch((error) =>
    console.warn(`${event} could not be told to ${to}`, error),
  );
}

/** Hears what is told to this window alone. Returns what stops it. */
export async function hear<T>(event: string, heard: (payload: T) => void): Promise<() => void> {
  if (!inTauri) return () => {};
  return getCurrentWebviewWindow().listen<T>(event, (e) => heard(e.payload));
}
