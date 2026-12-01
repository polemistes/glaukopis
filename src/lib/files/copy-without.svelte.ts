/**
 * A copy of a PDF without what is chosen (the core's `pdf/holds.rs` and
 * `pdf/without.rs`; record 0157, stage 2 of
 * `docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md`).
 *
 * *Make a copy without…* stands beside *Make smaller…* in every menu of a PDF
 * (`copyWithoutItems`). It opens a window that lists what the file holds
 * besides its pages, read by the core in a child: each kind with how many and
 * how large, with a box, and the pictures repeated on the pages each as the
 * picture it is. Only what cannot be seen and nobody reads is ticked from the
 * start (the owner's word). At the foot, what the copy comes to. *Make the
 * copy* makes a new file beside the first, which is not changed; how far it has
 * come is said in the line at the foot of the window with Stop
 * (`dialogs.working`), as *Make smaller* says it.
 */

import Eraser from '@lucide/svelte/icons/eraser';
import { isBackendError } from '$lib/api/backend';
import {
  filePdfCopyWithout,
  filePdfHolds,
  filePdfThings,
  type PdfChosen,
  type PdfHeld,
  type PdfHolds,
  type PdfKind,
  type PdfPlace,
  type PdfThings,
} from '$lib/api/files';
import { filePage } from '$lib/api/viewer';
import { ocrStop, onProgress } from '$lib/api/ocr';
import { t } from '$lib/i18n';
import { fileSize } from '$lib/library/format';
import { dialogs } from '$lib/library/references.svelte';
import { library } from '$lib/state/library.svelte';
import { router } from '$lib/state/router.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import type { Outward } from './outward';
import { canMakeSmaller } from './smaller.svelte';
import { files } from './store.svelte';

/** *Make a copy without…* for a PDF, in a menu; nothing for anything else. */
export function copyWithoutItems(chosen: readonly Outward[]): MenuItem[] {
  if (!canMakeSmaller(chosen)) return [];
  const hash = chosen[0].hash;
  return [
    {
      label: t('files-unclutter'),
      icon: Eraser,
      action: () => void copyWithout.ask(hash),
    },
  ];
}

/** The name of a kind, as the window lists it. */
export function kindName(kind: PdfKind): string {
  return t(`files-without-kind-${kind}`);
}

/** How many of a kind there are, in words; nothing where a count says nothing. */
export function sayCount(held: PdfHeld): string {
  if (held.kind === 'about' || held.kind === 'repeated') return '';
  return t(`files-without-count-${held.kind}`, { count: held.count });
}

/** What is chosen in the window: kinds, and the pictures repeated by their keys. */
export interface Choice {
  kinds: PdfKind[];
  pictures: string[];
}

/** What is chosen when the window opens: what is ticked from the start, and no picture. */
export function firstChoice(holds: PdfHolds): Choice {
  return {
    kinds: holds.kinds.filter((h) => h.ticked && h.kind !== 'repeated').map((h) => h.kind),
    pictures: [],
  };
}

/** What the core is asked to make the copy without. */
export function chosenOf(choice: Choice): PdfChosen {
  return {
    kinds: choice.kinds.filter((k) => k !== 'repeated'),
    pictures: [...choice.pictures],
  };
}

/**
 * What the copy comes to, about: the file less what goes whatever is chosen
 * and what is ticked. Never less than a little, as the estimate is not as
 * exact as that.
 */
export function comesTo(holds: PdfHolds, choice: Choice): number {
  const kinds = holds.kinds
    .filter((h) => h.kind !== 'repeated' && choice.kinds.includes(h.kind))
    .reduce((sum, h) => sum + h.bytes, 0);
  const pictures = holds.repeated
    .filter((p) => choice.pictures.includes(p.key))
    .reduce((sum, p) => sum + p.bytes, 0);
  return Math.max(holds.before - holds.always - kinds - pictures, Math.min(holds.before, 1024));
}

