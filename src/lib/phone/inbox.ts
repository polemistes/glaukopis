/**
 * What waits in the notebook's inbox, taken in on the phone: when the page
 * starts and when the app comes back to the front (stage 2 of
 * `docs/plans/an-app-for-android.md`). What the page of a snippet sent in the
 * trial and in stage 1 lies there and becomes snippets. Nothing is said: the
 * snippets stand at the top of the list, not looked at. One taking at a time,
 * as on a computer (`notebook/arriving.svelte.ts`): what is asked while one
 * is made is taken right after it. Where nothing waits, the notebook is not
 * even opened.
 *
 * Which snippet was made of which thing is kept for the run (`snippetOfThing`), so
 * that the page can go to the snippet of what another app shared (stage 3, `asked.ts`).
 */

import { notebookInboxTake, notebookInboxWaiting, type InboxItem } from '$lib/api/notebook';
import { madeOfInbox } from '$lib/notebook/inbox';
import type { Notebook } from '$lib/notebook/model/notebook.svelte';
import { theNotebook } from '$lib/notebook/open.svelte';

/** The snippet made of each thing taken from the inbox in this run, by the name of the thing there. */
const snippetsOfThings = new Map<string, string>();

/** The snippet made in this run of a thing that lay in the inbox, by its name there; none where it made none, or was not taken in this run. */
export function snippetOfThing(thing: string): string | undefined {
  return snippetsOfThings.get(thing);
}

/** Takes what lies in the inbox, once; gives the snippets made. */
async function takeOnce(): Promise<string[]> {
  try {
    if (!(await notebookInboxWaiting())) return [];
  } catch (error) {
    console.warn('the inbox of the notebook could not be looked at', error);
    return [];
  }
  // The notebook first: what lies in the inbox stays there until the
  // notebook is there to receive it. Where it cannot be read, its place says so.
  let notebook: Notebook;
  try {
    notebook = await theNotebook.open();
  } catch (error) {
    console.warn('the inbox waits: the notebook could not be read', error);
    return [];
  }
  let items: InboxItem[];
  try {
    items = await notebookInboxTake();
  } catch (error) {
    console.warn('what came into the notebook could not be taken', error);
    return [];
  }
  if (!items.length) return [];
  try {
    // A phone has no Files: a file shared that is neither words nor a
    // picture is held by nothing, and leaves the store at the next start
    // (stage 5 of the plan for Snippets refuses it in words before it
    // comes so far).
    const made = madeOfInbox(notebook, items, (files) => {
      if (files.length)
        console.warn(`${files.length} shared files that are no pictures were not kept`);
    });
    for (const { thing, snippet } of made) if (thing) snippetsOfThings.set(thing, snippet);
    await notebook.flush().catch(() => {});
    return made.map((m) => m.snippet);
  } catch (error) {
    console.error('what came into the notebook could not be made snippets', error);
    return [];
  }
}

let taking: Promise<void> | null = null;
let again = false;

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
      } while (again);
    } finally {
      taking = null;
    }
  })();
  return taking;
}

/**
 * Says of what was made of a thing shared the app it was shared from, which
 * the Android part knows and the inbox does not hold: of the snippet, or of
 * each snippet in the stack of several. Nothing where no app is said.
 */
export function knownApp(notebook: Notebook, unit: string, app: string): void {
  const said = app.trim();
  if (!said) return;
  const stack = notebook.stacks.get(unit);
  const ids = stack ? stack.snippets : [unit];
  notebook.addKnown(ids, { app: said });
}
