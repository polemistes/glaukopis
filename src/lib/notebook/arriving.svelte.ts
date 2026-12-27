/**
 * What arrives in the inbox, from the plugin for Firefox, from
 * the window in which a thing is written by itself, from a cut
 * of the screen and from a phone: the first window of the application asks
 * for what lies in the inbox when it starts, and it, or another where it has been closed, whenever the shell says
 * something has come. It makes documents of it in the folder of the Inbox that
 * receives (`of-inbox.ts`, a thing at a time), and says
 * what arrived at the foot of the window, with **Show**, which opens the
 * document. One taking at a time: what comes while one is made is taken
 * right after it. A window that closes waits for the thing it is making,
 * and leaves the rest in the inbox.
 */

import {
  notebookInboxTake,
  notebookInboxWaiting,
  onNotebookInbox,
  type InboxItem,
} from '$lib/api/notebook';
import { t } from '$lib/i18n';
import { router } from '$lib/state/router.svelte';
import { madeAfterTheFirst } from '$lib/state/window-place';
import { beforeClose } from '$lib/ui/closing';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { putInFiles } from './collecting';
import { documentsOfInbox } from './of-inbox';
import { loadWhence } from './whence.svelte';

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
  let unread: number;
  try {
    ({ items, unread } = await notebookInboxTake());
  } catch (error) {
    console.warn('what came into the inbox could not be taken', error);
    return;
  }
  // What could not be read lies aside, and the log says where and why.
  if (unread) notifyError(t('notebook-unreadable'));
  if (!items.length) return;
  const {
    made,
    items: these,
    failed,
  } = await documentsOfInbox(
    items,
    async (files) => (await putInFiles(files)).length,
    () => closing,
  );
  // Said once, however many could not be made.
  if (failed.length && !unread) notifyError(t('notebook-unreadable'), failed[0]);
  if (!made.length) return;
  // The newest of them is the one shown.
  const newest = made[made.length - 1];
  toasts.show(
    {
      kind: 'ok',
      message: arrivedWords(these, made.length),
      action: {
        label: t('common-show'),
        // As its text: as a diagram, a document of one thing is a name and nothing of what came.
        run: () => router.go({ view: 'project', project: newest, mode: 'text' }),
      },
    },
    8000,
  );
}

let taking: Promise<void> | null = null;
let again = false;
/** The window closes: nothing more is begun, and what is not made lies in the inbox. */
let closing = false;

/** Takes what lies in the inbox; asked while a taking is made, it takes again right after. */
export function takeInbox(): Promise<void> {
  if (taking) {
    again = true;
    return taking;
  }
  taking = (async () => {
    try {
      do {
        again = false;
        await takeOnce();
      } while (again && !closing);
    } finally {
      taking = null;
    }
  })();
  return taking;
}

/**
 * Watches the inbox, in every window of the application: what comes is taken where the shell says so, which
 * tells one window, the first while it is there and else one of the others. What lies there now is taken
 * by the first window alone, as the application starts. The name of the computer is asked for here, for what is
 * taken into a document that is open. Gives what ends the watching.
 */
export function watchInbox(): () => void {
  let stop: (() => void) | null = null;
  let stopped = false;
  closing = false;
  void loadWhence();
  const release = beforeClose(async () => {
    closing = true;
    await taking;
  });
  if (!madeAfterTheFirst()) void takeInbox();
  onNotebookInbox(() => void takeInbox())
    .then((unlisten) => {
      if (stopped) unlisten();
      else stop = unlisten;
    })
    .catch((error) => console.warn('what comes into the notebook is not heard', error));
  return () => {
    stopped = true;
    release();
    stop?.();
  };
}
