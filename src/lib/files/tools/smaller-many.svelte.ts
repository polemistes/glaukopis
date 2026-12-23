/**
 * Many PDFs made smaller together (record 0158; stage 4 of
 * `docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md`).
 *
 * *Make smaller…* in the menu of several files chosen, or of a folder, opens
 * a window with the three choices of one PDF's dialog, one choice for all,
 * and under them each PDF with what it would come to, its estimate made by
 * the core one file after another and each row filled as it comes. The most
 * to gain stand first; those with little to gain, and those that could not
 * be read, are folded away (`many-pdfs.ts`). A change of a choice stops the
 * estimates and makes them again a moment after the last change. *Make
 * smaller* makes the files ticked one after another, each beside its first,
 * with the line at the foot of the window and Stop; what was made before a
 * stop stays. Nothing is removed (`many-made.ts`).
 */

import Shrink from '@lucide/svelte/icons/shrink';
import { isBackendError } from '$lib/api/backend';
import {
  filesPdfSmaller,
  filesPdfSmallerEstimates,
  filesStop,
  onFilesEach,
  onFilesProgress,
  type FileEach,
  type FileView,
  type MadeSmaller,
  type SmallerEstimate,
} from '$lib/api/files';
import { t } from '$lib/i18n';
import { fileSize } from '$lib/references/format';
import { dialogs } from '$lib/references/references.svelte';
import { library } from '$lib/references/library.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import { tellMade } from './many-made';
import {
  answered,
  answerOf,
  madeOf,
  pdfsOf,
  smallerRows,
  tickedFromStart,
  toMake,
  waitingFor,
  type Fold,
  type ManyFile,
  type SmallerRow,
} from './many-pdfs';
import {
  ESTIMATE_AFTER_MS,
  FIRST_CHOICES,
  settingsOf,
  smallerPdf,
  type Choices,
} from './smaller.svelte';
import { files } from '../store.svelte';

/** *Make smaller…* for several files, where any of them is a PDF that exists; nothing otherwise. */
export function smallerManyItems(chosen: readonly FileView[]): MenuItem[] {
  const pdfs = pdfsOf(chosen);
  if (!pdfs.length) return [];
  const hashes = pdfs.map((f) => f.hash);
  return [
    { label: t('files-make-smaller'), icon: Shrink, action: () => void smallerMany.ask(hashes) },
  ];
}

/** Where the estimates are: going on, at which file; or stopped before the end. */
export interface Going {
  done: number;
  name: string;
}

class SmallerMany {
  /** How many PDFs the window is open for; nothing where it is closed. */
  asking = $state<{ count: number } | null>(null);
  choices = $state<Choices>({ ...FIRST_CHOICES });
  /** The PDFs, each with its estimate as it came. */
  files = $state.raw<ManyFile<SmallerEstimate>[]>([]);
  ticked = $state.raw<ReadonlySet<string>>(new Set());
  unfolded = $state<Record<Fold, boolean>>({ little: false, failed: false });
  /** The estimates going on; nothing where they are not. */
  going = $state<Going | null>(null);
  /** Whether the estimates were stopped before the end, by Stop. */
  stopped = $state(false);
  /** The rows of the list, ordered once for each change of the files or the folds. */
  rows = $derived<SmallerRow[]>(smallerRows(this.files, this.unfolded));

  /** The files whose tick the writer changed: those keep it when the estimates are made again. */
  #touched = new Set<string>();
  #timer: ReturnType<typeof setTimeout> | undefined;
  #ticket: string | null = null;

  /**
   * Opens the window for the PDFs of the library among these hashes, once
   * the files are known; for one PDF, the dialog of one opens as it does.
   */
  async ask(hashes: readonly string[]) {
    if (dialogs.working) return;
    await files.load();
    const pdfs = pdfsOf(hashes.flatMap((h) => files.get(h) ?? []));
    if (!pdfs.length || dialogs.working) return;
    if (pdfs.length === 1) {
      await smallerPdf.ask(pdfs[0].hash);
      return;
    }
    this.choices = { ...FIRST_CHOICES };
    this.files = waitingFor(pdfs);
    this.ticked = new Set();
    this.unfolded = { little: false, failed: false };
    this.#touched = new Set();
    this.stopped = false;
    this.asking = { count: pdfs.length };
    this.#again(0);
  }

  /** Changes what is chosen; the estimates are stopped, and made again a moment after the last change. */
  choose(change: Partial<Choices>) {
    this.choices = { ...this.choices, ...change };
    this.#again(ESTIMATE_AFTER_MS);
  }

  /** Ticks a file, or takes its tick away. */
  toggle(hash: string) {
    const next = new Set(this.ticked);
    if (next.has(hash)) next.delete(hash);
    else next.add(hash);
    this.#touched.add(hash);
    this.ticked = next;
  }

