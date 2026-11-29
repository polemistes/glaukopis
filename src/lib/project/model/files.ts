/**
 * What a project knows of the files its elements hold (stage 8 of
 * `docs/plans/a-general-writing-program.md`): each kept once in the map
 * `files` of the document, by its hash, with what it is called, the source it
 * came from, when it was taken in, the file it was made from, and the words
 * read in it. Snippets kept this first, for its snippets; any project keeps
 * it now, so that a picture of any element can be read and keep what was
 * read. The changes are `changing/files.ts`.
 */

import { str } from './origins';

export interface HeldFile {
  hash: string;
  name: string;
  extension: string;
  source: string | null;
  taken: string;
  /**
   * Of a copy made to be shown in a figure (turned upright, or made into
   * PNG), or made from another by an edit or a split, the file it was made
   * from.
   */
  madeFrom?: string;
  /** Of an image, the words read in it by the reading of text, as plain text, where it has been read. */
  text?: string;
}

/** What a file is kept as: without its hash, which names it. */
export type StoredFile = Omit<HeldFile, 'hash'>;

/** A file as the document keeps it, read; none where it is not one. */
export function heldFileOf(hash: string, value: unknown): HeldFile | null {
  if (!hash || !value || typeof value !== 'object') return null;
  const f = value as Record<string, unknown>;
  return {
    hash,
    name: str(f.name),
    extension: str(f.extension),
    source: typeof f.source === 'string' && f.source ? f.source : null,
    taken: str(f.taken),
    ...(typeof f.madeFrom === 'string' && f.madeFrom ? { madeFrom: f.madeFrom } : {}),
    ...(typeof f.text === 'string' ? { text: f.text } : {}),
  };
}
