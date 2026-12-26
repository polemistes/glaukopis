/**
 * What a project knows of the files its elements hold (`../files.ts`): a
 * file held, with its source; what was read in it; where it came from.
 * These are methods of `Project`, which takes them in (see there).
 */

import * as Y from 'yjs';
import { nowIso, RECORD, WHENCE } from '../origins';
import type { Project } from '../project.svelte';
import { plain } from '../sources';
import type { HeldFile, StoredFile } from '../files';
import type { ElementPicture } from './things';
import { isOfPages } from './designs';
import { groundImagesSwapped } from './grounds';
import { HELD_TYPE } from './held-types';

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
    // With what is kept here of where it came from, where that stays here.
    const before = this.fileNow(file.hash);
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
    if ((this.fileNow(hash)?.source ?? null) === source) return;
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

  /**
   * Every figure of the project that shows the picture `from`, and every page and box that has it behind it, shows `to`
   * in its place, by a change that is not undone: a copy of it without what
   * it says of itself, where that does not go to the others. What is known of
   * the file follows it. Gives how many places changed.
   */
  swapPicture(this: Project, from: string, to: ElementPicture): number {
    if (!from || !to.hash || from === to.hash) return 0;
    const figures: Y.XmlElement[] = [];
    for (const n of this.yNodes.values()) {
      const body = n.get('body');
      if (!(body instanceof Y.XmlFragment)) continue;
      for (const found of body.createTreeWalker(
        (e) =>
          e instanceof Y.XmlElement && e.nodeName === 'figure' && e.getAttribute('file') === from,
      ))
        figures.push(found as Y.XmlElement);
    }
    const grounds: [Y.Map<unknown>, string, unknown][] = [];
    const file = { file: to.hash, extension: to.extension, name: to.name };
    for (const n of this.yNodes.values())
      for (const [key, value] of n) {
        if (key !== HELD_TYPE && !isOfPages(key)) continue;
        const swapped = groundImagesSwapped(value, from, file);
        if (swapped !== value) grounds.push([n, key, swapped]);
      }
    if (!figures.length && !grounds.length) return 0;
    const was = this.fileNow(from);
    this.transact(() => {
      if (was)
        this.holdFile(
          {
            hash: to.hash,
            name: to.name,
            extension: to.extension,
            madeFrom: from,
            ...(was.text !== undefined ? { text: was.text } : {}),
          },
          was.source,
        );
      for (const figure of figures) {
        figure.setAttribute('file', to.hash);
        figure.setAttribute('extension', to.extension);
        figure.setAttribute('name', to.name);
      }
      for (const [n, key, value] of grounds) n.set(key, value);
    }, WHENCE);
    return figures.length + grounds.length;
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
