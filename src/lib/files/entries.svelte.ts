/**
 * The references of the files as the usual reference style writes them in a
 * bibliography, for the column Reference of the list of files (record
 * 0168): the style of the plain document, with the writer's changes of it,
 * in the language new texts are given, as references are copied (record
 * 0090).
 *
 * Writing goes through Pandoc with the library held, one call at a time, so
 * entries are asked only for the lines drawn, in small batches, after the
 * list has rested a moment, and kept: by the work's id, with when the work
 * was last changed, so that a work changed is asked anew. When the style or
 * the language is not what the entries were written in, they are forgotten.
 */

import { SvelteMap } from 'svelte/reactivity';
import { styleEntries, type ExportReference } from '$lib/api/documents';
import { newTextLanguage } from '$lib/i18n';
import { entriesApart, type Written } from '$lib/library/written';
import { documents } from '$lib/document/documents.svelte';

/** A work of the library, by its id alone. */
const byId = (id: string): ExportReference => ({ id, key: '', type: '', fields: {}, names: {} });

/** A work whose entry is wanted: its id, and when it was last changed. */
export interface Wanted {
  id: string;
  modified: string;
}

interface Kept {
  written: Written | null;
  modified: string;
}

/** How many works one call writes, and how long the list rests before it is asked. */
const BATCH = 20;
const REST = 250;

class Entries {
  #kept = new SvelteMap<string, Kept>();
  /** The style and the language the kept entries were written in. */
  #in = '';
  #waiting = new Map<string, string>();
  #timer: ReturnType<typeof setTimeout> | undefined;
  #running = false;

  /** A work's entry, where it has been written; null where the style wrote nothing of it; undefined where not yet. */
  of(id: string, modified: string): Written | null | undefined {
    const kept = this.#kept.get(id);
    return kept && kept.modified === modified ? kept.written : undefined;
  }

  /** Asks for the entries of these works that are not kept, once the list has rested. */
  want(works: readonly Wanted[]) {
    for (const w of works) {
      const kept = this.#kept.get(w.id);
      if (!kept || kept.modified !== w.modified) this.#waiting.set(w.id, w.modified);
    }
    if (!this.#waiting.size) return;
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => void this.#run(), REST);
  }

  async #run() {
    if (this.#running) return;
    this.#running = true;
    try {
      const style = await documents.plainStyle();
      const language = newTextLanguage();
      if (`${style}\n${language}` !== this.#in) {
        this.#in = `${style}\n${language}`;
        this.#kept.clear();
      }
      while (this.#waiting.size) {
        const batch = [...this.#waiting].slice(0, BATCH);
        for (const [id] of batch) this.#waiting.delete(id);
        const ids = batch.map(([id]) => id);
        try {
          const { html, keys } = await styleEntries(style, ids.map(byId), language);
          const apart = entriesApart(html, keys);
          for (const [id, modified] of batch)
            this.#kept.set(id, { written: apart.get(id) ?? null, modified });
        } catch (error) {
          // Not written: the short form stands, and they are not asked again until changed.
          console.warn('the entries of references could not be written', error);
          for (const [id, modified] of batch) this.#kept.set(id, { written: null, modified });
        }
      }
    } finally {
      this.#running = false;
    }
  }
}

export const entries = new Entries();
