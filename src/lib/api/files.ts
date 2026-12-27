/** The files of the library and their folders. Mirrors `commands/files.rs`. */

import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { t } from '$lib/i18n';
import { call, inTauri } from './backend';
import type { Count, Told } from './backend';
import type { Candidate, Match, Reason, Summary, SummaryLite } from './library';

/** What can be done with a file, by the ending of its name. */
export type FileKind = 'pdf' | 'picture' | 'document' | 'font' | 'other';

/** A folder of the files of the library. It may lie in another. */
export interface FileFolder {
  id: string;
  name: string;
  parent?: string;
  /** Sorts among its siblings as a string. */
  order: string;
}

/** A file of the library, with what is known of it and the references it belongs to. */
export interface FileView {
  /** The SHA-256 of what it holds: the name the store keeps it by. */
  hash: string;
  /** Where it is in the store, as the references name it. */
  path: string;
  /** What it is called in the lists. */
  name: string;
  kind: FileKind;
  size: number;
  exists: boolean;
  /** The folder it stands in; none at the top. */
  folder: string | null;
  /** The path it was copied from, where that is known. */
  origin: string | null;
  added: string;
  /** Of an image, how large it is in its pixels, where that can be told: not of a drawing. */
  width: number | null;
  height: number | null;
  /** Of an image, what it shows, in words, for those who do not see it. */
  alt: string;
  /** Of a file made from another to be a figure, the hash of that one. */
  madeFrom: string | null;
  /** Of a PDF, the places marked in it, in the order they stand. */
  bookmarks: Bookmark[];
  /** The references it belongs to; none for a file that is unassigned. */
  references: Summary[];
  /**
   * Whether Snippets holds it: beside the library, or alone, when it leaves
   * with its last snippet; none where it is the library's alone.
   */
  snippets?: 'also' | 'only' | null;
}

/** A place marked in a file: of the file, so the same from every project. */
export interface Bookmark {
  id: string;
  /** Counted from one. */
  page: number;
  /** How far down the page the top of the view stood, from 0 at its top to 1 at its foot. */
  at: number;
  name: string;
}

export interface FilesListing {
  folders: FileFolder[];
  files: FileView[];
}

/** What came of taking files in. */
export interface TakenIn {
  /** The files new to the library. */
  files: FileView[];
  /** Those it had already, left where they were. */
  same: FileView[];
  /** How many folders were made. */
  folders: number;
  problems: string[];
}

/** How far the work on files has come: how many are done, of how many, and the file at hand. */
export type FilesProgress = Count;

/** What the name of a file says of the work in it: `Nagy 1979 - The Best of the Achaeans`. */
export interface Named {
  /** The family names of the authors, as the name writes them. */
  families: string[];
  year: number | null;
  /** Empty where the name says only who wrote it and when. */
  title: string;
}

/**
 * What a file of the library may be, for the going-through to decide.
 * Found by what the file says of itself (an identifier, its metadata), by
 * what the services say of that identifier, by its name and by its first
 * page; the reasons of each match say which (`reasonWords`).
 */
export interface Proposal {
  hash: string;
  /** What the file is called in the lists. */
  name: string;
  /**
   * Works of the library it may belong to, the most certain first, at most
   * five. Certain where an identifier agrees or the work has the file
   * already; probable where the title and authors are alike, or where only
   * the name (`'name'`) or the first page (`'first-page'`) says so.
   * `gains` may be left unshown.
   */
  matches: Match[];
  /**
   * A new reference that the services describe, where the identifier
   * printed in the file is not in the library; only where no match is
   * certain. Its `draft` fills the form; its `files` name the file in the
   * store as it was when found out.
   */
  lookup: Candidate | null;
  /** What the name says, for filling in a new reference where there is no lookup. */
  named: Named | null;
  /** What was said in finding out: a number the services do not know, a service that failed, a file that could not be read. */
  notes: string[];
  /**
   * What the services describe, searched in words where no number in the
   * file answered and no work of the library is certain: new
   * references, the nearest first, at most five; empty where it was not
   * searched. A work of the library that a hit is stands among `matches`.
   */
  found: Described[];
  /** The words sent in that search, where it was made. */
  searched: string | null;
  /** What was read of the file: of a PDF, what it says of itself; else what its name says. */
  read: FileRead | null;
}

