/**
 * What is collected on the phone made documents in the folder of the Inbox
 * that receives (`docs/plans/the-inbox-on-the-phone.md`, part B, item 2), as
 * a computer's page makes them of what comes in: a text written, photographs
 * and pictures or files chosen are put into the phone's own inbox, as the
 * window *Quick document* puts what it writes into a computer's (a text by
 * `noteWindowSend`, files by `collectedTake`, where a photograph is made
 * smaller as the setting says); the page then takes what lies there and makes
 * documents of it with the same `documentsOfInbox` a computer's first window
 * uses (`notebook/of-inbox.ts`), each saying that it came from this phone. A
 * thing lies in the phone's inbox until it is made: Android may end the page
 * at any time.
 * Photographs and pictures for a document of pictures are made the same
 * way, and their parts then carried to the end of that document, each a
 * part of its own (`pictures.ts`).
 * A file that is neither text nor picture goes to Files, said without
 * *Show*: the phone has no Files to show it in. One taking at a time: what is
 * asked while one is made is taken right after it.
 */

import { collectedTake } from '$lib/api/collected';
import {
  notebookDevice,
  notebookInboxMade,
  notebookInboxTake,
  notebookToLibrary,
  type InboxItem,
} from '$lib/api/notebook';
import { syncNow } from '$lib/api/sync';
import { t } from '$lib/i18n';
import type { ForFiles } from '$lib/notebook/collecting';
import { snippetsOfInbox } from '$lib/notebook/inbox';
import { documentsOfInbox } from '$lib/notebook/of-inbox';
import { filesIntoLibrary } from '$lib/notebook/to-library';
import { treeKeptNowhere } from '$lib/notebook/tree/snippets.svelte';
import { writeElsewhere } from '$lib/projects/elsewhere';
import { makePortable, portable } from '$lib/projects/portable';
import { PROJECT } from '$lib/project/model/types';
import { settings } from '$lib/state/settings.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { inbox } from './inbox.svelte';
import { topIntoPart } from './pictures';
import { collectFiles, type Sent } from './taking';

let device: Promise<string> | null = null;

/** The name of this phone, as what is collected on it says where it came from; asked once. */
function deviceName(): Promise<string> {
  device ??= notebookDevice().catch((error) => {
    console.warn('the name of the phone could not be asked', error);
    device = null;
    return '';
  });
  return device;
}

/** Puts files that are neither text nor picture in Files, and says so, with nothing to show them by. Gives how many were put. */
async function intoFiles(given: ForFiles[]): Promise<number> {
  let count = 0;
  for (const file of given) {
    try {
      await notebookToLibrary(file.hash, file.origin);
      count++;
    } catch (error) {
      notifyError(t('notebook-ways-in-not-put', { name: file.name }), error);
    }
  }
  if (count) toasts.show({ kind: 'ok', message: t('notebook-ways-in-put', { count }) });
  return count;
}

/** What was collected for a document of pictures: by its name in the phone's inbox, the document. */
const forDocument = new Map<string, string>();

/**
 * Adds what was made of a thing to the end of a document, each picture a
 * part of its own: made as a document would be, in a tree kept nowhere,
 * its files put among the library's, and its parts carried over (a thing of
 * several is a stack, whose parts are carried). Where the document's one
 * picture is its top's own, it moves into a part first. Whether the thing
 * may leave the inbox: not where a file of it could not be kept, which is
 * said where the files are put.
 */
async function addTo(document: string, item: InboxItem): Promise<boolean> {
  const tree = treeKeptNowhere();
  tree.setPrefix(settings.value.inboxPrefix);
  try {
    const others: ForFiles[] = [];
    const tops = tree.wholes(snippetsOfInbox(tree, [item], (files) => others.push(...files)));
    if (others.length && (await intoFiles(others)) < others.length) return false;
    if (!tops.length) return true;
    if (!(await filesIntoLibrary(tree, tops))) return false;
    const all = tree.project.tree();
    const parts = tops.flatMap((id) => {
      const under = all.children.get(id) ?? [];
      return under.length ? under : [id];
    });
    const carried = portable(tree.project, parts, null);
    await writeElsewhere(document, (p) => {
      topIntoPart(p);
      makePortable(p, carried, { under: PROJECT }, document);
    });
    return true;
  } finally {
    await tree.close();
  }
}

/**
 * Takes what lies in the phone's inbox, once: documents made of it, or what
 * was collected for a document added to it; what could not be added lies in
 * the inbox, and is a document of its own the next time. Gives the ids of
 * the documents made.
 */
async function takeOnce(): Promise<string[]> {
  const items = await notebookInboxTake();
  if (!items.length) return [];
  const here = await deviceName();
  const said = items.map((item) => (item.device || !here ? item : { ...item, device: here }));
  const alone = said.filter((item) => !forDocument.has(item.id));
  for (const item of said) {
    const document = forDocument.get(item.id);
    if (!document) continue;
    forDocument.delete(item.id);
    try {
      if (await addTo(document, item)) await notebookInboxMade([item.id]);
    } catch (error) {
      notifyError(t('phone-pictures-not-added'), error);
    }
  }
  const { made, failed } = await documentsOfInbox(alone, intoFiles);
  if (failed.length) notifyError(t('phone-not-made'), failed[0]);
  return made;
}

let taking: Promise<string[]> | null = null;
let again = false;

/**
 * Takes what lies in the phone's inbox and makes documents of it; asked
 * while a taking is made, it takes again right after. The list is read
 * again, and a round asked for, so that what was made is sent. Gives the
 * ids of the documents made.
 */
export function takeInbox(): Promise<string[]> {
  if (taking) {
    again = true;
    return taking;
  }
  taking = (async () => {
    const made: string[] = [];
    try {
      do {
        again = false;
        try {
          made.push(...(await takeOnce()));
        } catch (error) {
          notifyError(t('phone-not-made'), error);
        }
      } while (again);
    } finally {
      taking = null;
    }
    if (made.length) {
      await inbox.read();
      void syncNow().catch(() => {});
    }
    return made;
  })();
  return taking;
}

/**
 * Collects files, photographs of the camera or pictures and files chosen:
 * each sent to the core, all that went made one document, or put in Files;
 * with `document`, added to that document of pictures. Gives the ids of the
 * documents made, and the names of what could not be sent with why.
 */
export async function collect(
  files: File[],
  camera = false,
  document?: string,
): Promise<{ made: string[]; failed: string[] }> {
  const { id, failed } = await collectFiles(files, camera);
  if (id && document) forDocument.set(id, document);
  return { made: id ? await takeInbox() : [], failed };
}

/**
 * Collects files sent to the core before, as the camera screen sends each
 * photograph as it is taken: made one document, or added to `document`.
 * Gives the ids of the documents made.
 */
export async function collectSent(
  sent: Sent[],
  camera: boolean,
  document?: string,
): Promise<string[]> {
  if (!sent.length) return [];
  const id = await collectedTake(sent, camera);
  if (document) forDocument.set(id, document);
  return takeInbox();
}
