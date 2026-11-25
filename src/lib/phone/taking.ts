/**
 * A file the page holds, taken into the notebook and made an image snippet on
 * the phone (stage 3 of `docs/plans/an-app-for-android.md`, and the second
 * round of stage 3 of `docs/plans/snippets-and-stacks.md`): a picture chosen
 * in the system's picker, a photograph the phone's camera took. A snippet is
 * a text or an image and nothing else, and a phone has no Files: a file that
 * is no picture is refused, in words. On Android the page is given files and
 * no paths, and every call of the page reaches Rust as one string of JSON,
 * through Java: a photograph of 30 MB in one call is a string of 40 MB three
 * times over, and a file of 50 MB ends the app on a phone with little memory.
 * So a file goes in pieces of half a megabyte, each read when it is its turn,
 * and the page never holds more of it than one.
 */

import {
  notebookTakeDropped,
  notebookTakePiece,
  notebookTakeWhole,
  type NotebookFile,
} from '$lib/api/notebook';
import { raiseForm } from '$lib/editor/form';
import { t } from '$lib/i18n';
import { SNIPPETS_FORM, type Notebook } from '$lib/notebook/model/notebook.svelte';
import type { SnippetImage } from '$lib/notebook/model/types';
import { fileSourceOf, holdTaken } from '$lib/notebook/taking';
import { aboutOf } from '$lib/notebook/whence.svelte';
import { settings, type PhonePhotographs } from '$lib/state/settings.svelte';
import { describeError } from '$lib/ui/toast.svelte';
import { toBase64 } from '$lib/util/base64';
import { fileEnding } from '$lib/util/file-name';
import { newId } from '$lib/util/id';
import { factsOfHead, isPhotograph, madeSmaller } from './smaller';

/** How much of a file goes in one call. */
export const PIECE = 512 * 1024;

/** The most a file may be, in bytes: what the core takes (`inbox::MAX_FILE`), said here so that a file too large is refused before any of it is sent. The core refuses it too. */
export const MOST = 50 * 1024 * 1024;

/**
 * Takes a file into the notebook, piece by piece under one ticket, and then
 * asks for it whole: what the core says of the file, and of the picture that
 * shows it. A file with no name is called `file`. An empty file, and one
 * larger than the core takes, are refused with words before anything is
 * sent; where anything fails, what was sent is thrown away and the failure
 * is passed on.
 */
export async function takeFile(file: File): Promise<NotebookFile> {
  const sent = await sendFile(file);
  return takeSent(sent);
}

/**
 * A picture taken into the notebook as the phone's setting would have it
 * (`smaller.ts`): a photograph made smaller where the setting says so, with
 * what the photograph as it came said of itself, read first from its head,
 * in the place of what the smaller one says, which is nothing but its size.
 * Anything else, and what is not made smaller, is taken as it came.
 */
export async function takePicture(
  file: File,
  setting: PhonePhotographs = settings.value.phonePhotographs,
): Promise<NotebookFile> {
  const facts = setting.smaller && isPhotograph(file) ? await factsOfHead(file) : null;
  const smaller = await madeSmaller(file, setting);
  if (smaller === file) return takeFile(file);
  const got = await takeFile(smaller);
  if (!facts) return got;
  return {
    ...got,
    taken: facts.taken ?? got.taken,
    place: facts.place ?? got.place,
    camera: facts.camera ?? got.camera ?? null,
    turned: facts.turned ?? got.turned ?? null,
  };
}

/** A file sent to the core in pieces and not yet taken in: its ticket, and its name. */
export interface Sent {
  ticket: string;
  name: string;
}

/**
 * Sends a file to the core piece by piece under one ticket, and gives the
 * ticket, to be taken in later (`takeSent`) or thrown away
 * (`notebookTakeDropped`): the camera screen sends each photograph as it is
 * taken, so that the page never holds more than one, and makes snippets of
 * them when it is left. Refused as `takeFile` refuses; where a piece fails,
 * what was sent is thrown away.
 */
export async function sendFile(file: File): Promise<Sent> {
  const name = file.name || 'file';
  if (file.size === 0) throw new Error(name);
  if (file.size > MOST)
    throw new Error(t('phone-file-too-large', { name, most: MOST / (1024 * 1024) }));
  const ticket = newId();
  try {
    for (let at = 0; at < file.size; at += PIECE) {
      const piece = new Uint8Array(await file.slice(at, at + PIECE).arrayBuffer());
      await notebookTakePiece(ticket, name, toBase64(piece));
    }
    return { ticket, name };
  } catch (error) {
    await notebookTakeDropped(ticket).catch(() => {});
    throw error;
  }
}

/** Takes a file that was sent into the notebook: what the core says of it. Where that fails, what was sent is thrown away. */
export async function takeSent(sent: Sent): Promise<NotebookFile> {
  try {
    return await notebookTakeWhole(sent.ticket, sent.name);
  } catch (error) {
    await notebookTakeDropped(sent.ticket).catch(() => {});
    throw error;
  }
}

/** How a picture is ended, where the system says nothing of its kind of file. */
const PICTURE_ENDINGS = new Set([
  'png',
  'jpg',
  'jpeg',
  'jfif',
  'gif',
  'webp',
  'avif',
  'heic',
  'heif',
  'tif',
  'tiff',
  'bmp',
  'svg',
]);

