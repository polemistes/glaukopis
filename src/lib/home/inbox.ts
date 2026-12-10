/**
 * The Inbox (`docs/plans/the-inbox-and-surfaces.md`, stage 4): the folder
 * of the list that is always there, first among the folders, which the
 * core keeps and refuses to rename, move or delete. What comes from outside
 * is put in it as documents: in the Inbox itself, or in the folder in it
 * that the writer chose to receive, which follows the writer to their other
 * computers as a setting does.
 */

import { INBOX, type Folder } from '$lib/api/projects';
import { projects } from '$lib/state/projects.svelte';
import { settings } from '$lib/state/settings.svelte';
import { descendants } from './folders';

export { INBOX };

/** Whether a folder is the Inbox, or lies in it. */
export function inInbox(folders: Folder[], id: string): boolean {
  return id === INBOX || descendants(folders, INBOX).has(id);
}

/** The folder that receives: the one chosen, while it is there and in the Inbox; else the Inbox itself. */
export function receivingOf(folders: Folder[], chosen: string): string {
  return chosen && folders.some((f) => f.id === chosen) && inInbox(folders, chosen)
    ? chosen
    : INBOX;
}

/** The folder that receives what comes from outside, as the folders and the settings are now. */
export function receiving(): string {
  return receivingOf(projects.folders, settings.value.inboxReceives);
}

/** Makes a folder the one that receives: the Inbox, or a folder in it. */
export function receiveIn(id: string) {
  if (!inInbox(projects.folders, id)) return;
  settings.set('inboxReceives', id === INBOX ? '' : id);
}
