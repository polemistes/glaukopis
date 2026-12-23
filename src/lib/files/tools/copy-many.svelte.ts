/**
 * Copies of many PDFs without what is chosen (record 0158; stage 4 of
 * `docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md`).
 *
 * *Make a copy without…* in the menu of several files chosen, or of a folder,
 * opens the window of one PDF for many: what each file holds is read by the
 * core one after another, with how far it has come and Stop; the kinds are
 * summed over the files, one box for each kind for all of them, ticked from
 * the start as for one (only what cannot be seen); the pictures repeated are
 * shown file by file, each with its box (`many-pdfs.ts`). *Make the copies*
 * makes a copy of each file that holds something chosen, one after another,
 * each beside its first; nothing is removed (`many-made.ts`).
 */

import Eraser from '@lucide/svelte/icons/eraser';
import { isBackendError } from '$lib/api/backend';
import {
  filesPdfCopyWithout,
  filesPdfHolds,
  filesStop,
  onFilesEach,
  onFilesProgress,
  type CopiedWithout,
  type FileEach,
  type FileView,
  type PdfHolds,
  type PdfKind,
} from '$lib/api/files';
import { t } from '$lib/i18n';
import { fileSize } from '$lib/references/format';
import { dialogs } from '$lib/references/references.svelte';
import { library } from '$lib/references/library.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import { copyWithout } from './copy-without.svelte';
import { tellMade } from './many-made';
import {
  answered,
  answerOf,
  madeOf,
  pdfsOf,
  toCopy,
  waitingFor,
  type ManyChoice,
  type ManyFile,
} from './many-pdfs';
import type { Going } from './smaller-many.svelte';
import { files } from '../store.svelte';

/** *Unclutter files…* for several files, where any of them is a PDF that exists, *Unclutter file…* where one is; nothing otherwise. */
export function copyManyItems(chosen: readonly FileView[]): MenuItem[] {
  const pdfs = pdfsOf(chosen);
  if (!pdfs.length) return [];
  const hashes = pdfs.map((f) => f.hash);
  return [
    {
      label: pdfs.length === 1 ? t('files-unclutter') : t('files-unclutter-many'),
      icon: Eraser,
      action: () => void copyMany.ask(hashes),
    },
  ];
}

class CopyMany {
  /** How many PDFs the window is open for; nothing where it is closed. */
  asking = $state<{ count: number } | null>(null);
  /** The PDFs, each with what it holds as it came. */
  files = $state.raw<ManyFile<PdfHolds>[]>([]);
  choice = $state.raw<ManyChoice>({ kinds: [], pictures: {} });
  /** Whether all the files with pictures repeated are shown, and those that could not be read. */
  unfolded = $state({ pictures: false, failed: false });
  going = $state<Going | null>(null);
  stopped = $state(false);

  /** The kinds whose tick the writer changed: a file read later does not tick them again. */
  #touched = new Set<PdfKind>();
  #ticket: string | null = null;

  /**
   * Opens the window for the PDFs of the library among these hashes, once
   * the files are known, and reads what each holds; for one PDF, the window
   * of one opens as it does.
   */
  async ask(hashes: readonly string[]) {
    if (dialogs.working) return;
    await files.load();
    const pdfs = pdfsOf(hashes.flatMap((h) => files.get(h) ?? []));
    if (!pdfs.length || dialogs.working) return;
    if (pdfs.length === 1) {
      await copyWithout.ask(pdfs[0].hash);
      return;
    }
    this.#stopAsking();
    this.files = waitingFor(pdfs);
    this.choice = { kinds: [], pictures: {} };
    this.unfolded = { pictures: false, failed: false };
    this.#touched = new Set();
    this.stopped = false;
    this.asking = { count: pdfs.length };
    await this.#read();
  }

  /** Ticks a kind for all the files, or takes its tick away. */
  toggle(kind: PdfKind) {
    this.#touched.add(kind);
    const kinds = this.choice.kinds.includes(kind)
      ? this.choice.kinds.filter((k) => k !== kind)
      : [...this.choice.kinds, kind];
    this.choice = { ...this.choice, kinds };
  }

  /** Ticks a picture repeated of one file, or takes its tick away. */
  togglePicture(hash: string, key: string) {
    const now = this.choice.pictures[hash] ?? [];
    const next = now.includes(key) ? now.filter((k) => k !== key) : [...now, key];
    this.choice = { ...this.choice, pictures: { ...this.choice.pictures, [hash]: next } };
  }

