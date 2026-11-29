/**
 * What a project knows of the files its elements hold (`../files.ts`): a
 * file held, with its source; what was read in it; where it came from.
 * These are methods of `Project`, which takes them in (see there).
 */

import { nowIso, RECORD } from '../origins';
import type { Project } from '../project.svelte';
import { plain } from '../sources';
import type { HeldFile, StoredFile } from '../files';

/** What a file is held with: a file held already keeps when it was taken, and what it says where nothing new is given. */
export interface FileToHold {
  hash: string;
  name: string;
  extension: string;
  madeFrom?: string | null;
  text?: string;
}

export const fileChanges = {
  /** What is known of a file an element holds; none where nothing is. */
  fileOf(this: Project, hash: string): HeldFile | undefined {
    return this.files.get(hash);
  },

  /** Holds a file, with its source. A file held already keeps when it was taken, and its source where none is given. */
  holdFile(this: Project, file: FileToHold, source: string | null) {
    // As it is read: where where things came from stays here, with what is kept of it.
    const before = this.files.get(file.hash);
    this.transact(() =>
      this.yFiles.set(
        file.hash,
        plain({
          name: file.name,
          extension: file.extension,
          source: source ?? before?.source ?? null,
          taken: before?.taken || nowIso(),
          madeFrom: file.madeFrom ?? before?.madeFrom ?? undefined,
          text: file.text ?? before?.text,
        }),
      ),
    );
  },

  /** Gives a file held another source, or none. */
  setFileSource(this: Project, hash: string, source: string | null) {
    const f = this.yFiles.get(hash) as StoredFile | undefined;
    if (!f) return;
    if (source === null && this.whenceHere) this.dropKeptFile(hash, 'source');
    if ((this.files.get(hash)?.source ?? null) === source) return;
    this.transact(() => this.yFiles.set(hash, plain({ ...f, source })));
  },

  /**
   * Keeps what was read in a picture, in the place of what was read before:
   * saved, and not undone. A file the project does not hold yet is held with
   * it, as a picture of the library put in a text is.
   */
  setFileText(
    this: Project,
    hash: string,
    text: string,
    named?: { name: string; extension: string },
  ) {
    const f = this.yFiles.get(hash) as StoredFile | undefined;
    if (f && typeof f === 'object' && f.text === text) return;
    if (!f && !named) return;
    const kept: StoredFile = f
      ? { ...f, text }
      : plain({
          name: named!.name,
          extension: named!.extension,
          source: null,
          taken: nowIso(),
          text,
        });
    this.transact(() => this.yFiles.set(hash, kept), RECORD);
  },

  /** Enters files the texts hold that the project does not know of: with no source, saved and not undone. Gives those entered. */
  enterFiles(
    this: Project,
    found: ReadonlyMap<string, { name: string; extension: string }>,
  ): string[] {
    const fresh = [...found].filter(([hash]) => hash && !this.yFiles.has(hash));
    if (!fresh.length) return [];
    const taken = nowIso();
    this.transact(() => {
      for (const [hash, f] of fresh)
        this.yFiles.set(hash, plain({ name: f.name, extension: f.extension, source: null, taken }));
    }, RECORD);
    return fresh.map(([hash]) => hash);
  },
};
