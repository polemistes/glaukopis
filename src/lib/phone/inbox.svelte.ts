/**
 * The Inbox on the phone (`docs/plans/the-inbox-on-the-phone.md`, part B):
 * the folders and documents of the Inbox as the page reads them, the same
 * list a computer reads (`projects/projects.svelte.ts`), and which documents
 * hold something the server was not sent, which the list colours. The list
 * is read when the page begins, when it comes back to the front, and when
 * a round of the synchronization has ended, which may have brought what
 * another device made or changed; the settings with it, among them the
 * folder that receives, which may have been chosen on another device. What is pure is apart, for the tests:
 * the rows of a folder, the path to it, the tree of the Inbox.
 */

import { INBOX, type Folder, type ProjectInfo } from '$lib/api/projects';
import { onSyncUnsent, syncUnsent } from '$lib/api/sync';
import { byName } from '$lib/ui/tree-menu';
import { folderOf, parentOf } from '$lib/ui/folders';
import { inInbox } from '$lib/projects/changes/inbox';
import { projects } from '$lib/projects/projects.svelte';
import { sync } from '$lib/sync/sync.svelte';
import { readSettingsAgain } from './starting';

/** A row of a folder of the Inbox: a folder in it, or a document. */
export type InboxRow =
  { kind: 'folder'; folder: Folder } | { kind: 'document'; document: ProjectInfo };

/** The key of a row, the same for the same folder or document. */
export const rowKey = (row: InboxRow) =>
  row.kind === 'folder' ? `f:${row.folder.id}` : `d:${row.document.id}`;

/** The newest first: by when each was made, then by when it was last changed, then by name. */
export function newestFirst(a: ProjectInfo, b: ProjectInfo): number {
  if (a.created !== b.created) return a.created < b.created ? 1 : -1;
  if (a.modified !== b.modified) return a.modified < b.modified ? 1 : -1;
  return byName(a, b);
}

/** What a folder shows: its folders first, by name as the list of a computer orders them, then its documents, the newest first. */
export function rowsIn(folders: Folder[], list: ProjectInfo[], folder: string): InboxRow[] {
  const inside = folders
    .filter((f) => f.id !== INBOX && parentOf(folders, f) === folder)
    .sort(byName)
    .map((f): InboxRow => ({ kind: 'folder', folder: f }));
  const documents = list
    .filter((p) => folderOf(folders, p) === folder)
    .sort(newestFirst)
    .map((p): InboxRow => ({ kind: 'document', document: p }));
  return [...inside, ...documents];
}

/** The folders from the Inbox to a folder in it, the Inbox first; the Inbox alone where the folder is not in it. */
export function pathTo(folders: Folder[], folder: string): Folder[] {
  const inbox = folders.find((f) => f.id === INBOX);
  const out: Folder[] = [];
  if (folder !== INBOX && inInbox(folders, folder)) {
    let at = folders.find((f) => f.id === folder);
    while (at && at.id !== INBOX && !out.includes(at)) {
      out.unshift(at);
      const parent = parentOf(folders, at);
      at = parent ? folders.find((f) => f.id === parent) : undefined;
    }
  }
  return inbox ? [inbox, ...out] : out;
}

/** The Inbox and every folder in it, each before what lies in it, by name, with how deep it lies under the Inbox. */
export function inboxTree(folders: Folder[]): { folder: Folder; depth: number }[] {
  const out: { folder: Folder; depth: number }[] = [];
  const seen = new Set<string>();
  const walk = (parent: string, depth: number) => {
    for (const f of folders.filter((x) => parentOf(folders, x) === parent).sort(byName)) {
      if (seen.has(f.id)) continue;
      seen.add(f.id);
      out.push({ folder: f, depth });
      walk(f.id, depth + 1);
    }
  };
  const inbox = folders.find((f) => f.id === INBOX);
  if (!inbox) return out;
  out.push({ folder: inbox, depth: 0 });
  seen.add(INBOX);
  walk(INBOX, 1);
  return out;
}

/**
 * How many pictures the list says a document holds, where it is a document
 * of pictures as far as the list can tell (pictures and no words): one for
 * each part, or the one of its top; none for any other. Its first picture
 * is shown small all the same.
 */
export function picturesOf(document: ProjectInfo): number {
  if (!document.pictures?.length || document.words) return 0;
  return document.maps.length || 1;
}

/** The first picture of a document, by the name the store keeps it by (its hash, an ending where it has one). */
export function firstPicture(document: ProjectInfo): { hash: string; extension: string } | null {
  const name = document.pictures?.[0];
  if (!name) return null;
  const dot = name.lastIndexOf('.');
  return dot > 0
    ? { hash: name.slice(0, dot), extension: name.slice(dot + 1) }
    : { hash: name, extension: '' };
}

class Inbox {
  /** The documents that hold something the server was not sent, by id. */
  unsent = $state.raw<ReadonlySet<string>>(new Set());
  #following: Promise<void> | null = null;
  #reading: Promise<void> | null = null;
  #working = false;

  /**
   * Reads the list again: the folders and the documents, and the settings,
   * of which the folder that receives may have been chosen on another
   * device; one reading at a time, the last asked done after the one going
   * on.
   */
  read(): Promise<void> {
    const before = this.#reading;
    const now = (async () => {
      await before?.catch(() => {});
      await Promise.all([projects.load(), readSettingsAgain()]);
      await this.readUnsent();
    })();
    this.#reading = now;
    return now;
  }

  /** Asks which documents wait to be sent. */
  async readUnsent(): Promise<void> {
    try {
      this.unsent = new Set(await syncUnsent());
    } catch (error) {
      console.warn('which documents wait to be sent could not be asked', error);
    }
  }

  /**
   * Reads the list, and follows from then on which documents wait to be
   * sent, as the core tells it, and the rounds of the synchronization: the
   * list is read again when one has ended.
   */
  follow(): Promise<void> {
    this.#following ??= (async () => {
      await onSyncUnsent((ids) => (this.unsent = new Set(ids))).catch((error) =>
        console.warn('which documents wait to be sent is not heard', error),
      );
      await this.read();
    })();
    return this.#following;
  }

  /** The status of the synchronization was told: where a round has ended, the list is read again. */
  told(state: string) {
    const working = state === 'working';
    if (this.#working && !working) void this.read();
    this.#working = working;
  }
}

export const inbox = new Inbox();

/** Follows the synchronization's status from the page's frame, for `Inbox.told`. */
export function followRounds() {
  $effect(() => {
    inbox.told(sync.status?.state ?? 'off');
  });
}