  /** Unfolds a fold, or folds it again. */
  unfold(fold: Fold) {
    this.unfolded = { ...this.unfolded, [fold]: !this.unfolded[fold] };
  }

  /** Stops the estimates going on; those made stay. */
  stop() {
    if (!this.going) return;
    this.#stopAsking();
    this.going = null;
    this.stopped = true;
  }

  /** Closes the window; the estimates going on are stopped. */
  close() {
    clearTimeout(this.#timer);
    this.#stopAsking();
    this.going = null;
    this.asking = null;
  }

  #stopAsking() {
    const ticket = this.#ticket;
    this.#ticket = null;
    if (ticket)
      filesStop(ticket).catch((error) =>
        console.error('the estimates could not be stopped', error),
      );
  }

  #again(wait: number) {
    clearTimeout(this.#timer);
    this.#stopAsking();
    this.stopped = false;
    this.files = waitingFor(this.files);
    this.going = { done: 0, name: '' };
    this.#timer = setTimeout(() => void this.#estimate(), wait);
  }

  /** Puts in what the core told of one file, and ticks it where it gains more than a little. */
  #told(each: FileEach<SmallerEstimate>) {
    const answer = answerOf(each);
    this.files = answered(this.files, each.index, each.hash, answer);
    if (this.#touched.has(each.hash)) return;
    const tick = answer.state === 'told' && tickedFromStart(answer.value);
    if (tick === this.ticked.has(each.hash)) return;
    const next = new Set(this.ticked);
    if (tick) next.add(each.hash);
    else next.delete(each.hash);
    this.ticked = next;
  }

  async #estimate() {
    if (!this.asking) return;
    const ticket = newId();
    this.#ticket = ticket;
    const hashes = this.files.map((f) => f.hash);
    const total = hashes.length;
    const ending = await Promise.all([
      onFilesEach<SmallerEstimate>(ticket, (each) => {
        if (this.#ticket === ticket) this.#told(each);
      }),
      onFilesProgress(ticket, (told) => {
        if (this.#ticket === ticket) this.going = { done: told.done, name: told.name };
      }),
    ]);
    try {
      if (this.#ticket !== ticket) return;
      const answers = await filesPdfSmallerEstimates(hashes, settingsOf(this.choices), ticket);
      if (this.#ticket !== ticket) return;
      // What was told as it came, told again: an answer missed is not lost.
      for (const each of answers) this.#told(each);
      this.#ticket = null;
      this.going = null;
      this.stopped = answers.length < total;
    } catch (error) {
      if (this.#ticket !== ticket || (isBackendError(error) && error.kind === 'stopped')) return;
      this.#ticket = null;
      this.going = null;
      notifyError(t('files-smaller-many-unread'), error);
    } finally {
      for (const end of ending) end();
    }
  }

  /**
   * Makes the files ticked smaller, one after another, each kept beside its
   * first; the message says how many were made and what they come to, with
   * Undo and Show.
   */
  async make() {
    if (!this.asking || dialogs.working) return;
    const hashes = toMake(this.rows, this.ticked);
    if (!hashes.length) return;
    const settings = settingsOf(this.choices);
    this.close();
    const ticket = newId();
    dialogs.working = t('files-smaller-many-working', { count: hashes.length });
    dialogs.stop = () =>
      void filesStop(ticket).catch((error) => console.error('could not be stopped', error));
    const ending = await Promise.all([
      onFilesProgress(ticket, (told) => {
        dialogs.working = t('files-smaller-many-progress', {
          done: Math.min(told.done + 1, told.total),
          count: told.total,
          name: told.name,
        });
      }),
      // Each new file is in Files as soon as it is made.
      onFilesEach<MadeSmaller>(ticket, (each) => {
        if (each.value?.file) files.put(each.value.file);
      }),
    ]);
    try {
      const answers = await filesPdfSmaller(hashes, settings, ticket);
      for (const each of answers) if (each.value?.file) files.put(each.value.file);
      const sum = madeOf(answers, (made) => made.file);
      if (sum.made.some((f) => f.references.length)) void library.reload();
      const detail: string[] = [];
      if (sum.none) detail.push(t('files-smaller-many-left', { count: sum.none }));
      if (sum.failed) detail.push(t('files-smaller-many-not-made', { count: sum.failed }));
      if (answers.length < hashes.length)
        detail.push(t('files-many-stopped', { done: answers.length, count: hashes.length }));
      tellMade({
        made: sum.made,
        fresh: sum.fresh,
        message: t('files-smaller-many-made', {
          count: sum.made.length,
          before: fileSize(sum.before),
          after: fileSize(sum.after),
        }),
        detail,
        nothing: t('files-smaller-many-nothing'),
      });
    } catch (error) {
      notifyError(t('files-smaller-many-failed'), error);
    } finally {
      for (const end of ending) end();
      dialogs.working = null;
      dialogs.stop = null;
    }
  }
}

export const smallerMany = new SmallerMany();
