/**
 * The keys of the application, in one table: what each does, and where it
 * holds. The table is what the sheet of keys (Ctrl+/) and the palette of
 * commands (Ctrl+K) show, and what a test looks through for two that clash.
 *
 * The keys that hold everywhere and in a project are also done from here:
 * a view binds what a key does while it is there (`bind`), and the window
 * hands every key to `handle`. The keys of the diagram, of the text and of
 * the editors are done where they are, by those who know the element or the
 * cursor; they are in the table so that they are shown, and seen to clash.
 *
 * The table writes the keys as they are on a PC: `Ctrl` is the key commands
 * are given with, which is Cmd on a Mac. What is shown of them, in a menu,
 * a tooltip or the sheet, is written by `keyLabel`, as the computer names
 * them; a menu takes the keys of an entry from here by `keysFor`, so that
 * the table is the one place a key is written.
 */

import { HELP_OFFERED, helpUi } from './help-ui.svelte';
import { onMac } from './platform.svelte';

/** Where a key holds. */
export type Place =
  | 'everywhere'
  | 'project'
  | 'review'
  | 'tree'
  | 'diagram'
  | 'list'
  | 'text'
  | 'writing'
  | 'library'
  | 'files'
  | 'pages'
  | 'viewer'
  | 'surface';

export interface KeyEntry {
  /** What it is called, and the words for it: `keys-<id>` in keys.ftl. */
  id: string;
  /** As they are pressed and shown: `Ctrl+Shift+R`, `F8`, `Alt+Shift+↑↓←→`. Empty for what has no key, and is done from the palette. */
  keys: string;
  place: Place;
  /** Done here, where the view binds it; otherwise by the view itself, and only shown here. */
  bound?: boolean;
  /** Not taken while one writes in a field or a text, which has a key of its own for it. */
  notInFields?: boolean;
  /** Keys of other entries that hold where this one does, and that this one takes precedence over. */
  over?: readonly string[];
}

/**
 * Places whose keys are in force together: a key must mean one thing in
 * each. Each pair is named on both sides, which a test holds to.
 */
export const TOGETHER: Readonly<Record<Place, readonly Place[]>> = {
  everywhere: [
    'everywhere',
    'project',
    'review',
    'tree',
    'diagram',
    'list',
    'text',
    'writing',
    'library',
    'files',
    'pages',
    'viewer',
    'surface',
  ],
  project: [
    'everywhere',
    'project',
    'review',
    'tree',
    'diagram',
    'list',
    'text',
    'writing',
    'library',
    'files',
    'pages',
    'viewer',
    'surface',
  ],
  review: ['everywhere', 'project', 'review', 'tree', 'text', 'writing'],
  tree: ['everywhere', 'project', 'review', 'tree', 'diagram', 'list', 'text', 'writing'],
  diagram: ['everywhere', 'project', 'tree', 'diagram'],
  list: ['everywhere', 'project', 'tree', 'list'],
  text: ['everywhere', 'project', 'review', 'tree', 'text', 'writing'],
  writing: ['everywhere', 'project', 'review', 'tree', 'text', 'writing'],
  // The references and the files, while the side that shows them has the focus.
  library: ['everywhere', 'project', 'library'],
  files: ['everywhere', 'project', 'files'],
  // The pages of a document, while the side that shows them has the focus.
  pages: ['everywhere', 'project', 'pages'],
  // A file in a side: its pages, and how large they are, while it has the focus or the pointer.
  viewer: ['everywhere', 'project', 'viewer'],
  // A surface, while the side that shows it has the focus.
  surface: ['everywhere', 'project', 'surface'],
};

