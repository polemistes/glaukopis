/**
 * What arrives in the inbox, from the plugin for Firefox (record 0102), from
 * the window in which a thing is written by itself (record 0109), from a cut
 * of the screen and from a phone: the first window of the application asks
 * for what lies in the inbox when it starts and whenever the shell says
 * something has come, makes documents of it in the folder of the Inbox that
 * receives (`into-documents.ts`, as `inbox.ts` reads each thing), and says
 * what arrived at the foot of the window, with **Show**, which opens the
 * document. One taking at a time: what comes while one is made is taken
 * right after it.
 */

import {
  notebookInboxTake,
  notebookInboxWaiting,
  onNotebookInbox,
  type InboxItem,
} from '$lib/api/notebook';
import { t } from '$lib/i18n';
import { router } from '$lib/state/router.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { snippetsOfInbox } from './inbox';
import { documentsOf } from './into-documents';

/** What is said of what arrived: the page's title where one thing came and has one, else how many. */
export function arrivedWords(items: InboxItem[], count: number): string {
  if (count !== 1) return t('notebook-arrived-many', { count });
  const title = items.find((i) => i.kind !== 'image' || i.image)?.title.trim() ?? '';
  return title ? t('notebook-arrived-from', { title }) : t('notebook-arrived');
}

/** Takes what lies in the inbox, once: documents made of it, and said. */
async function takeOnce() {
  // Nothing there: nothing is read.
  try {
    if (!(await notebookInboxWaiting())) return;
  } catch (error) {
    console.warn('the inbox could not be looked at', error);
    return;
  }
  let items: InboxItem[];
  try {
    items = await notebookInboxTake();
  } catch (error) {
    console.warn('what came into the inbox could not be taken', error);
    return;
  }
  if (!items.length) return;
  let made: string[];
  try {
    made = await documentsOf((tree) => snippetsOfInbox(tree, items));
  } catch (error) {
    notifyError(t('notebook-unreadable'), error);
    return;
  }
  if (!made.length) return;
  // The newest of them is the one shown.
  const newest = made[made.length - 1];
  toasts.show(
    {
      kind: 'ok',
      message: arrivedWords(items, made.length),
      action: {
        label: t('common-show'),
        // As its text: as a diagram, a document of one thing is a name and nothing of what came.
        run: () => router.go({ view: 'project', project: newest, mode: 'text' }),
      },
    },
    8000,
  );
}

let taking = false;
let again = false;

/** Takes what lies in the inbox; asked while a taking is made, it takes again right after. */
export async function takeInbox(): Promise<void> {
  if (taking) {
    again = true;
    return;
  }
  taking = true;
  try {
    do {
      again = false;
      await takeOnce();
    } while (again);
  } finally {
    taking = false;
  }
}

/**
 * Watches the inbox, for the first window: what lies there now is taken,
 * and what comes while the window is open. Gives what ends the watching.
 */
export function watchInbox(): () => void {
  let stop: (() => void) | null = null;
  let stopped = false;
  void takeInbox();
  onNotebookInbox(() => void takeInbox())
    .then((unlisten) => {
      if (stopped) unlisten();
      else stop = unlisten;
    })
    .catch((error) => console.warn('what comes into the notebook is not heard', error));
  return () => {
    stopped = true;
    stop?.();
  };
}