/** What is said under the list where it holds: a signature lost, what was filled in lost with the form. */
export function warnings(holds: PdfHolds, choice: Choice): string[] {
  const said: string[] = [];
  if (holds.signed) said.push(t('files-without-signed'));
  if (holds.filled && choice.kinds.includes('forms')) said.push(t('files-without-filled'));
  return said;
}

/** Where the reading is: asked for, told, or not to be had. */
export type Reading =
  { state: 'trying' } | { state: 'told'; holds: PdfHolds } | { state: 'failed'; message: string };

/** What a kind unfolded holds, thing by thing (record 0169): asked for, told, or not to be had. */
export type Unfolded =
  { state: 'trying' } | { state: 'told'; things: PdfThings } | { state: 'failed'; message: string };

/** A page shown beside the list, with a frame where a thing lies on it. */
export interface ShownPage {
  page: number;
  place: PdfPlace | null;
  url: string | null;
  failed: string | null;
}

/** How wide a page is drawn beside the list, in dots. */
const PAGE_WIDTH = 720;

const messageOf = (error: unknown) => (isBackendError(error) ? error.message : String(error));

class CopyWithout {
  /** The PDF the window is open for. */
  asking = $state<{ hash: string; name: string } | null>(null);
  reading = $state<Reading>({ state: 'trying' });
  choice = $state<Choice>({ kinds: [], pictures: [] });
  #ticket: string | null = null;
  /** The kinds unfolded, and what each holds. */
  unfolded = $state<Partial<Record<PdfKind, Unfolded>>>({});
  /** The page shown beside the list, where a thing that lies on one was pressed. */
  shown = $state<ShownPage | null>(null);
  /** The readings of things that go on, by kind, to be stopped when the window closes. */
  #reading = new Map<PdfKind, string>();

