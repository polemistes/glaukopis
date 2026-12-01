/**
 * The notebook on disk, and the files its notes hold. Mirrors
 * `src-tauri/src/commands/notebook.rs`.
 *
 * The notebook is one document, kept as a project's is: a state and a log
 * of the changes after it. It passes as bytes, as it is. The files of notes
 * are in the store of the library's files, each with a record that says the
 * notebook holds it; those it holds alone are in none of the library's
 * lists (record 0101).
 */

import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { fromBase64 } from '$lib/util/base64';
import { listen } from '@tauri-apps/api/event';
import type { Block } from '$lib/project/model/text';
import { call, inTauri, withHead, type Count, type Told } from './backend';
import type { FileView } from './files';

/** The notebook as it is on disk: its state, none where nothing was written yet, and the changes after it. */
export interface LoadedNotebook {
  state: Uint8Array | null;
  updates: Uint8Array[];
}

/** What is told of the notebook when its whole state is saved. */
export interface NotebookSummary {
  /** How many notes there are. */
  notes: number;
  /** The files its notes hold, by their hashes. */
  files: string[];
}

/** Where on the earth a photograph was taken, in degrees: north and east are positive. */
export interface Place {
  lat: number;
  lon: number;
}

/** The camera a photograph was taken with. */
export interface Camera {
  make?: string;
  model?: string;
}

/** How large an image is, in its pixels. */
export interface Pixels {
  width: number;
  height: number;
}

/** A file taken into the notebook, and what it says of itself. */
export interface NotebookFile {
  /** The file as the store keeps it. */
  file: FileView;
  /**
   * Of an image, the file a figure shows of it: itself, or a copy made to
   * be shown (turned upright, or made into PNG), which the notebook holds
   * as well. None for a file that is no image a figure can show.
   */
  shown: FileView | null;
  /** The file's own time, when it was last changed, as the library writes times; none for what was pasted. */
  time: string | null;
  /** Of a photograph, when it was taken, as it says itself: `2026-11-15T14:03:22`, of no time zone. */
  taken: string | null;
  /** Of a photograph, where it was taken, where it says. */
  place: Place | null;
  /**
   * Of a photograph, the camera it was taken with, each part where it says.
   * The core always says these three; they may be left out where a file
   * is made up in the page.
   */
  camera?: Camera | null;
  /** Of an image, how large it is in its pixels, as it is kept. */
  pixels?: Pixels | null;
  /**
   * Of a photograph, which way the camera was held, as its Exif says it (its
   * orientation, 1 to 8): 1 upright, 6 turned a quarter to the right to be
   * seen upright, 8 to the left, 3 upside down; 2, 4, 5 and 7 mirrored.
   */
  turned?: number | null;
}

/** Files taken into the notebook, and what could not be: each said in a line. */
export interface TakenFiles {
  files: NotebookFile[];
  problems: string[];
}

/** A change to the notebook, as one window wrote it, for the others: the update of its document, in base64. */
export interface NotebookUpdate {
  update: string;
}

export async function notebookLoad(): Promise<LoadedNotebook> {
  return loadedOf(await call<ArrayBuffer>('notebook_load'));
}

/**
 * The tree of elements Snippets became (stage 5 of
 * `docs/plans/a-general-writing-program.md`), as it is on disk: kept as the
 * notebook is, in a folder of its own. Nothing written yet is no state and
 * no changes.
 */
export async function snippetsLoad(): Promise<LoadedNotebook> {
  return loadedOf(await call<ArrayBuffer>('snippets_load'));
}

/** A document as the shell hands it over: its state, and the changes after it, each with its length before it. */
function loadedOf(buffer: ArrayBuffer): LoadedNotebook {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 0;
  const number = () => {
    const n = view.getUint32(at, true);
    at += 4;
    return n;
  };
  const part = () => {
    const n = number();
    at += n;
    return bytes.subarray(at - n, at);
  };
  const state = part();
  const updates = Array.from({ length: number() }, part);
  return { state: state.length ? state : null, updates };
}