const ENTRIES = [
  // Everywhere.
  { id: 'projects', keys: 'Ctrl+1', place: 'everywhere', bound: true },
  { id: 'library', keys: 'Ctrl+2', place: 'everywhere', bound: true },
  { id: 'files', keys: 'Ctrl+4', place: 'everywhere', bound: true },
  { id: 'settings', keys: 'Ctrl+,', place: 'everywhere', bound: true },
  // The user's guide, as in every program; also while a text has the cursor.
  { id: 'help', keys: 'F1', place: 'everywhere', bound: true },
  { id: 'search-everything', keys: 'Ctrl+Shift+F', place: 'everywhere', bound: true },
  { id: 'new-window', keys: 'Ctrl+Shift+N', place: 'everywhere', bound: true },
  { id: 'palette', keys: 'Ctrl+K', place: 'everywhere', bound: true },
  // Out of a text, the diagram and the list, where Tab folds or sets in: as in every program with panes.
  { id: 'next-part', keys: 'F6', place: 'everywhere', bound: true },
  { id: 'previous-part', keys: 'Shift+F6', place: 'everywhere', bound: true },
  { id: 'sheet', keys: 'Ctrl+/', place: 'everywhere', bound: true },

  // In a project.
  { id: 'diagram-or-text', keys: 'Ctrl+D', place: 'project', bound: true },
  // T for the typeset pages, as the key had it before they were a view of a side.
  { id: 'pages-or-text', keys: 'Ctrl+T', place: 'project', bound: true },
  // L for the list of projects.
  { id: 'projects-pane', keys: 'Ctrl+Shift+L', place: 'project', bound: true },
  // P prints, as in every program.
  { id: 'print', keys: 'Ctrl+P', place: 'project', bound: true },
  // No key of its own: the palette finds it, beside Print.
  { id: 'print-booklet', keys: '', place: 'project', bound: true },
  // E exports, beside P printing: both act on the document of the side.
  { id: 'export', keys: 'Ctrl+E', place: 'project', bound: true },
  { id: 'document-settings', keys: 'Ctrl+Shift+D', place: 'project', bound: true },
  { id: 'what-document', keys: '', place: 'project', bound: true },
  { id: 'mark-document', keys: '', place: 'project', bound: true },
  { id: 'side-references', keys: 'Ctrl+Shift+R', place: 'project', bound: true },
  { id: 'side-pictures', keys: 'Ctrl+Shift+P', place: 'project', bound: true },
  // No key of its own: the palette finds it.
  { id: 'side-comments', keys: 'Ctrl+Shift+M', place: 'project', bound: true },
  // No key of its own: the palette finds it, while the project has a chat.
  { id: 'side-chat', keys: '', place: 'project', bound: true },
  { id: 'comment', keys: 'Ctrl+Alt+C', place: 'project', bound: true },
  { id: 'side-history', keys: 'Ctrl+Shift+H', place: 'project', bound: true },
  { id: 'side-changes', keys: 'Ctrl+Shift+E', place: 'project', bound: true },
  // Not Ctrl+Shift+U, which the input methods of Linux keep for writing a sign by its number.
  { id: 'side-found', keys: 'Ctrl+Shift+T', place: 'project', bound: true },
  { id: 'find', keys: 'Ctrl+F', place: 'project', bound: true },
  { id: 'replace', keys: 'Ctrl+H', place: 'project', bound: true },
  { id: 'undo', keys: 'Ctrl+Z', place: 'project', bound: true, notInFields: true },
  { id: 'redo', keys: 'Ctrl+Shift+Z', place: 'project', bound: true, notInFields: true },
  { id: 'redo-y', keys: 'Ctrl+Y', place: 'project', bound: true, notInFields: true },
  { id: 'side-by-side', keys: 'Ctrl+Shift+S', place: 'project', bound: true },
  // The side that has the focus closes, as a document closes in every program; with one, the project.
  { id: 'close-side', keys: 'Ctrl+W', place: 'project', bound: true },
  { id: 'switch-sides', keys: '', place: 'project', bound: true },
  { id: 'side-panel', keys: '', place: 'project', bound: true },
  // The marks of whitespace, shown or not in every text of the window: from the palette, and the button of the bar.
  { id: 'writing-marks', keys: '', place: 'project', bound: true },

  // While changes are reviewed.
  { id: 'review-next', keys: 'F8', place: 'review', bound: true },
  { id: 'review-previous', keys: 'Shift+F8', place: 'review', bound: true },
  { id: 'review-accept', keys: 'Ctrl+Alt+Y', place: 'review', bound: true },
  { id: 'review-reject', keys: 'Ctrl+Alt+N', place: 'review', bound: true },

  // In the tree, wherever it is shown: the diagram, the text, the list at
  // the left. One key for each act; Alt+Shift+Up
  // is bound by the project view itself, since the table cannot match an arrow.
  { id: 'tree-new', keys: 'Alt+Enter', place: 'tree' },
  { id: 'tree-new-under', keys: 'Alt+Shift+Enter', place: 'tree' },
  { id: 'tree-fold', keys: 'Tab', place: 'tree', over: ['writing-list-in'] },
  { id: 'tree-fold-all', keys: 'Shift+Tab', place: 'tree', over: ['writing-list-out'] },
  { id: 'tree-shift', keys: 'Alt+↑↓', place: 'tree' },
  { id: 'tree-depth', keys: 'Alt+←→', place: 'tree' },
  { id: 'tree-enter', keys: 'Alt+Shift+↓', place: 'tree' },
  { id: 'tree-up', keys: 'Alt+Shift+↑', place: 'tree' },
  { id: 'tree-open', keys: 'Enter', place: 'tree' },
  { id: 'tree-rename', keys: 'F2', place: 'tree' },
  { id: 'tree-delete', keys: 'Delete', place: 'tree' },
  { id: 'tree-go', keys: '↑↓←→', place: 'tree' },
  { id: 'tree-more', keys: 'Shift+↑↓←→', place: 'tree' },
  { id: 'tree-menu', keys: 'Shift+F10', place: 'tree' },
  { id: 'tree-all', keys: 'Ctrl+A', place: 'tree' },
  { id: 'tree-join', keys: 'Ctrl+J', place: 'tree' },

  // In the diagram, besides the keys of the tree.
  { id: 'diagram-copy', keys: 'Ctrl+C', place: 'diagram' },
  { id: 'diagram-cut', keys: 'Ctrl+X', place: 'diagram' },
  { id: 'diagram-paste', keys: 'Ctrl+V', place: 'diagram' },
  { id: 'diagram-whole', keys: 'Ctrl+0', place: 'diagram' },
  { id: 'diagram-closer', keys: 'Ctrl+=', place: 'diagram' },
  { id: 'diagram-farther', keys: 'Ctrl+-', place: 'diagram' },

  // In the list of projects at the left: the changes of folders and
  // projects are undone there, not those of the project open beside it.
  { id: 'list-undo', keys: 'Ctrl+Z', place: 'list', over: ['undo'] },
  { id: 'list-redo', keys: 'Ctrl+Shift+Z', place: 'list', over: ['redo'] },
  { id: 'list-redo-y', keys: 'Ctrl+Y', place: 'list', over: ['redo-y'] },

  // In the text of a map, besides the keys of the tree.
  { id: 'text-outline', keys: 'Ctrl+Shift+O', place: 'project', bound: true },
  { id: 'text-found-next', keys: 'F3', place: 'text' },
  { id: 'text-found-previous', keys: 'Shift+F3', place: 'text' },

  // Writing, in the text and in the box of an element.
  { id: 'writing-cite', keys: '@', place: 'writing' },
  { id: 'writing-cite-keys', keys: 'Ctrl+Shift+C', place: 'writing' },
  { id: 'writing-italic', keys: 'Ctrl+I', place: 'writing' },
  { id: 'writing-bold', keys: 'Ctrl+B', place: 'writing' },
  { id: 'writing-underline', keys: 'Ctrl+U', place: 'writing' },
  { id: 'writing-smallcaps', keys: 'Ctrl+Shift+K', place: 'writing' },
  { id: 'writing-strike', keys: 'Ctrl+Shift+X', place: 'writing' },
  { id: 'writing-highlight', keys: 'Ctrl+Alt+H', place: 'writing' },
  { id: 'writing-raised', keys: 'Ctrl+.', place: 'writing' },
  { id: 'writing-lowered', keys: 'Ctrl+,', place: 'writing', over: ['settings'] },
  { id: 'writing-quotation', keys: "Ctrl+'", place: 'writing' },
  { id: 'writing-list', keys: 'Ctrl+Shift+8', place: 'writing' },
  { id: 'writing-numbered', keys: 'Ctrl+Shift+7', place: 'writing' },
  { id: 'writing-todo', keys: 'Ctrl+Shift+9', place: 'writing' },
  { id: 'writing-tick', keys: 'Ctrl+Enter', place: 'writing' },
  { id: 'writing-list-in', keys: 'Tab', place: 'writing' },
  { id: 'writing-list-out', keys: 'Shift+Tab', place: 'writing' },
  { id: 'writing-line', keys: 'Shift+Enter', place: 'writing' },
  // A space at which a line does not break, as every word processor has it.
  { id: 'writing-hard-space', keys: 'Ctrl+Shift+Space', place: 'writing' },
  // Tab alone sets a paragraph in. With Control on a Mac too (`formatKeys`).
  { id: 'writing-tab', keys: 'Ctrl+Tab', place: 'writing' },
  { id: 'writing-note', keys: 'Ctrl+Alt+F', place: 'writing' },
  { id: 'writing-picture', keys: 'Ctrl+Alt+P', place: 'writing' },
  { id: 'writing-table', keys: 'Ctrl+Alt+T', place: 'writing' },
  { id: 'writing-formula', keys: 'Ctrl+Alt+M', place: 'writing' },
  { id: 'writing-equation', keys: 'Ctrl+Alt+E', place: 'writing' },
  { id: 'writing-crossref', keys: 'Ctrl+Alt+R', place: 'writing' },
  { id: 'writing-refmark', keys: 'Ctrl+Alt+K', place: 'writing' },
  { id: 'writing-spelling', keys: 'F7', place: 'writing' },
  { id: 'writing-spelling-back', keys: 'Shift+F7', place: 'writing' },
  // The editor's own; the project's undo is the same undo.
  { id: 'writing-undo', keys: 'Ctrl+Z', place: 'writing', over: ['undo'] },
  { id: 'writing-redo', keys: 'Ctrl+Shift+Z', place: 'writing', over: ['redo'] },
  { id: 'writing-redo-y', keys: 'Ctrl+Y', place: 'writing', over: ['redo-y'] },

  // Stage 4 of the settings, the zoom and the keys of the kinds: the kinds
  // of paragraph the document type gives the digits, 0 being text.
  // Done by the editor (`kindKeyOf`), as Word and Google Docs have them.
  { id: 'writing-kind-0', keys: 'Ctrl+Alt+0', place: 'writing' },
  { id: 'writing-kind-1', keys: 'Ctrl+Alt+1', place: 'writing' },
  { id: 'writing-kind-2', keys: 'Ctrl+Alt+2', place: 'writing' },
  { id: 'writing-kind-3', keys: 'Ctrl+Alt+3', place: 'writing' },
  { id: 'writing-kind-4', keys: 'Ctrl+Alt+4', place: 'writing' },
  { id: 'writing-kind-5', keys: 'Ctrl+Alt+5', place: 'writing' },
  { id: 'writing-kind-6', keys: 'Ctrl+Alt+6', place: 'writing' },
  { id: 'writing-kind-7', keys: 'Ctrl+Alt+7', place: 'writing' },
  { id: 'writing-kind-8', keys: 'Ctrl+Alt+8', place: 'writing' },
  { id: 'writing-kind-9', keys: 'Ctrl+Alt+9', place: 'writing' },

  // Among the references.
  { id: 'library-find', keys: 'Ctrl+F', place: 'library', bound: true, over: ['find'] },
  { id: 'library-new', keys: 'Ctrl+N', place: 'library', bound: true },
  { id: 'library-copy', keys: 'Ctrl+C', place: 'library' },

  // Among the files.
  { id: 'files-find', keys: 'Ctrl+F', place: 'files', bound: true, over: ['find'] },
  { id: 'files-copy', keys: 'Ctrl+C', place: 'files' },

  // In the window Quick document, a window of its own, done by the window: S sends, as it saves elsewhere.
  { id: 'notebook-note-window-send', keys: 'Ctrl+S', place: 'everywhere' },

  // On a surface, a thing of its own (the plan of the Inbox and surfaces, stage 2): done by its page (`surfaces/keys.ts`), and shown here.
  { id: 'surface-expand', keys: 'Enter', place: 'surface' },
  { id: 'surface-copy', keys: 'Ctrl+C', place: 'surface' },
  { id: 'surface-gather', keys: 'Ctrl+G', place: 'surface' },
  { id: 'surface-rename', keys: 'F2', place: 'surface' },
  { id: 'surface-shift', keys: 'Alt+↑↓←→', place: 'surface' },
  { id: 'surface-menu', keys: 'Shift+F10', place: 'surface' },
  { id: 'surface-go', keys: '↑↓←→', place: 'surface' },
  { id: 'surface-all', keys: 'Ctrl+A', place: 'surface' },
  { id: 'surface-whole', keys: 'Ctrl+0', place: 'surface' },
  { id: 'surface-closer', keys: 'Ctrl+=', place: 'surface' },
  { id: 'surface-farther', keys: 'Ctrl+-', place: 'surface' },
  { id: 'surface-undo', keys: 'Ctrl+Z', place: 'surface', over: ['undo'] },
  { id: 'surface-redo', keys: 'Ctrl+Shift+Z', place: 'surface', over: ['redo'] },

  // The pages of a document in a side: how large they are, and the first and the last; the arrows and the rest scroll them.
  // Before those of a file, whose keys are also its own where only the pointer is over it.
  { id: 'pages-zoom-in', keys: 'Ctrl++', place: 'pages', bound: true },
  { id: 'pages-zoom-in-equal', keys: 'Ctrl+=', place: 'pages', bound: true },
  { id: 'pages-zoom-out', keys: 'Ctrl+-', place: 'pages', bound: true },
  { id: 'pages-zoom-fit', keys: 'Ctrl+0', place: 'pages', bound: true },
  { id: 'pages-first', keys: 'Home', place: 'pages', bound: true, notInFields: true },
  { id: 'pages-last', keys: 'End', place: 'pages', bound: true, notInFields: true },
  { id: 'pages-all', keys: 'Ctrl+Shift+A', place: 'pages', bound: true },
  // What is done with what is taken of the pages (`pages/doing/actions.ts`).
  { id: 'pages-cut', keys: 'Ctrl+X', place: 'pages', bound: true, notInFields: true },
  { id: 'pages-copy', keys: 'Ctrl+C', place: 'pages', bound: true, notInFields: true },
  { id: 'pages-paste', keys: 'Ctrl+V', place: 'pages', bound: true, notInFields: true },
  { id: 'pages-delete', keys: 'Delete', place: 'pages', bound: true, notInFields: true },
  { id: 'pages-delete-back', keys: 'Backspace', place: 'pages', bound: true, notInFields: true },
  { id: 'pages-take-all', keys: 'Ctrl+A', place: 'pages', bound: true, notInFields: true },
  // They move what is taken; to the left and the right they turn the pages where nothing is.
  { id: 'pages-move', keys: '↑↓←→', place: 'pages', bound: true, notInFields: true },
  { id: 'pages-move-far', keys: 'Shift+↑↓←→', place: 'pages', bound: true, notInFields: true },
  // Where all pages are shown, small: done there (`pages/all/AllPages.svelte`).
  { id: 'pages-shift', keys: 'Alt+↑↓←→', place: 'pages' },

  // A file shown in a side: how large it is, and its pages.
  { id: 'viewer-zoom-in', keys: 'Ctrl++', place: 'viewer', bound: true },
  // Where + is over the =, as on an English keyboard, as the browsers have it.
  { id: 'viewer-zoom-in-equal', keys: 'Ctrl+=', place: 'viewer', bound: true },
  { id: 'viewer-zoom-out', keys: 'Ctrl+-', place: 'viewer', bound: true },
  { id: 'viewer-zoom-fit', keys: 'Ctrl+0', place: 'viewer', bound: true },
  { id: 'viewer-next', keys: 'PageDown', place: 'viewer', bound: true, notInFields: true },
  { id: 'viewer-previous', keys: 'PageUp', place: 'viewer', bound: true, notInFields: true },
  { id: 'viewer-first', keys: 'Home', place: 'viewer', bound: true, notInFields: true },
  { id: 'viewer-last', keys: 'End', place: 'viewer', bound: true, notInFields: true },
  // The tabs of a side with tabs, and a bookmark at the place in view.
  { id: 'viewer-tab-next', keys: 'Ctrl+PageDown', place: 'viewer', bound: true },
  { id: 'viewer-tab-previous', keys: 'Ctrl+PageUp', place: 'viewer', bound: true },
  { id: 'viewer-bookmark', keys: 'Ctrl+Shift+B', place: 'viewer', bound: true },
  // What is selected, or a part of a page marked, to the notebook (the plan of the notebook, stage 3): a key free wherever a file is read.
  { id: 'viewer-to-notebook', keys: 'Ctrl+Shift+J', place: 'viewer', bound: true },
] as const satisfies readonly KeyEntry[];

