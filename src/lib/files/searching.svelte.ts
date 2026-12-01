/**
 * The search by title of the going-through (record 0156): where the writer
 * ticks the box, the files with no number that answered and no certain work
 * of the library are searched for in words at the services. What it found is
 * kept here, apart from what the session keeps of the files (`proposals` of
 * `store.svelte.ts`), so that it stands only while the box is ticked and is
 * gone the next time the going-through opens.
 */

import { SvelteMap } from 'svelte/reactivity';
import {
  filesIdentify,
  filesStop,
  onFilesProgress,
  type FilesProgress,
  type Proposal,
} from '$lib/api/files';
import { t } from '$lib/i18n';
import { notifyError } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';

/** Whether a file is still to be searched for: no number answered and no work of the library is certain. */
export function stillUnfound(p: Proposal): boolean {
  return !p.lookup && !p.matches.some((m) => m.certainty === 'certain');
}

/** Whether a search gave anything: a work it found, of the library or new. */
export function gaveAnything(p: Proposal): boolean {
  return (
    (p.found?.length ?? 0) > 0 ||
    p.matches.some((m) => m.reasons.includes('searched') || m.reasons.includes('words'))
  );
}

export class TitleSearch {
  /** Whether the box is ticked. */
  on = $state(false);
  running = $state(false);
  stopping = $state(false);
  progress = $state.raw<FilesProgress | null>(null);
  /** What the search gave, by hash: only the files it found anything for. */
  found = new SvelteMap<string, Proposal>();
  #ticket: string | null = null;

  /** The proposal a row shows: what the search gave, while the box is ticked, else what was found out before. */
  proposalOf(hash: string, before: Proposal | undefined): Proposal | undefined {
    return (this.on && this.found.get(hash)) || before;
  }

  /** Ticks the box and searches for these files, one after another; what was found before it is stopped stays. */
  async start(hashes: string[]): Promise<void> {
    this.on = true;
    if (!hashes.length || this.running) return;
    const ticket = newId();
    this.#ticket = ticket;
    this.running = true;
    this.stopping = false;
    this.progress = null;
    const unlisten = await onFilesProgress(ticket, (told) => {
      if (this.#ticket === ticket) this.progress = told;
    });
    try {
      for (const p of await filesIdentify(hashes, true, ticket, true)) {
        if (this.#ticket === ticket && gaveAnything(p)) this.found.set(p.hash, p);
      }
    } catch (error) {
      if (this.#ticket === ticket) notifyError(t('files-going-failed'), error);
    } finally {
      unlisten();
      if (this.#ticket === ticket) {
        this.running = false;
        this.#ticket = null;
      }
    }
  }

  stop(): void {
    if (!this.#ticket) return;
    this.stopping = true;
    filesStop(this.#ticket).catch(() => {});
  }

  /** Unticks the box: the search is stopped, and what it found goes. */
  clear(): void {
    this.stop();
    this.#ticket = null;
    this.running = false;
    this.on = false;
    this.found.clear();
  }
}
