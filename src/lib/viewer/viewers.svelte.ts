/**
 * What the window knows of the files its sides show, by
 * the file, however many tabs show it: its facts once they are fetched, or why they
 * could not be. The path over a side reads its name and count of pages here;
 * the side fetches them, as it comes to show the file and again where the
 * list of the files says something else of it than before.
 */

import { SvelteMap } from 'svelte/reactivity';
import { isNotFound } from '$lib/api/backend';
import { filePath } from '$lib/api/files';
import { fileFacts, type FileFacts } from '$lib/api/viewer';

/** Where an image is read from: its file in the library, by its hash and its path. */
export type ImageSource = { file: string; path: string };

export interface Viewed {
  /** The hash of the file. */
  file: string;
  facts: FileFacts | null;
  /** Where its picture is read from, for an image. */
  image: ImageSource | null;
  /** The file is no longer in the library. */
  gone: boolean;
  /** Why the facts could not be fetched, otherwise. */
  failure: unknown;
}

/** The facts of so many files are kept: the files of a few tabs. */
const FILES_KEPT = 12;

class Viewers {
  /** What is known of each file, the one fetched last at the end. */
  #byFile = new SvelteMap<string, Viewed>();
  /** The file each side shows, by the side's key. */
  #sideFile = new SvelteMap<string, string>();
  /** The turn in which each file that is being asked about was asked for last. */
  #asked = new Map<string, number>();
  #turn = 0;

  get(key: string): Viewed | undefined {
    const file = this.#sideFile.get(key);
    return file ? this.#byFile.get(file) : undefined;
  }

  /** Fetches the facts of the file a side shows, a PDF or an image of the library. */
  async fetch(key: string, file: string): Promise<void> {
    if (this.#sideFile.get(key) !== file) this.#sideFile.set(key, file);
    await this.ask(file);
  }

  /**
   * Asks the core what is known of a file, anew: it may have been renamed,
   * removed or taken in again since. What was known of it stands until the
   * answer has come, and after it where the answer is the same.
   */
  async ask(file: string): Promise<void> {
    const known = this.#byFile.get(file);
    // Asked for by another side, and not told yet.
    if (known && !known.facts && !known.gone && !known.failure) return;
    const turn = ++this.#turn;
    this.#asked.set(file, turn);
    const tell = (v: Omit<Viewed, 'file'>) => this.#byFile.set(file, { file, ...v });
    if (!known?.facts && !known?.gone)
      tell({ facts: null, image: null, gone: false, failure: null });
    let next: Omit<Viewed, 'file'> | null = null;
    try {
      const facts = await fileFacts(file);
      const path = facts.picture ? await filePath(file) : null;
      const was = known?.image;
      next = {
        facts: JSON.stringify(known?.facts) === JSON.stringify(facts) ? known!.facts : facts,
        // The same image is not read again.
        image: path === null ? null : was?.path === path ? was : { file, path },
        gone: false,
        failure: null,
      };
    } catch (failure) {
      const gone = isNotFound(failure);
      // One that is shown already, and cannot be read just now, stays: its pages say why themselves.
      if (gone || !known?.facts) next = { facts: null, image: null, gone, failure };
    }
    // Only what was asked for last is told: what it is called may have changed in between.
    if (this.#asked.get(file) !== turn) return;
    this.#asked.delete(file);
    if (next && !(next.facts && next.facts === known?.facts && next.image === known.image))
      tell(next);
    const all = [...this.#byFile.keys()];
    const shown = new Set(this.#sideFile.values());
    for (const old of all.slice(0, Math.max(0, all.length - FILES_KEPT)))
      if (!shown.has(old)) this.#byFile.delete(old);
  }

  forget(key: string) {
    this.#sideFile.delete(key);
  }
}

export const viewers = new Viewers();