/** The name of an entry of the table. */
export type KeyId = (typeof ENTRIES)[number]['id'];

/** The table as the window has it: without Help while Help is not offered (`help-ui`). */
export const KEYS: readonly KeyEntry[] = HELP_OFFERED
  ? ENTRIES
  : ENTRIES.filter((e) => e.id !== 'help');

/** The keys of an entry, as the table writes them: for a menu or a tooltip, which show them by `keyLabel`. */
export function keysFor(id: KeyId): string {
  return ENTRIES.find((e) => e.id === id)!.keys;
}

/** The entries of the keys of the kinds, by their digit. */
const KIND_KEY = /^writing-kind-(\d)$/;

/** The digit of an entry of the keys of the kinds; nothing for another. */
export function kindDigitOf(id: string): string | null {
  return KIND_KEY.exec(id)?.[1] ?? null;
}

/** The keys that give a kind of paragraph by a digit, Ctrl+Alt+0 to Ctrl+Alt+9, as the table writes them. */
export function kindKeys(digit: string): string {
  return keysFor(`writing-kind-${digit}` as KeyId);
}

/**
 * The name of the words of an entry in keys.ftl: `keys-<id>`, and one for
 * the ten keys of the kinds, which a sheet shows by the kinds they give.
 */
export function wordsOf(id: string): string {
  return kindDigitOf(id) === null ? `keys-${id}` : 'keys-writing-kind';
}

