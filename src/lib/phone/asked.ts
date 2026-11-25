/**
 * What the Android part of the app asked of the page (stage 3 of
 * `docs/plans/an-app-for-android.md`): that what another app shared while
 * the page ran is taken in from the inbox, with the app it came from, and
 * that a new snippet is made, as the icon's *New snippet* asks for. What is
 * shared is kept silently (stage 5 of `docs/plans/snippets-and-stacks.md`):
 * nothing of it is shown, and the writer stays in the app they were in. The Android part keeps what it was started or brought to the
 * front for until the page asks (`window.glaukopisAndroid.asked()`), and
 * sends the event `glaukopis-asked` to the window where the page runs while
 * it is asked. On a phone nothing but the Android part writes into the
 * inbox, so this is also how the page is told that something came into it:
 * no thread looks at the inbox, and nothing is asked at regular times.
 */

import type { Notebook } from '$lib/notebook/model/notebook.svelte';
import { theNotebook } from '$lib/notebook/open.svelte';
import { aboutOf } from '$lib/notebook/whence.svelte';
import { knownApp, snippetOfThing, takeInbox } from './inbox';
import { places } from './places.svelte';

/** What was asked: the things another app shared into the inbox, and whether a new snippet is asked for. */
export interface Asked {
  /** The things put into the inbox, by their names there, each with the app it was shared from, empty where Android said none. */
  kept: Record<string, string>;
  /** Whether a new snippet is asked for: the Android part says so in its JSON as `note`, which stays. */
  note: boolean;
}

/**
 * What the Android part said, read with care: a string of JSON, or the
 * thing itself. Anything else is nothing asked.
 */
export function readAsked(said: unknown): Asked {
  let thing = said;
  if (typeof said === 'string') {
    try {
      thing = JSON.parse(said);
    } catch {
      return { kept: {}, note: false };
    }
  }
  if (!thing || typeof thing !== 'object' || Array.isArray(thing)) return { kept: {}, note: false };
  const { kept, note } = thing as { kept?: unknown; note?: unknown };
  const things: Record<string, string> = {};
  if (kept && typeof kept === 'object' && !Array.isArray(kept))
    for (const [name, app] of Object.entries(kept)) if (typeof app === 'string') things[name] = app;
  return { kept: things, note: note === true };
}

/**
 * A new text snippet, named as names are (what names begin with and the
 * time), in the box that receives and with no tag, and the place for it: the
 * writer came from outside, by the icon held down, so Done or Back from it
 * leaves the app (*Catching on the phone*), and the arrow shows the snippets.
 */
async function makeSnippet() {
  let notebook: Notebook;
  try {
    notebook = await theNotebook.open();
  } catch (error) {
    console.warn('A new snippet was asked for, and the notebook could not be read', error);
    return;
  }
  notebook.checkpoint();
  const snippet = notebook.addTextSnippet({
    box: notebook.receiving,
    about: aboutOf('written'),
  });
  notebook.checkpoint();
  places.arrive({ at: 'note', snippet, fresh: true });
  // The editor takes the cursor once the snippet is drawn; Android shows the
  // keyboard by itself only after a touch, and the icon was the last one.
  setTimeout(() => window.glaukopisAndroid?.keyboard?.(), KEYBOARD_AFTER);
}

/** How long after a new snippet is shown the keyboard is asked for: the editor has the cursor by then. */
const KEYBOARD_AFTER = 300;

/**
 * Says of what was made of each thing shared the app it came from, where the
 * Android part said one: the inbox holds none. Nothing is shown.
 */
function sayApps(kept: Record<string, string>) {
  const notebook = theNotebook.current;
  if (!notebook) return;
  for (const [thing, app] of Object.entries(kept)) {
    const unit = snippetOfThing(thing);
    if (unit !== undefined && app) knownApp(notebook, unit, app);
  }
}

async function answerNow(asked: Asked) {
  try {
    // Whatever was asked, what lies in the inbox is taken in first.
    await takeInbox();
    if (asked.note) await makeSnippet();
    sayApps(asked.kept);
  } catch (error) {
    console.warn('What the app was asked for could not be done', error);
  }
}

let answering: Promise<void> = Promise.resolve();

/** Answers what was asked, one at a time: what is asked while another is answered is answered after it. */
export function answer(asked: Asked): Promise<void> {
  const done = answering.then(() => answerNow(asked));
  answering = done;
  return done;
}

/**
 * Asks the Android part what the app was started or brought to the front
 * for, and answers it. Where there is no Android part, as on a computer,
 * nothing was asked, and the inbox is taken in all the same.
 */
export function takeAsked(): Promise<void> {
  let said: unknown;
  try {
    said = window.glaukopisAndroid?.asked?.();
  } catch (error) {
    console.warn('The Android part was not asked what the app was started for', error);
  }
  return answer(readAsked(said));
}

/** Listens to what the Android part says is asked while the page runs; gives what ends the listening. */
export function followAsked(): () => void {
  const asked = () => void takeAsked();
  window.addEventListener('glaukopis-asked', asked);
  return () => window.removeEventListener('glaukopis-asked', asked);
}
