/**
 * What the Android part of the app asked of the page (stage 3 of
 * `docs/plans/an-app-for-android.md`): that a new snippet is begun, as the
 * icon's *New snippet* asks for, and, of what another app shared while the
 * page ran, that the Inbox shows it. What is shared is kept silently (stage
 * 5 of `docs/plans/snippets-and-stacks.md`): the Android part hands it to the
 * core, which makes it a document in the folder that receives
 * (`docs/plans/the-inbox-on-the-phone.md`), and the writer stays in the app
 * they were in. The page reads the list again, and makes documents of what
 * may lie in the phone's inbox. The Android part keeps what it was started or brought to
 * the front for until the page asks (`window.glaukopisAndroid.asked()`),
 * and sends the event `glaukopis-asked` to the window where the page runs
 * while it is asked.
 */

import { inbox } from './inbox.svelte';
import { takeInbox } from './making';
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
 * A new snippet asked for from the icon: the place where a text is written,
 * arrived at from outside, and the keyboard asked for once it is drawn.
 */
function newSnippet() {
  places.arrive({ at: 'write' });
  // Android shows the keyboard by itself only after a touch, and the icon was the last one.
  setTimeout(() => window.glaukopisAndroid?.keyboard?.(), KEYBOARD_AFTER);
}

/** How long after the place is shown the keyboard is asked for: the editor has the cursor by then. */
const KEYBOARD_AFTER = 300;

async function answerNow(asked: Asked) {
  try {
    if (asked.note) newSnippet();
    if (Object.keys(asked.kept).length) {
      await takeInbox();
      await inbox.read();
    }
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
 * nothing was asked.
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