/**
 * The digit of Ctrl+Alt with a digit, by which the editor gives a
 * paragraph the kind the document type gives the digit; nothing for
 * another key. On Windows, AltGr comes as Ctrl+Alt, and on a Norwegian
 * keyboard AltGr with 2 writes @: what AltGr writes is typing, not a key.
 */
export function kindKeyOf(event: KeyboardEvent): string | null {
  if (!event.altKey || !(event.ctrlKey || event.metaKey)) return null;
  if (event.getModifierState?.('AltGraph')) return null;
  for (const entry of KEYS) {
    const digit = kindDigitOf(entry.id);
    if (digit !== null && matches(entry, event)) return digit;
  }
  return null;
}

/** Whether the keys of two places are in force together, whichever is named first. */
function together(a: Place, b: Place): boolean {
  return TOGETHER[a].includes(b) || TOGETHER[b].includes(a);
}

/** Pairs of entries whose keys mean two things at once, where neither says it takes precedence. */
export function clashes(entries: readonly KeyEntry[] = KEYS): [KeyEntry, KeyEntry][] {
  const found: [KeyEntry, KeyEntry][] = [];
  entries.forEach((a, i) => {
    for (const b of entries.slice(i + 1)) {
      if (!a.keys || a.keys !== b.keys || !together(a.place, b.place)) continue;
      if (a.over?.includes(b.id) || b.over?.includes(a.id)) continue;
      found.push([a, b]);
    }
  });
  return found;
}

