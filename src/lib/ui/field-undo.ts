/**
 * Undo in a plain field: the title of a reference, a field of a window, a search. Ctrl+Z takes back what was written
 * there last, and Ctrl+Shift+Z or Ctrl+Y writes it again. The web view on Linux has no such keys: it leaves them to the
 * program it stands in. Where a web view has them, one history is kept for all that is written in the window, so that
 * they would go on into the text behind; so they are taken here on every system, for the field that has the cursor and
 * for no other.
 *
 * Each field remembers what it held for as long as it is there. What is written without a pause is one step, as in a
 * text; what is pasted or cut is one of its own. Where a field was given other words by the program, as where it shows
 * another reference, what it held before is forgotten.
 */

import { keyOf } from '$lib/shell/keys.svelte';

type Field = HTMLInputElement | HTMLTextAreaElement;

/** What a field held, and where the cursor was in it. */
interface Held {
  value: string;
  from: number | null;
  to: number | null;
}

interface History {
  past: Held[];
  /** What was taken back, the last first. */
  taken: Held[];
  now: Held;
  /** When it was written in last, and how: what goes on from that is the same step. */
  at: number;
  how: string;
  /** Whoever hears of what was written may set it right at once, as a line break made a space. */
  settling: boolean;
}

/** As long a pause as begins another step in a text. */
const PAUSE = 500;
const MOST = 100;
/** The ways of writing that go on, a letter at a time. */
const LETTERS = new Set([
  'insertText',
  'insertCompositionText',
  'deleteContentBackward',
  'deleteContentForward',
]);
/** The inputs that nothing is written in. */
const UNWRITTEN = 'checkbox radio range color file button submit reset image hidden'.split(' ');

/**
 * What undoes by itself (`data-undoes`): a field that only hears the first letter of a text; and a panel that undoes
 * what is said in its fields, as that of the pages does, where nothing is being written in the field that is not said.
 */
const ITSELF = '[data-undoes], [data-undoes] :not([data-being-written], [data-find])';

const histories = new WeakMap<Field, History>();
/** What is written now is written by the history itself. */
let replaying = false;

function fieldOf(target: EventTarget | null): Field | null {
  if (target instanceof HTMLTextAreaElement) return target;
  return target instanceof HTMLInputElement && !UNWRITTEN.includes(target.type) ? target : null;
}

/** A field of numbers says nothing of where its cursor is. */
const heldBy = (field: Field): Held => ({
  value: field.value,
  from: field.selectionStart,
  to: field.selectionEnd,
});

/** The history of a field, begun where it has none, or where it was given other words since. */
function historyOf(field: Field): History {
  const kept = histories.get(field);
  if (kept?.settling) kept.now = heldBy(field);
  if (kept?.now.value === field.value) return kept;
  const begun = { past: [], taken: [], now: heldBy(field), at: 0, how: '', settling: false };
  histories.set(field, begun);
  return begun;
}

/** What a change comes to once whoever heard of it has done with it. */
function settle(field: Field, history: History) {
  history.settling = true;
  setTimeout(() => {
    if (!history.settling || histories.get(field) !== history) return;
    history.settling = false;
    history.now = { ...history.now, value: field.value };
  });
}

function onfocus(event: Event) {
  const field = fieldOf(event.target);
  if (field) historyOf(field);
}

function onbefore(event: Event) {
  const field = fieldOf(event.target);
  if (!field || replaying) return;
  const history = historyOf(field);
  history.now = heldBy(field);
}

function oninput(event: Event) {
  const field = fieldOf(event.target);
  const history = field && histories.get(field);
  if (!field || !history || replaying || field.value === history.now.value) return;
  const how = (event as InputEvent).inputType ?? '';
  const now = performance.now();
  if (!(how === history.how && LETTERS.has(how) && now - history.at < PAUSE)) {
    history.past.push(history.now);
    if (history.past.length > MOST) history.past.shift();
  }
  Object.assign(history, { taken: [], now: heldBy(field), at: now, how });
  settle(field, history);
}

/** Writes in a field as one does by hand, so that whoever keeps what is written there hears of it, also as it is left. */
function write(field: Field, value: string) {
  field.focus();
  field.select();
  if (value) document.execCommand?.('insertText', false, value);
  else document.execCommand?.('delete');
  if (field.value === value) return;
  field.value = value;
  field.dispatchEvent(
    new InputEvent('input', { bubbles: true, inputType: 'insertReplacementText' }),
  );
}

function replay(field: Field, again: boolean) {
  if (field.readOnly) return;
  const history = historyOf(field);
  const to = (again ? history.taken : history.past).pop();
  if (!to) return;
  (again ? history.past : history.taken).push(history.now);
  replaying = true;
  try {
    write(field, to.value);
  } finally {
    replaying = false;
  }
  if (to.from !== null) field.setSelectionRange(to.from, to.to);
  Object.assign(history, { now: to, at: 0 });
  settle(field, history);
}

function onkeydown(event: KeyboardEvent) {
  const field = fieldOf(event.target);
  if (!field || !(event.ctrlKey || event.metaKey) || event.altKey) return;
  const key = keyOf(event);
  if (key !== 'z' && !(key === 'y' && !event.shiftKey)) return;
  if (field.matches(ITSELF)) return;
  // Also where there is nothing left to take back: it is not taken back in the text behind instead.
  event.preventDefault();
  event.stopPropagation();
  replay(field, key === 'y' || event.shiftKey);
}

/** Writes other words in a field for the writer, who asked for it by a button: one step, taken back by Ctrl+Z there. */
export function writeAnew(field: Field, value: string) {
  const history = historyOf(field);
  const was = heldBy(field);
  history.how = '';
  write(field, value);
  // What it is taken back to has the cursor where it was, and not all of the words selected to be written over.
  if (history.past.length) history.past[history.past.length - 1] = was;
  history.how = '';
}

/** Follows what is written in the fields of this window, until what it gives is called. */
export function followFields(): () => void {
  const heard = [
    ['focusin', onfocus],
    ['beforeinput', onbefore],
    ['input', oninput],
    ['keydown', onkeydown],
  ] as const;
  for (const [name, does] of heard) window.addEventListener(name, does as EventListener, true);
  return () => {
    for (const [name, does] of heard) window.removeEventListener(name, does as EventListener, true);
  };
}