  unfold(which: 'pictures' | 'failed') {
    this.unfolded = { ...this.unfolded, [which]: !this.unfolded[which] };
  }

  /** Stops the reading going on; what was read stays. */
  stop() {
    if (!this.going) return;
    this.#stopAsking();
    this.going = null;
    this.stopped = true;
  }

  close() {
    this.#stopAsking();
    this.going = null;
    this.asking = null;
  }

  #stopAsking() {
    const ticket = this.#ticket;
    this.#ticket = null;
    if (ticket)
      filesStop(ticket).catch((error) => console.error('the reading could not be stopped', error));
  }

  /** Puts in what the core told of one file, and ticks what is ticked from the start that it brings. */
  #told(each: FileEach<PdfHolds>) {
    const answer = answerOf(each);
    this.files = answered(this.files, each.index, each.hash, answer);
    if (answer.state !== 'told') return;
    const fresh = answer.value.kinds
      .filter((h) => h.ticked && h.kind !== 'repeated')
      .map((h) => h.kind)
      .filter((k) => !this.#touched.has(k) && !this.choice.kinds.includes(k));
    if (fresh.length) this.choice = { ...this.choice, kinds: [...this.choice.kinds, ...fresh] };
  }

  async #read() {
    const ticket = newId();
    this.#ticket = ticket;
    const hashes = this.files.map((f) => f.hash);
    this.going = { done: 0, name: '' };
    const ending = await Promise.all([
      onFilesEach<PdfHolds>(ticket, (each) => {
        if (this.#ticket === ticket) this.#told(each);
      }),
      onFilesProgress(ticket, (told) => {
        if (this.#ticket === ticket) this.going = { done: told.done, name: told.name };
      }),
    ]);
    try {
      if (this.#ticket !== ticket) return;
      const answers = await filesPdfHolds(hashes, ticket);
      if (this.#ticket !== ticket) return;
      for (const each of answers) this.#told(each);
      this.#ticket = null;
      this.going = null;
      this.stopped = answers.length < hashes.length;
    } catch (error) {
      if (this.#ticket !== ticket || (isBackendError(error) && error.kind === 'stopped')) return;
      this.#ticket = null;
      this.going = null;
      notifyError(t('files-without-many-unread'), error);
    } finally {
      for (const end of ending) end();
    }
  }

  /**
   * Makes a copy of each file that holds something chosen, one after
   * another, each kept beside its first; the message says how many were made
   * and what they come to, with Undo and Show.
   */
  async make() {
    if (!this.asking || this.going || dialogs.working) return;
    const chosen = toCopy(this.files, this.choice);
    if (!chosen.length) return;
    this.close();
    const ticket = newId();
    dialogs.working = t('files-without-many-working', { count: chosen.length });
    dialogs.stop = () =>
      void filesStop(ticket).catch((error) => console.error('could not be stopped', error));
    const ending = await Promise.all([
      onFilesProgress(ticket, (told) => {
        dialogs.working = t('files-without-many-progress', {
          done: Math.min(told.done + 1, told.total),
          count: told.total,
          name: told.name,
        });
      }),
      onFilesEach<CopiedWithout>(ticket, (each) => {
        if (each.value) files.put(each.value.file);
      }),
    ]);
    try {
      const answers = await filesPdfCopyWithout(chosen, ticket);
      for (const each of answers) if (each.value) files.put(each.value.file);
      const sum = madeOf(answers, (copied) => copied.file);
      if (sum.made.some((f) => f.references.length)) void library.reload();
      const detail: string[] = [];
      if (sum.failed) detail.push(t('files-without-many-not-made', { count: sum.failed }));
      if (answers.length < chosen.length)
        detail.push(t('files-many-stopped', { done: answers.length, count: chosen.length }));
      tellMade({
        made: sum.made,
        fresh: sum.fresh,
        message: t('files-without-many-made', {
          count: sum.made.length,
          before: fileSize(sum.before),
          after: fileSize(sum.after),
        }),
        detail,
        nothing: t('files-without-many-nothing'),
      });
    } catch (error) {
      notifyError(t('files-without-many-failed'), error);
    } finally {
      for (const end of ending) end();
      dialogs.working = null;
      dialogs.stop = null;
    }
  }
}

export const copyMany = new CopyMany();