/** Adds a change to the log, written at `time` (milliseconds since 1970; now, where it is not said). */
export const notebookAppend = (update: Uint8Array, time?: number) =>
  call<void>('notebook_append', withHead({ time: time ?? null }, update));

/** Saves the whole state, and empties the log. */
export const notebookSaveState = (document: Uint8Array, summary: NotebookSummary) =>
  call<void>('notebook_save_state', withHead({ summary }, document));

/** Adds a change to the log of the tree of Snippets, as `notebookAppend` to the notebook's. */
export const snippetsAppend = (update: Uint8Array, time?: number) =>
  call<void>('snippets_append', withHead({ time: time ?? null }, update));

/** Saves the whole state of the tree of Snippets, and empties its log. */
export const snippetsSaveState = (document: Uint8Array, summary: NotebookSummary) =>
  call<void>('snippets_save_state', withHead({ summary }, document));

/** Says which files the snippets of the tree hold now, as `notebookSayHeld` of the notebook. */
export const snippetsSayHeld = (files: string[]) => call<void>('snippets_say_held', { files });

/** Writes the readable copy of Snippets into the folder of its tree, as `notebookReadableWrite`. */
export const snippetsReadableWrite = (
  org: string,
  pictures: string[],
  files: { hash: string; name: string }[],
) => call<void>('snippets_readable_write', { org, pictures, files });

/** Hears what the other windows, and the writer's other computers, write into the tree of Snippets. */
export async function onSnippetsUpdate(heard: (update: Uint8Array) => void): Promise<() => void> {
  if (!inTauri) return () => {};
  return getCurrentWebviewWindow().listen<NotebookUpdate>('snippets-update', (e) =>
    heard(fromBase64(e.payload.update)),
  );
}

/**
 * Keeps the notebook's folder as it is on disk in `notebook/before-snippets/`,
 * once, before its notes of the old shape are first brought to the shape of
 * snippets; gives whether it was kept now (not where it was kept before, or
 * nothing was ever written). Fails where it could not be kept.
 */
export const notebookKeepBefore = () => call<boolean>('notebook_keep_before');

/**
 * Writes the readable copy of the notebook into its folder: `notebook.org`,
 * with the pictures its notes show (by their hashes) in `pictures/` and
 * the files they hold in `files/`, each by the name given. A copy to be
 * read, never read back.
 */
export const notebookReadableWrite = (
  org: string,
  pictures: string[],
  files: { hash: string; name: string }[],
) => call<void>('notebook_readable_write', { org, pictures, files });

/**
 * Hears what the other windows write into the notebook. The shell passes a
 * change to every window but the one that wrote it, so this window listens
 * as itself. Gives what ends the listening.
 */
export async function onNotebookUpdate(heard: (update: Uint8Array) => void): Promise<() => void> {
  if (!inTauri) return () => {};
  return getCurrentWebviewWindow().listen<NotebookUpdate>('notebook-update', (e) =>
    heard(fromBase64(e.payload.update)),
  );
}

/**
 * Takes files of this computer into the notebook, and the files in folders
 * among them: each is copied into the store, with what it says of itself
 * read first. A file the store has already is that file.
 */
export const notebookTakeFiles = (paths: string[]) =>
  call<TakenFiles>('notebook_take_files', { paths });

/** How the pages of a PDF are made pictures. */
export interface PdfPagesSettings {
  /** The dots to the inch a page is drawn at, where it has to be drawn: 300 where none. */
  dpi: number;
  /** The first and the last page asked for, counted from one; none for the first page and the last. */
  first: number | null;
  last: number | null;
}

/** A page of a PDF taken into the notebook as a picture. */
export interface PdfPage {
  /** The page, counted from one in the file. */
  number: number;
  /** The number it has in print, where the file says one: `iv`, `A-3`, `12`; none where it does not. */
  label: string | null;
  /** The picture, as a file taken in is given. */
  taken: NotebookFile;
  /** Whether the picture is the one the page is made of, as it is, and not the page drawn. */
  own: boolean;
  /** The words the page has already, a line to each, where they read as words; none where it has none. */
  words: string | null;
}