// ---- showing the keys ----

const MODIFIERS = /^((?:(?:Ctrl|Mod|Alt|Shift)\+)*)(.+)$/;

/** The names a Mac gives keys, where it has signs for them. */
const MAC_NAMES: Record<string, string> = {
  // Named alone, as a hint names them between its words.
  Ctrl: '⌘',
  Mod: '⌘',
  Alt: '⌥',
  Shift: '⇧',
  Enter: '↩',
  Tab: '⇥',
  Delete: '⌦',
  Del: '⌦',
  Backspace: '⌫',
  Esc: '⎋',
  Escape: '⎋',
};

/**
 * Keys as the table writes them (`Ctrl+Shift+Z`), as a computer names them:
 * the same on Linux and Windows; on a Mac with its signs, in its order and
 * without plus signs, Ctrl being Cmd there (`⇧⌘Z`). What is no keys, as
 * "Double-click", is given back as it is.
 */
export function formatKeys(keys: string, mac: boolean): string {
  const m = MODIFIERS.exec(keys);
  if (!mac || !m) return keys;
  // Cmd+Tab is the system's own, so that this one is with Control there too.
  if (keys === 'Ctrl+Tab') return '⌃⇥';
  const mods = m[1].split('+');
  const has = (...names: string[]) => names.some((n) => mods.includes(n));
  // The order of a Mac's menus: Control, Option, Shift, Command.
  return (
    (has('Alt') ? '⌥' : '') +
    (has('Shift') ? '⇧' : '') +
    (has('Ctrl', 'Mod') ? '⌘' : '') +
    (MAC_NAMES[m[2]] ?? m[2])
  );
}

