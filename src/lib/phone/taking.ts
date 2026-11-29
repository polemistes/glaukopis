/**
 * A file the page holds, sent to the core of the app that collects (stage 3
 * of `docs/plans/an-app-for-android.md`; stage 6 of
 * `docs/plans/a-general-writing-program.md`): a picture or a file chosen in
 * the system's picker, a photograph the phone's camera took. On Android the
 * page is given files and no paths, and every call of the page reaches Rust
 * as one string of JSON, through Java: a photograph of 30 MB in one call is
 * a string of 40 MB three times over, and a file of 50 MB ends the app on a
 * phone with little memory. So a file goes in pieces of half a megabyte,
 * each read when it is its turn, and the page never holds more of it than
 * one; then the files sent are taken in as one thing collected
 * (`collectedTake`), where a photograph is made smaller as the setting says.
 */

import { collectedTake } from '$lib/api/collected';
import { notebookTakeDropped, notebookTakePiece } from '$lib/api/notebook';
import { t } from '$lib/i18n';
import { toBase64 } from '$lib/util/base64';
import { newId } from '$lib/util/id';

/** How much of a file goes in one call. */
export const PIECE = 512 * 1024;

/** The most a file may be, in bytes: what the core takes (`inbox::MAX_FILE`), said here so that a file too large is refused before any of it is sent. The core refuses it too. */
export const MOST = 50 * 1024 * 1024;

/** A file sent to the core in pieces and not yet taken in: its ticket, and its name. */
export interface Sent {
  ticket: string;
  name: string;
}

/**
 * Sends a file to the core piece by piece under one ticket, and gives the
 * ticket, to be taken in later (`collectedTake`) or thrown away
 * (`notebookTakeDropped`): the camera screen sends each photograph as it is
 * taken, so that the page never holds more than one. An empty file, and one
 * larger than the core takes, are refused with words before anything is
 * sent; where a piece fails, what was sent is thrown away.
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

/**
 * Collects files: each sent, and all that went taken in as one thing.
 * Gives its id, and the names of what could not be sent with why; none
 * where nothing went.
 */
export async function collectFiles(
  files: File[],
  camera = false,
): Promise<{ id: string | null; failed: string[] }> {
  const sent: Sent[] = [];
  const failed: string[] = [];
  for (const file of files) {
    try {
      sent.push(await sendFile(file));
    } catch (error) {
      failed.push(error instanceof Error ? error.message : String(error));
    }
  }
  if (!sent.length) return { id: null, failed };
  return { id: await collectedTake(sent, camera), failed };
}