/** The pages of a PDF taken into the notebook, in their order. */
export interface PdfPages {
  pages: PdfPage[];
  /** The pages, counted from one, that could not be drawn and are not among those made. */
  leftOut: number[];
}

/**
 * Makes pictures of the pages of the PDF of the library with this hash and
 * takes them into the notebook: a page that is a scan as the image it is,
 * any other drawn at the dots to the inch asked. Tells how far it has come
 * by `onProgress` with the ticket, and is stopped by `ocrStop`.
 */
export const notebookPdfPages = (hash: string, settings: PdfPagesSettings, ticket?: string) =>
  call<PdfPages>('notebook_pdf_pages', { hash, settings, ticket });

/**
 * What the images Glaukopis cuts out are kept as, the setting `snippetImages`:
 * PNG, which loses nothing, or JPEG of a quality from 1 to 100.
 */
export interface SnippetImages {
  format: 'png' | 'jpeg';
  quality: number;
}

/**
 * Takes an image into the notebook from what it holds, in base64: a picture
 * pasted, which is kept as it came, or a part the page cut out, which comes
 * with `keep`, the setting of what such images are kept as: with JPEG
 * chosen, a PNG is kept as a JPEG of that quality, where that is smaller.
 */
export const notebookTakeImage = (name: string, content: string, keep?: SnippetImages) =>
  call<NotebookFile>('notebook_take_image', { name, content, keep: keep ?? null });

/**
 * The name of this device, as what is collected on it says where it was
 * collected: its name among the writer's devices where it has joined a
 * home, else what the system calls it; empty where neither says one.
 */
export const notebookDevice = () => call<string>('notebook_device');

/** A file of the store as it is, by its hash, whether the library lists it or the notebook holds it alone. */
export const notebookFile = (hash: string) => call<FileView>('notebook_file', { hash });

/** Says that notes hold these files of the store, so that none of them leaves it with the library's listing of it. */
export const notebookHold = (hashes: string[]) => call<void>('notebook_hold', { hashes });

/** Puts a file the notebook holds among the library's files, with where it came from; gives it as the library shows it. */
export const notebookToLibrary = (hash: string, origin: string | null) =>
  call<FileView>('notebook_to_library', { hash, origin });

/**
 * Says which files the notes hold, when the notebook has been read for the
 * first time since the application started: a file the notebook held alone
 * and no note holds any more leaves the store. Gives how many left. Asked
 * again in the same run, nothing is done.
 */
export const notebookSweep = (held: string[]) => call<number>('notebook_sweep', { held });

/**
 * Says which files the notes hold now, by their hashes, where that has
 * changed and the whole notebook is not saved: what the sweep of the next
 * run and the synchronization judge by is true while the notebook is open.
 */
export const notebookSayHeld = (files: string[]) => call<void>('notebook_say_held', { files });

// ---- what the plugin for Firefox hands over (record 0102) ----

/**
 * What a thing in the inbox is: of the plugin, the page, what was selected
 * in it, an image of it, a part of it as a picture; a note written in a
 * window of its own (record 0109); or what another app handed over on a
 * phone (stage 3 of `docs/plans/an-app-for-android.md`).
 */
export type InboxKind =
  'page' | 'selection' | 'image' | 'region' | 'note' | 'shared' | 'camera' | 'screen';

/**
 * A thing the plugin for Firefox handed to the helper, a note written in a
 * window of its own, or what another app handed over on a phone, as the
 * application takes it out of the notebook's inbox: where it came from, and
 * what it is. Of a thing shared the words are `text`, the subject the other
 * app gave is `title` (whatever it says: it is read only where the thing is
 * taken in, `notebook/inbox.ts`), and the files are `files`; nothing else
 * is said.
 */