/** A work the services describe, proposed as a new reference for a file. */
export interface Described {
  /** What the reference is made of: its `files` name the file in the store. */
  candidate: Candidate;
  summary: SummaryLite;
  /** The service that described it. */
  source: string;
  /** `'searched'` where the file's own words found it and the file bears it out; `'words'` where the writer's words did. */
  reasons: Reason[];
}

/** What was read of a file, as the writer is shown it. */
export interface FileRead {
  /** Empty where neither the metadata nor the name says one. */
  title: string;
  people: string[];
  year: number | null;
  /** The number printed in it, with its kind: `DOI 10.1086/599247`. */
  number: string | null;
}

export const filesList = () => call<FilesListing>('files_list');

export const filesFolderCreate = (name: string, parent: string | null) =>
  call<FileFolder>('files_folder_create', { name, parent });
export const filesFolderRename = (id: string, name: string) =>
  call<FileFolder>('files_folder_rename', { id, name });
/** Refused where the folder would lie under itself. */
export const filesFolderMove = (id: string, parent: string | null) =>
  call<FileFolder>('files_folder_move', { id, parent });
/**
 * Deletes a folder. With `withFolders` the folders under it go too, else they
 * move up to where it was; with `withFiles` the files in the folders that go
 * are removed from the library, else they are put where it was. Returns how
 * many files were removed.
 */
export const filesFolderDelete = (id: string, withFolders: boolean, withFiles: boolean) =>
  call<number>('files_folder_delete', { id, withFolders, withFiles });

/** What the file is called in the lists. */
export const fileRename = (hash: string, name: string) =>
  call<FileView>('file_rename', { hash, name });

/** What came of naming files by their references. */
export interface NamedFiles {
  /** The files whose names changed. */
  files: FileView[];
  /** How many of those asked kept their names: of no reference, or of one that gives no name. */
  kept: number;
}

/**
 * Names the files by their references, as export names them: `Nagy 1979 -
 * The Best of the Achaeans.pdf`, the ending kept, a second file of one work
 * with the same ending by that and its own name after a dash. A file of no
 * reference keeps its name; one named so already is left as it is, and is
 * not among the files given back. The files in the store keep their names.
 */
export const filesNameByReference = (hashes: string[]) =>
  call<NamedFiles>('files_name_by_reference', { hashes });
/** The folders that removing these files would leave empty; not those empty before. */
export const filesLeftEmpty = (hashes: string[]) => call<string[]>('files_left_empty', { hashes });
/** What came of removing many files: how many files, and how many folders. */
export interface FilesRemoved {
  files: number;
  folders: number;
}

/** Removes many files at once; with `folders`, the folders this leaves empty too. */
export const filesRemove = (hashes: string[], folders: boolean) =>
  call<FilesRemoved>('files_remove', { hashes, folders });
export const filesMove = (hashes: string[], folder: string | null) =>
  call<void>('files_move', { hashes, folder });
/** Gives many files each to its reference; what could not be given, a line each. */
export const filesAssign = (pairs: { hash: string; id: string }[]) =>
  call<string[]>('files_assign', { pairs });
/** Takes many files each from its reference; the files stay in the library. */
export const filesUnassign = (pairs: { hash: string; id: string }[]) =>
  call<void>('files_unassign', { pairs });
/** Keeps the bookmarks of a file, in the stead of those it had. */
export const fileBookmarksSet = (hash: string, bookmarks: Bookmark[]) =>
  call<FileView>('file_bookmarks_set', { hash, bookmarks });

export const fileAssign = (hash: string, id: string) => call<FileView>('file_assign', { hash, id });
export const fileUnassign = (hash: string, id: string) =>
  call<FileView>('file_unassign', { hash, id });
/** Where the file is on this computer. */
export const filePath = (hash: string) => call<string>('file_path', { hash });

/** Takes files and folders in, into `folder`; a folder with its folders where `structure` is asked for. */
export const filesTakeIn = (
  paths: string[],
  folder: string | null,
  structure = true,
  ticket?: string,
) => call<TakenIn>('files_take_in', { paths, folder, structure, ticket });
/**
 * Finds out what the files with these hashes may be, in their order; hashes
 * the library does not know are left out. `ask`: whether the services are
 * asked of the identifiers printed in PDFs. With a ticket, the progress
 * comes as `onFilesProgress`, and `filesStop` stops it: what was found out
 * before is given, and the files not finished are left out.
 */