  /**
   * Opens the window for the PDF of the library with this hash, once the
   * files are known, and asks what it holds.
   */
  async ask(hash: string) {
    if (dialogs.working) return;
    await files.load();
    const file = files.get(hash);
    if (!file || file.kind !== 'pdf' || !file.exists || dialogs.working) return;
    this.#stopAsking();
    this.#letGo();
    this.asking = { hash, name: file.name };
    this.reading = { state: 'trying' };
    this.choice = { kinds: [], pictures: [] };
    const ticket = newId();
    this.#ticket = ticket;
    try {
      const holds = await filePdfHolds(hash, ticket);
      if (this.#ticket !== ticket) return;
      this.#ticket = null;
      this.reading = { state: 'told', holds };
      this.choice = firstChoice(holds);
    } catch (error) {
      if (this.#ticket !== ticket || (isBackendError(error) && error.kind === 'stopped')) return;
      this.#ticket = null;
      this.reading = {
        state: 'failed',
        message: isBackendError(error) ? error.message : String(error),
      };
    }
  }

  /** Ticks a kind, or takes its tick away. */
  toggle(kind: PdfKind) {
    const kinds = this.choice.kinds.includes(kind)
      ? this.choice.kinds.filter((k) => k !== kind)
      : [...this.choice.kinds, kind];
    this.choice = { ...this.choice, kinds };
  }

  /** Ticks a picture repeated, or takes its tick away. */
  togglePicture(key: string) {
    const pictures = this.choice.pictures.includes(key)
      ? this.choice.pictures.filter((k) => k !== key)
      : [...this.choice.pictures, key];
    this.choice = { ...this.choice, pictures };
  }

  /** Closes the window; a reading that goes on is stopped. */
  close() {
    this.#stopAsking();
    this.#letGo();
    this.asking = null;
  }

  /**
   * Unfolds a kind, asking what it holds thing by thing the first time, or
   * folds it again (record 0169). Read in a process of its own, as the kinds are.
   */
  async unfold(kind: PdfKind) {
    const asked = this.asking;
    if (!asked) return;
    if (this.unfolded[kind]) {
      const { [kind]: _, ...rest } = this.unfolded;
      this.unfolded = rest;
      const ticket = this.#reading.get(kind);
      this.#reading.delete(kind);
      if (ticket) void ocrStop(ticket).catch(() => {});
      return;
    }
    this.unfolded = { ...this.unfolded, [kind]: { state: 'trying' } };
    const ticket = newId();
    this.#reading.set(kind, ticket);
    try {
      const things = await filePdfThings(asked.hash, kind, ticket);
      if (this.#reading.get(kind) !== ticket) return;
      this.unfolded = { ...this.unfolded, [kind]: { state: 'told', things } };
    } catch (error) {
      if (this.#reading.get(kind) !== ticket || (isBackendError(error) && error.kind === 'stopped'))
        return;
      this.unfolded = { ...this.unfolded, [kind]: { state: 'failed', message: messageOf(error) } };
    } finally {
      if (this.#reading.get(kind) === ticket) this.#reading.delete(kind);
    }
  }

  /** Shows the page a thing lies on beside the list, with a frame where it lies; pressed again, hides it. */
  async showPage(page: number, place: PdfPlace | null) {
    const asked = this.asking;
    if (!asked) return;
    const now = this.shown;
    if (now && now.page === page && samePlace(now.place, place)) {
      this.#letGoPage();
      return;
    }
    // The same page is not drawn again for another thing on it.
    if (now?.page === page && now.url) {
      this.shown = { ...now, place };
      return;
    }
    this.#letGoPage();
    this.shown = { page, place, url: null, failed: null };
    try {
      const bytes = await filePage(asked.hash, page, PAGE_WIDTH);
      const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
      if (this.shown?.page !== page || this.asking !== asked) {
        URL.revokeObjectURL(url);
        return;
      }
      this.shown = { ...this.shown, url };
    } catch (error) {
      if (this.shown?.page === page) this.shown = { ...this.shown, failed: messageOf(error) };
    }
  }

  #letGoPage() {
    if (this.shown?.url) URL.revokeObjectURL(this.shown.url);
    this.shown = null;
  }

  /** Lets go of what was unfolded and shown, stopping the readings that go on. */
  #letGo() {
    for (const ticket of this.#reading.values()) void ocrStop(ticket).catch(() => {});
    this.#reading.clear();
    this.unfolded = {};
    this.#letGoPage();
  }

  #stopAsking() {
    const ticket = this.#ticket;
    this.#ticket = null;
    if (ticket)
      ocrStop(ticket).catch((error) => console.error('the reading could not be stopped', error));
  }

  /**
   * Makes the copy without what is chosen, and keeps it in Files beside the
   * PDF. The message says what it came to, with *Show*.
   */
  async make() {
    const asked = this.asking;
    if (!asked || this.reading.state !== 'told' || dialogs.working) return;
    const chosen = chosenOf(this.choice);
    this.close();
    const { hash, name } = asked;
    const ticket = newId();
    dialogs.working = t('files-without-working', { name });
    dialogs.stop = () =>
      void ocrStop(ticket).catch((error) => console.error('could not be stopped', error));
    const stopListening = await onProgress(ticket, (told) => {
      dialogs.working = t('files-without-progress', {
        name,
        done: Math.min(told.done + 1, told.total),
        count: told.total,
      });
    });
    try {
      const copied = await filePdfCopyWithout(hash, chosen, ticket);
      const file = copied.file;
      files.put(file);
      if (file.references.length) void library.reload();
      toasts.show({
        kind: 'ok',
        message: t('files-without-made', {
          before: fileSize(copied.before),
          after: fileSize(copied.after),
        }),
        action: {
          label: t('common-show'),
          run: () => router.go({ view: 'files', file: file.hash }),
        },
      });
    } catch (error) {
      if (!(isBackendError(error) && error.kind === 'stopped'))
        notifyError(t('files-without-failed', { name }), error);
    } finally {
      stopListening();
      dialogs.working = null;
      dialogs.stop = null;
    }
  }
}

const samePlace = (a: PdfPlace | null, b: PdfPlace | null) =>
  a === b ||
  (!!a &&
    !!b &&
    a.left === b.left &&
    a.top === b.top &&
    a.width === b.width &&
    a.height === b.height);

export const copyWithout = new CopyWithout();