export interface InboxItem {
  /** Its name in the inbox, by which the page knows which note it made of the thing. */
  id: string;
  kind: InboxKind;
  /** The address of the page, and its title. */
  url: string;
  title: string;
  /** When it was collected, as the browser said: an ISO date-time. */
  when: string;
  /** The words: of a page its readable text, of a selection what was selected. */
  text: string;
  /** The same as HTML, where the plugin gave it: a selection with its links, a page as it reads. Not to be trusted. */
  html: string;
  /** Of an image, what it says it shows, where it says. */
  alt: string;
  /** The picture, taken into the store, where the thing is or has one. */
  image: NotebookFile | null;
  /** Of a note, its text as ProseMirror's JSON of the body schema; null for the rest. Not to be trusted. */
  doc: unknown;
  /** Of a note or of a thing shared, the files it holds, taken into the store, each by the hash the thing names it by. */
  files: NotebookFile[];
  /** What the plugin said of the page: what its head says, and of a selection or an image what it found. Not to be trusted. */
  meta?: PageMeta;
  /** Of a part of a page cut as a picture, the name of the area it was cut by, the same for every cut of it; empty for the rest. */
  series?: string;
  /** Of a page whole, its texts and its images in their order, each image's picture taken into the store. */
  parts?: InboxPart[];
  /** Of a thing collected on another device, that device by its name; empty for the rest. */
  device: string;
  /** Of a thing shared on a phone, the app it was shared from, where Android said it. */
  app: string;
  /** Of a part of the screen, the windows that showed in it, the one in front first, where the system said them. */
  windows?: ScreenWindow[];
}

/** A window that showed in a part of the screen cut: its program and its title, each where the system said it. */
export interface ScreenWindow {
  program?: string;
  title?: string;
}

/** A part of a page whole, as it is taken out of the inbox (the core's `TakenPart`). */
export interface InboxPart {
  kind: 'text' | 'image';
  /** Of a text, the heading it stands under; of an image, the name of its file on the page. */
  name: string;
  /** Of a text, its words, a line to each paragraph. */
  text: string;
  /** Of a text, the same as HTML. Not to be trusted. */
  html: string;
  /** Of an image, what it says it shows. */
  alt: string;
  /** Of an image, the caption of the figure it stood in. */
  caption: string;
  /** Of an image, its own address. */
  src: string;
  /** Of an image, its picture taken into the store; none where it could not be. */
  image: NotebookFile | null;
}

/** What the plugin says of a page and of what it took from it, each where it was said (the core's `inbox::Meta`). */
export interface PageMeta {
  author?: string;
  published?: string;
  site?: string;
  language?: string;
  doi?: string;
  /** Of a selection, the page's address with a text fragment of its words. */
  back?: string;
  /** Of an image, its own address. */
  image?: string;
  /** Of an image, the caption of the figure it stood in. */
  caption?: string;
}

/**
 * Takes what lies in the notebook's inbox out of it: each thing is given
 * once, to whichever window asks first, and is gone from the inbox then.
 */
export const notebookInboxTake = () => call<InboxItem[]>('notebook_inbox_take');

/**
 * How many things lie in the notebook's inbox: asked before they are taken,
 * so that the notebook is read first and nothing leaves the inbox that the
 * notebook is not there to receive.
 */
export const notebookInboxWaiting = () => call<number>('notebook_inbox_waiting');

/**
 * A file the page holds, taken in piece by piece (stage 3 of
 * `docs/plans/an-app-for-android.md`): a piece in base64, put at the end of
 * what was sent before under the same ticket.
 */
export const notebookTakePiece = (ticket: string, name: string, content: string) =>
  call<void>('notebook_take_piece', { ticket, name, content });

/** The file of a ticket, whole: taken into the store as the notebook's, as a file taken in is. */
export const notebookTakeWhole = (ticket: string, name: string) =>
  call<NotebookFile>('notebook_take_whole', { ticket, name });

/** What a file says of itself, apart from the file: what `notebookTakeFacts` gives. */
export type NotebookFacts = Omit<NotebookFile, 'file' | 'shown'>;