export const filesIdentify = (hashes: string[], ask = true, ticket?: string, words = false) =>
  call<Proposal[]>('files_identify', { hashes, ask, ticket, words });
/**
 * Finds the reference of one file: as `filesIdentify` finds
 * it out, and where no number answered and no work of the library is
 * certain, searched for at the services by the file's own words, what the
 * file bears out kept. With `words`, those are searched for as typed, and
 * what they find is kept as it is. Stopped by `filesStop` with the ticket:
 * it then fails with the kind `stopped`.
 */
export const fileFindReference = (hash: string, words: string | null, ticket?: string) =>
  call<Proposal>('file_find_reference', { hash, words, ticket });
/** Stops the work on files with this ticket: taking in, finding out, exporting. */
export const filesStop = (ticket: string) => call<void>('files_stop', { ticket });

// ---- images, as figures show them ----

/** An image that a project uses, as the project names it. */
export interface UsedPicture {
  hash: string;
  extension: string;
  name: string;
}

/** What came of bringing a shared project's images and the server's to be the same. */
export interface Synced {
  sent: number;
  fetched: number;
  problems: string[];
}

/** The thumbnail of a file: an image, or the first page of a PDF, made once and kept. */
export async function fileSmall(hash: string): Promise<ArrayBuffer> {
  if (!inTauri) throw { kind: 'no-backend', message: t('ui-no-backend') };
  return invoke<ArrayBuffer>('file_small', { hash });
}
/** Says what an image shows, in words. */
export const fileSetAlt = (hash: string, alt: string) =>
  call<FileView>('file_set_alt', { hash, alt });
/** The file a figure made of this image shows: itself, or a copy made beside it. */
export const fileForFigure = (hash: string) => call<FileView>('file_for_figure', { hash });

// ---- an image edited ----

