/**
 * A PDF made smaller by its images (the core's `pdf/smaller.rs`; stage 2 of
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`).
 *
 * *Make smaller…* is in the menu of a PDF wherever one stands (`smallerItems`):
 * it opens a dialog with the three choices, and under them what the choices
 * will come to, asked of the core on a few of the PDF's largest images a moment
 * after each change. *Make smaller* makes the new file beside the first, which
 * is not changed; how far it has come is said in the line at the foot of the
 * window with Stop, which the library's long work uses (`dialogs.working`).
 */

import Shrink from '@lucide/svelte/icons/shrink';
import { isBackendError } from '$lib/api/backend';
import {
  filePdfSmaller,
  filePdfSmallerEstimate,
  type SmallerColour,
  type SmallerEstimate,
  type SmallerSettings,
} from '$lib/api/files';
import { ocrStop, onProgress } from '$lib/api/ocr';
import { t } from '$lib/i18n';
import { fileSize } from '$lib/references/format';
import { dialogs } from '$lib/references/references.svelte';
import { library } from '$lib/references/library.svelte';
import { router } from '$lib/state/router.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notify, notifyError, toasts } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import type { Outward } from './outward';
import { files } from '../store.svelte';

export type Resolution = 'asItIs' | '300' | '200' | '150';
export type Quality = 'high' | 'medium' | 'low';

/** What is chosen in the dialog. */
export interface Choices {
  resolution: Resolution;
  quality: Quality;
  colour: SmallerColour;
}

/** What is chosen when the dialog opens: 200 is enough to read, 300 to print. */
export const FIRST_CHOICES: Choices = { resolution: '300', quality: 'medium', colour: 'asItIs' };

/** The quality of the JPEG each choice makes. */
const QUALITY: Record<Quality, number> = { high: 85, medium: 70, low: 50 };

/** How long after a change the estimate is asked for, so that one asked for at each press of a key is not. */
export const ESTIMATE_AFTER_MS = 400;

/** What the core is asked for. */
export function settingsOf(choices: Choices): SmallerSettings {
  return {
    dpi: choices.resolution === 'asItIs' ? null : Number(choices.resolution),
    quality: QUALITY[choices.quality],
    colour: choices.colour,
  };
}

/** Whether these files are one PDF, which can be made smaller. */
export function canMakeSmaller(chosen: readonly Outward[]): boolean {
  return chosen.length === 1 && (chosen[0].extension ?? '').toLowerCase() === 'pdf';
}

/** *Make smaller…* for a PDF, in a menu; nothing for anything else. */
export function smallerItems(chosen: readonly Outward[]): MenuItem[] {
  if (!canMakeSmaller(chosen)) return [];
  const hash = chosen[0].hash;
  return [
    { label: t('files-make-smaller'), icon: Shrink, action: () => void smallerPdf.ask(hash) },
  ];
}

/** What making it smaller is said to come to, under the choices. */
export function sayEstimate(estimate: SmallerEstimate): string {
  if (estimate.images === 0) return t('files-smaller-no-images');
  // As little as a few in a hundred is no saving, and the estimate is not as exact as that.
  if (estimate.about >= estimate.before * 0.97) return t('files-smaller-none');
  return t('files-smaller-about', {
    before: fileSize(estimate.before),
    after: fileSize(estimate.about),
  });
}

/** Where the estimate is: asked for, told, or not to be had. */
export type Estimating =
  | { state: 'trying' }
  | { state: 'told'; estimate: SmallerEstimate }
  | { state: 'failed'; message: string };

class SmallerPdf {
  /** The PDF the dialog is open for. */
  asking = $state<{ hash: string; name: string } | null>(null);
  choices = $state<Choices>({ ...FIRST_CHOICES });
  estimating = $state<Estimating>({ state: 'trying' });
  #timer: ReturnType<typeof setTimeout> | undefined;
  #ticket: string | null = null;

  /**
   * Opens the dialog for the PDF of the library with this hash, once the
   * files are known: it may be asked for from where they have not been read.
   */
  async ask(hash: string) {
    if (dialogs.working) return;
    await files.load();
    const file = files.get(hash);
    if (!file || file.kind !== 'pdf' || !file.exists || dialogs.working) return;
    this.choices = { ...FIRST_CHOICES };
    this.asking = { hash, name: file.name };
    this.#again(0);
  }

  /** Changes what is chosen; what it comes to is asked anew a moment after the last change. */
  choose(change: Partial<Choices>) {
    this.choices = { ...this.choices, ...change };
    this.#again(ESTIMATE_AFTER_MS);
  }

  /** Closes the dialog; what is being asked for is stopped. */
  close() {
    clearTimeout(this.#timer);
    this.#stopAsking();
    this.asking = null;
  }

  #stopAsking() {
    const ticket = this.#ticket;
    this.#ticket = null;
    if (ticket)
      ocrStop(ticket).catch((error) => console.error('the estimate could not be stopped', error));
  }

  #again(wait: number) {
    clearTimeout(this.#timer);
    this.#stopAsking();
    this.estimating = { state: 'trying' };
    this.#timer = setTimeout(() => void this.#estimate(), wait);
  }

  async #estimate() {
    const asked = this.asking;
    if (!asked) return;
    const ticket = newId();
    this.#ticket = ticket;
    try {
      const estimate = await filePdfSmallerEstimate(asked.hash, settingsOf(this.choices), ticket);
      if (this.#ticket === ticket) this.estimating = { state: 'told', estimate };
    } catch (error) {
      // What was stopped is what the choices have gone past.
      if (this.#ticket !== ticket || (isBackendError(error) && error.kind === 'stopped')) return;
      this.estimating = {
        state: 'failed',
        message: isBackendError(error) ? error.message : String(error),
      };
    }
  }

  /**
   * Makes the PDF smaller as it is chosen, and keeps the new file in Files
   * beside it. The message says how much smaller, with *Show*; where nothing
   * could be made smaller, that.
   */
  async make() {
    const asked = this.asking;
    if (!asked || dialogs.working) return;
    const settings = settingsOf(this.choices);
    this.close();
    const { hash, name } = asked;
    const ticket = newId();
    dialogs.working = t('files-smaller-working', { name });
    dialogs.stop = () =>
      void ocrStop(ticket).catch((error) => console.error('could not be stopped', error));
    const stopListening = await onProgress(ticket, (told) => {
      dialogs.working = t('files-smaller-progress', {
        name,
        done: Math.min(told.done + 1, told.total),
        count: told.total,
      });
    });
    try {
      const made = await filePdfSmaller(hash, settings, ticket);
      const file = made.file;
      if (!file) {
        notify(t('files-smaller-nothing', { name }));
        return;
      }
      files.put(file);
      if (file.references.length) void library.reload();
      toasts.show({
        kind: 'ok',
        message: t('files-smaller-made', {
          before: fileSize(made.before),
          after: fileSize(made.after),
        }),
        detail: made.leftAsTheyAre
          ? t('files-smaller-left', { count: made.leftAsTheyAre })
          : undefined,
        action: {
          label: t('common-show'),
          run: () => router.go({ view: 'files', file: file.hash }),
        },
      });
    } catch (error) {
      if (!(isBackendError(error) && error.kind === 'stopped'))
        notifyError(t('files-smaller-failed', { name }), error);
    } finally {
      stopListening();
      dialogs.working = null;
      dialogs.stop = null;
    }
  }
}

export const smallerPdf = new SmallerPdf();