/** Keys as the table writes them, as this computer names them: see `formatKeys`. Reactive: it follows what the system says it is. */
export function keyLabel(keys: string): string {
  return formatKeys(keys, onMac());
}

// ---- doing the keys that are bound ----

interface Parsed {
  mod: boolean;
  shift: boolean;
  alt: boolean;
  key: string;
}

function parse(keys: string): Parsed {
  const parts = keys.split('+');
  // `Ctrl+=` and the like: the last part may be the sign itself.
  const key = parts.pop() || '+';
  return {
    mod: parts.includes('Ctrl'),
    shift: parts.includes('Shift'),
    alt: parts.includes('Alt'),
    key: key.toLowerCase(),
  };
}

/** The Latin letter or the digit of the key at a place on the keyboard (`KeyR`, `Digit1`), if it has one. */
function placedOf(code: string | undefined): string | null {
  if (!code) return null;
  if (/^Key[A-Z]$/.test(code)) return code.slice(3).toLowerCase();
  if (/^Digit\d$/.test(code)) return code.slice(5);
  return null;
}

/**
 * The keys an event may be of, as the table names them: by what it writes,
 * and by where it is on the keyboard where what it writes is no Latin
 * letter or digit. Ctrl+Shift+R is found on a Greek keyboard, whose R writes
 * ρ; Ctrl+/ on a Norwegian one, where / is over the 7; and Ctrl+1 on a
 * French one, where the 1 writes &. A key that writes a Latin letter is that
 * letter, wherever it is: Ctrl+Z on a German keyboard, whose Z is where
 * others have the Y, is not Ctrl+Y.
 */
