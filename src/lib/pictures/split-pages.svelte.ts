/**
 * The images of a stack split together (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stage 5; record
 * 0137; and straightened, stage 7, record 0138): *Split the pages…* in the menu of a stack of
 * pictures begins it (the plan of the surface anew, part 6: of a stack alone). First the core looks for the fold of each image, one
 * after another in a process of its own, said in the line at the foot of
 * the window with Stop (a run that is stopped here ends all of it). Then the
 * view (`SplitPagesView.svelte`) shows every image small with its fold drawn
 * on it, for the writer to put right; and **Split** has the core cut the
 * images that are to be split, one after another, said in the same line
 * (stopped, it keeps nothing, and the view stays as it was), and makes a
 * new stack of what came of it beside the old, which is not touched
 * (`stackOfPages`).
 *
 * What the writer sets for all, the order of the pages, what is cut away and
 * whether each page is straightened by the angle found for it, is here with the cards. The view shows this state and changes it.
 */

import { isBackendError } from '$lib/api/backend';
import { ocrStop, onProgress } from '$lib/api/ocr';
import { type ImageFold, notebookImageFolds, notebookSplitImages } from '$lib/api/splitting';
import { t } from '$lib/i18n';
import { dialogs } from '$lib/library/references.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import { CUTS, type CutName, clampedAngle, clampedLine } from '$lib/viewer/editing';
import { isUnlisted } from '$lib/project/elsewhere';
import type { Project } from '$lib/project/model/project.svelte';
import { isGroup, nameOf, pixelPicturesIn } from './elements';
import { intoLibraryOf } from './library';
import { showMade } from './show';
import {
  afterOfSplit,
  cardOf,
  newStackName,
  placeAlike,
  splitCount,
  stackOfPages,
  toSplit,
  unsureCount,
  type SplitCard,
} from './split-pages';

/** What the writer has in front of them while the images are split together. */
export interface Splitting {
  /** What the pages are of: the stack's name; none where the images were selected without a stack. */
  name: string | null;
  /** The tree the pictures are in. */
  project: Project;
  /** What was selected: a group, or pictures. */
  ids: string[];
  /** What the new group is made after. */
  after: string;
  /** What the new stack is called. */
  stackName: string;
  /** Looking for the folds; choosing; the core splitting. */
  phase: 'looking' | 'choosing' | 'splitting';
  /** How far the core has come, of how many images. */
  done: number;
  count: number;
  /** The images, in the order they are read. */
  cards: SplitCard[];
  /** Whether the page at the left comes first. */
  leftFirst: boolean;
  /** What is cut away on each side of every line. */
  cut: CutName;
  /** Whether each image is straightened by the angle found for it. */
  straighten: boolean;
  /** The image shown large, by its snippet's id; none for all of them small. */
  large: string | null;
}

class SplitPages {
  now = $state<Splitting | null>(null);
  #ticket: string | null = null;

  /** Whether the pages are being split: no other run of the same kind begins. */
  get busy(): boolean {
    return this.now !== null;
  }

  /** How many of the images are to be split. */
  get splitCount(): number {
    return this.now ? splitCount(this.now.cards) : 0;
  }

  /** How many of those are marked as not sure. */
  get unsureCount(): number {
    return this.now ? unsureCount(this.now.cards) : 0;
  }