/**
 * What the file sent under a ticket says of itself, read under the name
 * given; what was sent is thrown away, and nothing is taken in (the phone,
 * of the head of a photograph it makes smaller).
 */
export const notebookTakeFacts = (ticket: string, name: string) =>
  call<NotebookFacts>('notebook_take_facts', { ticket, name });

/** What was sent under a ticket, thrown away. */
export const notebookTakeDropped = (ticket: string) =>
  call<void>('notebook_take_dropped', { ticket });

/**
 * Hears that something has come into the notebook's inbox. The shell tells
 * one window, so this window listens as itself. Gives what ends the
 * listening.
 */
export async function onNotebookInbox(heard: () => void): Promise<() => void> {
  if (!inTauri) return () => {};
  return getCurrentWebviewWindow().listen<null>('notebook-inbox', () => heard());
}

/** Whether Firefox is set up to start the helper for this user. */
export interface FirefoxSetup {
  /** Whether the file that tells Firefox of the helper is there, and names this application. */
  installed: boolean;
  /** Where that file is, or would be. */
  manifest: string;
  /** The program it names where it names another than this application: an older or another installation. */
  other: string | null;
  /**
   * Whether this is said of a file of the system's, there for everyone on
   * the computer, as a package puts it: nothing is set up or removed then.
   */
  system: boolean;
}

export const firefoxSetup = () => call<FirefoxSetup>('firefox_setup');
/** Writes the file that tells Firefox of the helper, for this user. */
export const firefoxSetUp = () => call<FirefoxSetup>('firefox_set_up');
/** Removes it. */
export const firefoxRemove = () => call<FirefoxSetup>('firefox_remove');

// ---- notes brought in from other programs (record 0105) ----

/** Which program's notes a folder or a file holds. */
export type NotesKind =
  'markdown' | 'obsidian' | 'joplin' | 'notion' | 'bear' | 'evernote' | 'keep' | 'onenote';

/** What a folder or a file of notes holds, looked at before anything is read. */
export interface NotesLook {
  kind: NotesKind;
  /** What it is called: the folder's name, or the file's without its ending. */
  name: string;
  /** How many notes it holds. */
  notes: number;
  /** How many pictures and other files lie with them. */
  attachments: number;
  /** What the writer should know before reading it: each a line. */
  remarks: string[];
}

/** A note as it was read from another program. */
export interface ReadNote {
  /** By which the other notes read with it link to it. */
  key: string;
  name: string;
  /** When it was made, where it says: an ISO date-time. */
  made: string | null;
  tags: string[];
  /** The page it was clipped from, where it says. */
  source: { url: string; title: string } | null;
  /** Its text. A figure in it names a picture by its hash, taken into the store as the notebook's. */
  blocks: Block[];
  /** Every file taken into the store for it: the pictures of its text as they are shown, and its other files. */
  held: NotebookFile[];
  /** Among those, by their hashes, the files that are no picture of the text: they stand at the note's end. */
  attachments: string[];
  /** The keys of the notes it links to. */
  links: string[];
}

/** The notes read, and what could not be: each said in a line. */
export interface ReadNotes {
  notes: ReadNote[];
  problems: string[];
}

/** Looks at a folder or a file of notes of another program, without taking anything in. */
export const notesLook = (path: string) => call<NotesLook>('notes_look', { path });

/**
 * Reads the notes: their pictures and files are taken into the store as the
 * notebook's while it reads. Stopped, it fails with the kind `stopped`.
 */
export const notesRead = (path: string, ticket: string) =>
  call<ReadNotes>('notes_read', { path, ticket });

export const notesReadStop = (ticket: string) => call<void>('notes_read_stop', { ticket });

/** How far a reading of notes has come: how many are done of how many, and the one at hand. */
export async function onNotesProgress(
  ticket: string,
  told: (count: Count) => void,
): Promise<() => void> {
  if (!inTauri) return () => {};
  return listen<Told<Count>>('notes-progress', (event) => {
    if (event.payload.ticket === ticket) told(event.payload);
  });
}