function keysOfEvent(event: KeyboardEvent): string[] {
  const written = event.key.toLowerCase();
  if (/^[a-z0-9]$/.test(written)) return [written];
  const placed = placedOf(event.code);
  return placed && placed !== written ? [written, placed] : [written];
}

/**
 * The key an event is of, for a view that matches a letter itself
 * (Ctrl+A, Ctrl+F): what it writes, where that is a Latin letter or a
 * digit; where it writes another letter, as α on a Greek keyboard or ф on a
 * Russian one, the Latin letter the key has; otherwise the key as the event
 * names it, in small letters (`f3`, `enter`, `/`).
 */
export function keyOf(event: Pick<KeyboardEvent, 'key' | 'code'>): string {
  const written = event.key.toLowerCase();
  if (/^[a-z0-9]$/.test(written)) return written;
  const placed = /^\p{L}$/u.test(written) ? placedOf(event.code) : null;
  return placed && !/\d/.test(placed) ? placed : written;
}

/** The arrows, as the table writes them and as an event names them. */
const ARROWS: Readonly<Record<string, string>> = {
  ...{ '↑': 'ArrowUp', '↓': 'ArrowDown', '←': 'ArrowLeft', '→': 'ArrowRight' },
};

export function matches(entry: KeyEntry, event: KeyboardEvent): boolean {
  if (!entry.keys) return false;
  const want = parse(entry.keys);
  // Several arrows are one entry: any of them is a key of it.
  const arrows = [...want.key].map((sign) => ARROWS[sign]);
  if (arrows.every(Boolean))
    return (
      arrows.includes(event.key) &&
      want.mod === (event.ctrlKey || event.metaKey) &&
      want.shift === event.shiftKey &&
      want.alt === event.altKey
    );
  // A sign is where the keyboard has it, with Shift or without: `/` is Shift+7 on a Norwegian one.
  const sign = want.key.length === 1 && !/[a-z0-9]/.test(want.key);
  return (
    want.mod === (event.ctrlKey || event.metaKey) &&
    (want.shift === event.shiftKey || (sign && !want.shift)) &&
    want.alt === event.altKey &&
    keysOfEvent(event).includes(want.key)
  );
}