  /**
   * Begins: the folds of the images of what is selected are looked for. Where
   * that is stopped, or fails, nothing is begun.
   */
  async ask(project: Project, ids: readonly string[]) {
    if (this.now || dialogs.working) return;
    const snippets = pixelPicturesIn(project, ids);
    const after = afterOfSplit(project, ids, snippets);
    if (!snippets.length || !after) return;
    const name = ids.length === 1 && isGroup(project, ids[0]) ? nameOf(project, ids[0]) : null;
    this.now = {
      project,
      name,
      ids: [...ids],
      after,
      stackName: newStackName(project, ids),
      phase: 'looking',
      done: 0,
      count: snippets.length,
      cards: [],
      leftFirst: true,
      cut: 'none',
      straighten: true,
      large: null,
    };
    // As the state holds it, which is not the object it was made of: what is compared and changed is this.
    const now = this.now!;
    const found = await this.#run(now, (ticket) =>
      notebookImageFolds([...new Set(snippets.map((s) => s.picture!.hash))], ticket),
    );
    if (!found) {
      // Stopped, or failed: nothing is begun.
      if (this.now === now) this.now = null;
      return;
    }
    if (this.now !== now) return;
    const byHash = new Map<string, ImageFold>(found.map((f) => [f.hash, f]));
    now.cards = snippets.map((s) => cardOf(s, byHash.get(s.picture!.hash)));
    now.phase = 'choosing';
  }

  /** The line at the foot of the window and the run of a command of the core, with Stop; nothing where it was stopped or failed. */
  async #run<T>(now: Splitting, command: (ticket: string) => Promise<T>): Promise<T | null> {
    const ticket = newId();
    this.#ticket = ticket;
    const words = now.phase === 'looking' ? 'notebook-split-looking' : 'notebook-split-working';
    const where = () => ({
      name: now.name ?? t('notebook-split-selected'),
      done: Math.min(now.done + 1, now.count),
      count: now.count,
    });
    now.done = 0;
    dialogs.working = t(words, where());
    dialogs.stop = () => this.stop();
    const stopListening = await onProgress(ticket, (told) => {
      now.done = Math.min(told.done, now.count);
      dialogs.working = t(words, where());
    });
    try {
      return await command(ticket);
    } catch (error) {
      if (!(isBackendError(error) && error.kind === 'stopped'))
        notifyError(
          t('notebook-split-failed', { name: now.name ?? t('notebook-split-selected') }),
          error,
        );
      return null;
    } finally {
      stopListening();
      dialogs.working = null;
      dialogs.stop = null;
      this.#ticket = null;
    }
  }

  /** Stops the run that goes on: the folds being looked for, or the images being split. */
  stop() {
    const ticket = this.#ticket;
    if (ticket) ocrStop(ticket).catch((error) => console.error('could not be stopped', error));
  }

  /** Leaves it: stops a run that goes on, and puts the view away; nothing is made. */
  cancel() {
    const now = this.now;
    if (!now) return;
    if (now.phase === 'choosing') {
      this.now = null;
      return;
    }
    // A run that is looking for folds ends all of it; one that is splitting leaves the view as it was.
    if (now.phase === 'looking') this.now = null;
    this.stop();
  }

  /**
   * Splits the images that are to be split, one after another, and makes the
   * new stack of what came of it beside the old; one step of undo. The
   * message says how many pages it holds, with *Show*, and how many images
   * could not be split and lie in it whole. Stopped, nothing is kept and the
   * view is as it was.
   */
  async split() {
    const now = this.now;
    if (!now || now.phase !== 'choosing' || !splitCount(now.cards) || dialogs.working) return;
    now.phase = 'splitting';
    now.large = null;
    const asked = $state.snapshot(now.cards);
    const straighten = now.straighten;
    // How far it has come is told of the images the core is asked to make something of.
    const items = toSplit(asked, straighten);
    now.count = items.length;
    const results = await this.#run(now, (ticket) =>
      notebookSplitImages(items, now.leftFirst, CUTS[now.cut], ticket),
    );
    if (this.now !== now) return;
    now.phase = 'choosing';
    if (!results) return;
    const project = now.project;
    await intoLibraryOf(
      project,
      results.flatMap((r) =>
        [...(r.halves ?? []), ...(r.straightened ? [r.straightened] : [])].map((f) => f.hash),
      ),
    );
    if (project.closed || this.now !== now) return;
    const made = stackOfPages(project, asked, results, {
      name: now.stackName,
      after: now.after,
      straighten,
    });
    this.now = null;
    if (!made) {
      notifyError(t('notebook-split-failed', { name: now.name ?? t('notebook-split-selected') }));
      return;
    }
    // Pictures that could not be split are said in a line of their own, and the message stays until it is dismissed.
    toasts.show(
      {
        kind: 'ok',
        message: t(isUnlisted(project) ? 'notebook-split-made' : 'pictures-split-made', {
          count: made.count,
        }),
        more: made.whole ? [t('notebook-split-left-whole', { count: made.whole })] : undefined,
        action: { label: t('common-show'), run: () => showMade(project, made.stack) },
      },
      made.whole ? 0 : undefined,
    );
  }

  /** The card of a snippet. */
  card(id: string): SplitCard | undefined {
    return this.now?.cards.find((c) => c.id === id);
  }

  /** An image is to be split, or is not: a press on the mark in its corner. */
  toggle(card: SplitCard) {
    if (this.now?.phase !== 'choosing') return;
    card.split = !card.split;
  }

  /** The line of an image put where the writer drags it: it is no longer marked as not sure. */
  place(card: SplitCard, at: number) {
    if (this.now?.phase !== 'choosing') return;
    card.at = clampedLine(at);
    card.unsure = false;
  }

  /** *Same place for all*: the line of every image that is to be split put at the median of the folds found among them. */
  placeAlike() {
    if (this.now?.phase === 'choosing') placeAlike(this.now.cards);
  }

  setLeftFirst(leftFirst: boolean) {
    if (this.now?.phase === 'choosing') this.now.leftFirst = leftFirst;
  }

  setCut(cut: CutName) {
    if (this.now?.phase === 'choosing') this.now.cut = cut;
  }

  /** *Straighten each page*: the angle found for each image is used, or is not. */
  setStraighten(on: boolean) {
    if (this.now?.phase === 'choosing') this.now.straighten = on;
  }

  /** An image's angle put by hand, in tenths of a degree: used whether the pages are straightened by the angles found or not. */
  setAngle(card: SplitCard, angle: number) {
    if (this.now?.phase === 'choosing') card.own = clampedAngle(angle);
  }

  /** Shows an image large, to put its line exactly; none for all small again. */
  showLarge(id: string | null) {
    if (this.now?.phase === 'choosing') this.now.large = id;
  }

  /** The image shown large becomes the one before it or after it. */
  stepLarge(by: 1 | -1) {
    const now = this.now;
    if (!now?.large) return;
    const at = now.cards.findIndex((c) => c.id === now.large);
    const next = now.cards[at + by];
    if (next) now.large = next.id;
  }
}

export const splitPages = new SplitPages();