/**
 * Whether a file chosen or photographed is a picture, as far as the system
 * says before any of it is sent: its kind where it gives one, else the ending
 * of its name. The core decides in the end (it shows a picture by a copy and
 * shows nothing of a file that is none); this is to refuse what is plainly
 * no picture without sending it, as a film of 40 MB would be.
 */
export function seemsPicture(file: File): boolean {
  if (file.type) return file.type.startsWith('image/');
  return PICTURE_ENDINGS.has(fileEnding(file.name));
}

/** What a file is said not to be, in words: a phone has no Files to put it in. */
function notAPicture(name: string): string {
  return t('phone-not-a-picture', { name });
}

/** The image an image snippet is: the picture the core shows of a file, and its name. */
function imageOf(taken: NotebookFile): SnippetImage {
  const shown = taken.shown!;
  const image: SnippetImage = {
    hash: shown.hash,
    extension: fileEnding(shown.name),
    name: shown.name,
  };
  if (shown.alt) image.alt = shown.alt;
  return image;
}

/**
 * When a photograph says it was taken, as the notebook keeps a time (*Names*:
 * a photograph stands at the time it was taken); none where it says nothing,
 * and the snippet then stands at the time it is collected. The core gives the
 * time with no zone, which is a time of this phone.
 */
function madeOf(taken: NotebookFile): string | undefined {
  if (!taken.taken) return undefined;
  const at = new Date(taken.taken);
  return Number.isNaN(at.getTime()) ? undefined : at.toISOString();
}

/** What came of the pictures put in: the snippet or the stack to be shown, and the snippets there are. */
export interface MadeOfPictures {
  /** The image snippet, or the stack of them where there are several. */
  unit: string;
  snippets: string[];
}

/**
 * Makes an image snippet of each picture taken in, each with itself as its
 * source and what is known of how it came (`way`: a photograph, or a picture
 * chosen); several at once are one stack, named by the time as a snippet is.
 * They lie where the snippet `beside` lies: in its stack, after it, where it
 * lies in one, else loose in its box; where there is none, in the box
 * given, else the box that receives. A file that shows no picture is left
 * out; none is made where no picture is left. The snippets are one step of
 * undo, the stack the next.
 */
export function makeImages(
  notebook: Notebook,
  taken: readonly NotebookFile[],
  way: 'camera' | 'file',
  beside: string | null = null,
  into: string | null = null,
): MadeOfPictures | null {
  const pictures = taken.filter((file) => file.shown);
  if (!pictures.length) return null;
  const near = beside ? notebook.snippet(beside) : undefined;
  const box = near ? near.box : (into ?? notebook.receiving);
  // The form is said in a change of its own, before the first snippet of the new shape.
  raiseForm(notebook.doc, SNIPPETS_FORM);
  notebook.checkpoint();
  const snippets = notebook.transact(() =>
    pictures.map((file) => {
      const source = notebook.addSource(fileSourceOf(file));
      holdTaken(notebook, file, source);
      return notebook.addImageSnippet(imageOf(file), {
        box,
        made: madeOf(file),
        sources: [source],
        about: aboutOf(way),
      });
    }),
  );
  let unit = snippets[0];
  if (snippets.length > 1) {
    const stack = notebook.stack(snippets);
    if (stack) {
      notebook.renameStack(stack, notebook.newName(new Date()));
      unit = stack;
    }
  }
  const lies = near?.in ? notebook.stacks.get(near.in) : undefined;
  if (near && lies) {
    // After the snippet it was made beside, before the one that follows it.
    const next = lies.snippets[lies.snippets.indexOf(near.id) + 1] ?? null;
    notebook.putInStack([unit], lies.id, next);
  }
  notebook.checkpoint();
  return { unit, snippets };
}

/** What came of files chosen or photographed. */
export interface Added {
  /** What to show of them: an image snippet, or the stack of several; none where none was made. */
  unit: string | null;
  /** How many image snippets were made. */
  count: number;
  /** What could not be taken in, a line each, in words. */
  problems: string[];
}

/**
 * Takes files chosen in the picker or photographed in, in their order, and
 * makes image snippets of the pictures among them (`makeImages`). A file that
 * is no picture is refused in words, before any of it is sent where the
 * system says so, else when the core has taken it and says it shows no
 * picture; a file that cannot be taken is told with the reason. The rest is
 * taken in all the same.
 */
export async function takePictures(
  notebook: Notebook,
  files: readonly File[],
  way: 'camera' | 'file',
  beside: string | null = null,
  into: string | null = null,
): Promise<Added> {
  const problems: string[] = [];
  const taken: NotebookFile[] = [];
  for (const file of files) {
    const name = file.name || 'file';
    if (!seemsPicture(file)) {
      problems.push(notAPicture(name));
      continue;
    }
    try {
      const got = await takePicture(file);
      if (got.shown) taken.push(got);
      else problems.push(notAPicture(name));
    } catch (error) {
      problems.push(describeError(error) ?? name);
    }
  }
  const made = makeImages(notebook, taken, way, beside, into);
  return { unit: made?.unit ?? null, count: made?.snippets.length ?? 0, problems };
}