export interface Binding {
  run: (event: KeyboardEvent) => void;
  /** Whether it can be done now, with the key where it is asked by one; a key that cannot is left to others. */
  when?: (event?: KeyboardEvent) => boolean;
  /** What the palette calls it, where what is in view gives it another name than the table's. */
  called?: () => string;
}

/**
 * Whether what the sides of the window show lies behind an open dialog, other than the one `within` stands
 * in: a key pressed in the dialog, or for it, is then not for them. It looks through the page, and is
 * asked only once a key is known to be one of theirs.
 */
export function behindDialog(within?: Element | null): boolean {
  return [...document.querySelectorAll('dialog[open]')].some((d) => !within || !d.contains(within));
}

class Shortcuts {
  /** What is bound, by the id of its entry: the last bound is done. */
  #bound = new Map<string, Binding[]>();
  /** Rises when what is bound changes, for the palette. */
  revision = $state(0);

  /** Binds what keys do while a view is there. Gives what unbinds them. */
  bind(bindings: Record<string, Binding | Binding['run']>): () => void {
    const made: [string, Binding][] = Object.entries(bindings).map(([id, b]) => [
      id,
      typeof b === 'function' ? { run: b } : b,
    ]);
    for (const [id, b] of made) {
      // By the whole table: what is not offered now (Help) may be bound, and is never done.
      if (!ENTRIES.some((e) => e.id === id)) throw new Error(`No key is called “${id}”`);
      this.#bound.set(id, [...(this.#bound.get(id) ?? []), b]);
    }
    this.revision++;
    return () => {
      for (const [id, b] of made) {
        const left = (this.#bound.get(id) ?? []).filter((x) => x !== b);
        if (left.length) this.#bound.set(id, left);
        else this.#bound.delete(id);
      }
      this.revision++;
    };
  }

  /** What is bound to an entry and can be done now: the last bound that can, as the zoom of the pages where the pointer is. */
  binding(id: string, event?: KeyboardEvent): Binding | null {
    const list = this.#bound.get(id) ?? [];
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i];
      if (!b.when || b.when(event)) return b;
    }
    return null;
  }

  /**
   * Does what a key is bound to. Returns whether it was taken. While a dialog is open, only what holds
   * everywhere: what the others act on lies behind it.
   */
  handle(event: KeyboardEvent): boolean {
    // What a view nearer the focus has done with the key is not done again.
    if (event.defaultPrevented) return false;
    // On Windows, AltGr comes as Ctrl+Alt: what it writes is no key of ours.
    if (event.getModifierState?.('AltGraph')) return false;
    const target = event.target as HTMLElement | null;
    const writing = !!target?.closest?.(
      'input, textarea, select, [contenteditable="true"], .prose',
    );
    for (const entry of KEYS) {
      if (!entry.bound || (entry.notInFields && writing) || !matches(entry, event)) continue;
      if (entry.place !== 'everywhere' && behindDialog()) continue;
      const b = this.binding(entry.id, event);
      if (!b) continue;
      event.preventDefault();
      b.run(event);
      return true;
    }
    return false;
  }
}

export const shortcuts = new Shortcuts();

/**
 * Whether the sheet of keys, or the palette of commands, is open: one at a
 * time. The sheet lies over the view as Help does, and opening it closes Help.
 */
class KeysUi {
  sheet = $state(false);
  palette = $state(false);

  toggleSheet() {
    this.palette = false;
    this.sheet = !this.sheet;
    if (this.sheet) helpUi.hide();
  }

  togglePalette() {
    this.sheet = false;
    this.palette = !this.palette;
  }
}

export const keysUi = new KeysUi();