/** A crop, in fractions of the frame that shows: the image after its turns and flips. */
export interface Crop {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The settings of one editing of an image: quarter turns clockwise (0–3),
 * flips in the turned frame, a slight turn that straightens it, a crop in the
 * frame that shows, and the colours in percent, 100 being the image as it is.
 */
export interface Edit {
  turns: number;
  flipX: boolean;
  flipY: boolean;
  /**
   * The slight turn, in whole tenths of a degree, −100 to 100, clockwise where it is positive,
   * about the middle of the frame, which keeps its size; 0 for none. It comes after the turns and
   * flips and before the crop, which is given in the frame it keeps.
   */
  angle: number;
  crop: Crop | null;
  brightness: number;
  contrast: number;
  saturation: number;
}

/** What editing an image needs to know of it before it begins. */
export interface EditFacts {
  /** The full image's size, upright, in its pixels. */
  width: number;
  height: number;
  /** The ending what is kept will have: "jpg" or "png". */
  ending: string;
  /** Whether it has pixels to edit: not a drawing. */
  editable: boolean;
  /** Whether it is larger than an image may be, so that only a smaller copy can be edited. */
  tooLarge: boolean;
}

export const fileEditFacts = (hash: string) => call<EditFacts>('file_edit_facts', { hash });
/** The image to be shown while it is edited: upright, no larger than a side needs. */
export async function fileEditPreview(hash: string): Promise<ArrayBuffer> {
  if (!inTauri) throw { kind: 'no-backend', message: t('ui-no-backend') };
  return invoke<ArrayBuffer>('file_edit_preview', { hash });
}
/** Keeps the image edited as a new file of the library, made from the one edited. */
export const fileEditKeep = (hash: string, edit: Edit) =>
  call<FileView>('file_edit_keep', { hash, edit });

/**
 * How an image is split in two: a line down the frame that shows, where the
 * edit's turns and crop have put it, and what is made of it.
 */
export interface Split {
  /** Where the line stands, as a fraction of the frame's width from its left. */
  at: number;
  /** Whether the page at the left comes first; not for a book read from right to left. */
  leftFirst: boolean;
  /** What is cut away on each side of the line, as a fraction of the frame's width. */
  cut: number;
}

/** Where the fold of an image was found. */
export interface Fold {
  /** As a fraction of the frame's width from its left; the middle where none was found. */
  at: number;
  /** How sure it is that there is a fold, 0 to 1. */
  confidence: number;
  /** Whether it is sure enough to be taken for one. */
  sure: boolean;
}

/** How crooked an image lies, as the lines of text in it say. */
export interface Skew {
  /** The turn that straightens it, in tenths of a degree clockwise; 0 where it was not found. */
  angle: number;
  /** How sure it is that there are lines of text to go by, 0 to 1. */
  confidence: number;
  /** Whether it is sure enough for the angle to be used. */
  sure: boolean;
}

/**
 * How crooked an image lies, in the frame that shows once it is turned and flipped as the edit
 * says: the turn that straightens it where lines of text were found.
 */
export const fileEditSkew = (hash: string, edit: Edit) =>
  call<Skew>('file_edit_skew', { hash, edit });

/** Where the fold of an image is, in the frame that shows once it is turned, flipped and straightened as the edit says. */
export const fileEditFold = (hash: string, edit: Edit) =>
  call<Fold>('file_edit_fold', { hash, edit });
/**
 * Keeps the image edited and split along a line as two new files of the library, made from it, in
 * the order they are to be read.
 */
export const fileEditSplit = (hash: string, edit: Edit, split: Split) =>
  call<[FileView, FileView]>('file_edit_split', { hash, edit, split });
/** A smaller copy of an image too large to be edited, made from it. */
export const fileSmallerCopy = (hash: string) => call<FileView>('file_smaller_copy', { hash });
/**
 * A copy of an image that shows the same and says nothing of itself, kept beside it: the image
 * itself where it says nothing already.
 */
export const fileWithoutDetails = (hash: string) =>
  call<FileView>('file_without_details', { hash });
/** What colour the images of a PDF are kept in when it is made smaller. */
export type SmallerColour = 'asItIs' | 'grey' | 'blackAndWhite';

/** How a PDF is made smaller by its images. */
export interface SmallerSettings {
  /** The most dots to the inch an image keeps at the size it is drawn; none, for as it is. */
  dpi: number | null;
  /** How good the JPEG is made, 1 to 100. */
  quality: number;
  colour: SmallerColour;
}

/** What making a PDF smaller will come to, as far as a few of its largest images tell. */
export interface SmallerEstimate {
  /** In bytes. */
  before: number;
  about: number;
  /** How many images it has. */
  images: number;
}

/** What came of making a PDF smaller. */
export interface MadeSmaller {
  /** The new file, beside the first; none where no image came out smaller. */
  file: FileView | null;
  /** Whether it is new to the library: not where the same bytes were there before. */
  new: boolean;
  before: number;
  after: number;
  images: number;
  changed: number;
  /** How many images were left as they were. */
  leftAsTheyAre: number;
}

/**
 * What making the PDF of the library with this hash smaller will come to, by a few of its largest
 * images. Stopped by `ocrStop` with the ticket.
 */
export const filePdfSmallerEstimate = (hash: string, settings: SmallerSettings, ticket?: string) =>
  call<SmallerEstimate>('file_pdf_smaller_estimate', { hash, settings, ticket });
/**
 * Makes the PDF of the library with this hash smaller by its images, and keeps what is made as a
 * new file beside it, given to the same references. Tells how far it has come by `onProgress` with
 * the ticket, and is stopped by `ocrStop`.
 */
export const filePdfSmaller = (hash: string, settings: SmallerSettings, ticket?: string) =>
  call<MadeSmaller>('file_pdf_smaller', { hash, settings, ticket });

/** A kind of thing a PDF holds besides its pages, in the order they are listed. */
export type PdfKind =
  | 'comments'
  | 'repeated'
  | 'links'
  | 'bookmarks'
  | 'attached'
  | 'forms'
  | 'scripts'
  | 'thumbnails'
  | 'about'
  | 'programs'
  | 'unseen';

/** One kind a PDF holds: how many, and how many bytes they come to, about. */
export interface PdfHeld {
  kind: PdfKind;
  count: number;
  bytes: number;
  /** Whether it is ticked when the window opens. */
  ticked: boolean;
}

/** A picture drawn on many pages of a PDF, not covering them. */
export interface PdfRepeated {
  /** What it is chosen by. */
  key: string;
  /** On how many pages it is drawn. */
  pages: number;
  width: number;
  height: number;
  bytes: number;
  /** The picture, small, a PNG in base64; none where it cannot be read. */
  picture: string | null;
}

/** What a PDF holds besides its pages. */
export interface PdfHolds {
  before: number;
  pages: number;
  /** The kinds it holds; none it does not hold. */
  kinds: PdfHeld[];
  repeated: PdfRepeated[];
  /** What the copy is smaller by whatever is chosen, about. */
  always: number;
  /** Whether it is signed, which the copy is not. */
  signed: boolean;
  /** Whether its form was filled in. */
  filled: boolean;
}

/** Where a thing lies on its page as the page is drawn: parts of its width and height from its top left. */
export interface PdfPlace {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** What a thing is: of a comment its kind, of a link where it leads, of a script where it runs, of what the file says of itself where it says it. */
export type PdfThingWhat =
  | 'note'
  | 'highlight'
  | 'underline'
  | 'struckOut'
  | 'text'
  | 'line'
  | 'shape'
  | 'drawing'
  | 'stamp'
  | 'marking'
  | 'address'
  | 'page'
  | 'named'
  | 'file'
  | 'opening'
  | 'byName'
  | 'field'
  | 'onPage'
  | 'atMarking'
  | 'document'
  | 'information'
  | 'xmp';

/** One thing a PDF holds, as a line that can be read; what does not apply to its kind is null. */
export interface PdfThing {
  what: PdfThingWhat | null;
  /** Who wrote a comment; the title of a bookmark; the name of a file, a field, a script, a field of what the file says of itself, or a program. */
  name: string | null;
  /** What is written in it: a comment's words, a link's address, a field's value, a script's code, the words under a scan. */
  text: string | null;
  /** The page it lies on, from one. */
  page: number | null;
  place: PdfPlace | null;
  /** The page a link or a bookmark leads to, from one. */
  to: number | null;
  /** How deep a bookmark is nested: nought at the top. */
  depth: number;
  bytes: number | null;
  /** A thumbnail, as a PNG in base64. */
  picture: string | null;
}

/** What a PDF holds of one kind: the things, five hundred at the most, and how many there are in all. */
export interface PdfThings {
  kind: PdfKind;
  things: PdfThing[];
  total: number;
}

/** What a copy of a PDF is made without: kinds, and the pictures repeated by their keys. */
export interface PdfChosen {
  kinds: PdfKind[];
  pictures: string[];
}

/** What came of making a copy of a PDF without what was chosen. */
export interface CopiedWithout {
  /** The copy, beside the first. */
  file: FileView;
  /** Whether it is new to the library, as `MadeSmaller.new`. */
  new: boolean;
  before: number;
  after: number;
}

/** What the PDF of the library with this hash holds besides its pages. Stopped by `ocrStop` with the ticket. */
export const filePdfHolds = (hash: string, ticket?: string) =>
  call<PdfHolds>('file_pdf_holds', { hash, ticket });
/** What the PDF of the library with this hash holds of one kind, thing by thing. Stopped by `ocrStop` with the ticket. */
export const filePdfThings = (hash: string, kind: PdfKind, ticket?: string) =>
  call<PdfThings>('file_pdf_things', { hash, kind, ticket });
/**
 * Makes a copy of the PDF of the library with this hash without what is chosen, and keeps it as a
 * new file beside it, given to the same references. Tells how far it has come by `onProgress` with
 * the ticket, and is stopped by `ocrStop`.
 */
export const filePdfCopyWithout = (hash: string, chosen: PdfChosen, ticket?: string) =>
  call<CopiedWithout>('file_pdf_copy_without', { hash, chosen, ticket });

// ---- many PDFs together ----

/** What came of one file among many: its place among those asked for, and what came of it, or why it failed. */
export interface FileEach<T> {
  index: number;
  hash: string;
  value: T | null;
  failed: string | null;
}

/**
 * What making each of these PDFs smaller will come to, one file after another. Each answer is told
 * as it comes by `onFilesEach`, the file at hand by `onFilesProgress`; stopped by `filesStop`.
 */
export const filesPdfSmallerEstimates = (
  hashes: string[],
  settings: SmallerSettings,
  ticket?: string,
) => call<FileEach<SmallerEstimate>[]>('files_pdf_smaller_estimates', { hashes, settings, ticket });
/**
 * Makes each of these PDFs smaller, one after another, each kept beside its first; none is changed
 * or removed. Told and stopped as `filesPdfSmallerEstimates`; what was made before a stop is given.
 */
export const filesPdfSmaller = (hashes: string[], settings: SmallerSettings, ticket?: string) =>
  call<FileEach<MadeSmaller>[]>('files_pdf_smaller', { hashes, settings, ticket });
/** What each of these PDFs holds besides its pages, read one after another. */
export const filesPdfHolds = (hashes: string[], ticket?: string) =>
  call<FileEach<PdfHolds>[]>('files_pdf_holds', { hashes, ticket });
/** Copies each PDF without what is chosen of it, one after another, each kept beside its first. */
export const filesPdfCopyWithout = (
  chosen: { hash: string; chosen: PdfChosen }[],
  ticket?: string,
) => call<FileEach<CopiedWithout>[]>('files_pdf_copy_without', { chosen, ticket });

/** Listens to what came of each of many files with a ticket, as it comes. Gives what ends the listening. */
export async function onFilesEach<T>(
  ticket: string,
  told: (each: FileEach<T>) => void,
): Promise<() => void> {
  if (!inTauri) return () => {};
  return listen<Told<FileEach<T>>>('files-each', (event) => {
    if (event.payload.ticket === ticket) told(event.payload);
  });
}
/** Takes in an image the page holds, pasted or dropped, into `folder` or the folder Images. `content` in base64. */
export const filesAddImage = (name: string, content: string, folder: string | null = null) =>
  call<FileView>('files_add_image', { name, content, folder });
/** Takes in an image that is a file on this computer, and gives the file a figure shows of it. */
export const filesTakeInForFigure = (path: string) =>
  call<FileView>('files_take_in_for_figure', { path });
/** For the shared project with this id: sends what the server lacks of `used`, fetches what is lacking here. */
/** With `plain`, no picture that says something of itself is sent. */
export const filesSync = (id: string, used: UsedPicture[], plain = false) =>
  call<Synced>('files_sync', { id, used, plain });

/** Listens to how far the work on files with a ticket has come. Gives what ends the listening. */
export async function onFilesProgress(
  ticket: string,
  told: (progress: FilesProgress) => void,
): Promise<() => void> {
  if (!inTauri) return () => {};
  return listen<Told<FilesProgress>>('files-progress', (event) => {
    if (event.payload.ticket === ticket) told(event.payload);
  });
}

/** That a file took the stead of another, which is gone from the library: a PDF made searchable. */
export interface FileReplaced {
  /** The hash of the file that is gone, and of the one in its stead. */
  from: string;
  to: string;
}

/** Listens to files that take the stead of others, in this window or another. Gives what ends the listening. */
export async function onFileReplaced(told: (what: FileReplaced) => void): Promise<() => void> {
  if (!inTauri) return () => {};
  return listen<FileReplaced>('file-replaced', (event) => told(event.payload));
}

// ---- export ----

/**
 * What is exported: every file, the folders from the top each a folder on
 * disk; the files of a folder directly in the folder exported into, the
 * folders under it as folders on disk; or chosen files, directly in it.
 */
export type ExportSelection =
  { kind: 'all' } | { kind: 'folder'; id: string } | { kind: 'files'; hashes: string[] };

/** What came of an export. */
export interface Exported {
  /** How many files were written. */
  files: number;
  /** How many there were to write: more than were written where it was stopped, or where some could not be. */
  total: number;
  /** How many folders were written, those with nothing in them among them. */
  folders: number;
  /** The full path of the `references.bib` written, where one was asked for. */
  bib: string | null;
  /** Whether it was stopped before every file was written. What was written stays. */
  stopped: boolean;
  /** What could not be written, one sentence each. */
  problems: string[];
}

/**
 * Writes the files of the selection into the folder `into` (a full path,
 * made where it is not): the folders of the store as folders on disk, every
 * file named by its first reference, `Nagy 1979 - The Best of the
 * Achaeans.pdf`, a second file of one work by that and its own name after a
 * dash, a file with no reference by its own name. Nothing on disk is
 * overwritten: a name that is taken is numbered, `… (2).pdf`. With
 * `withBib`, a `references.bib` of the works is put beside them, naming the
 * files by paths relative to `into`. With a `ticket`, how far it has come
 * is told through `onFilesProgress`, and `filesStop` stops it between files.
 */
export const filesExport = (
  selection: ExportSelection,
  into: string,
  withBib = false,
  ticket?: string,
) => call<Exported>('files_export', { selection, into, withBib, ticket });
