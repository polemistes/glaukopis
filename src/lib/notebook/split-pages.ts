/**
 * The images of a stack split together (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stage 5):
 * what is decided of each image before the core cuts them, and the new stack
 * made of what the core made. The view is `SplitPagesView.svelte`; what
 * goes on, with the line at the foot of the window, is
 * `split-pages.svelte.ts`.
 *
 * Each image is a card: wider than high it is to be split, higher than wide
 * it is not (a cover, a single page); the line stands where the core found
 * the fold, and where it was not sure the card is marked, so that the eye
 * goes there first. The line is the writer's to move; a card whose line has
 * been put by hand, or all of them by *Same place for all*, is no longer
 * marked.
 */

import type { Fold } from '$lib/api/files';
import type { ImageFold, ImageSplit, ImageToSplit } from '$lib/api/splitting';
import { t } from '$lib/i18n';
import { clampedLine } from '$lib/viewer/editing';
import { FIRST_BOX } from './model/boxes';
import type { Notebook } from './model/notebook.svelte';
import type { SnippetRecord } from './model/types';
import { CARD_GAP, CARD_WIDTH } from './model/places';
import { stackName } from './page.svelte';
import { snippetsIn } from './reading.svelte';
import { addHalf, halfNames } from './splitting';

/** An image of a stack, as the view shows it. */
export interface SplitCard {
  /** The snippet, by its id. */
  id: string;
  /** Its image, by the hash of its file, and the ending of it. */
  hash: string;
  extension: string;
  /** What it is called. */
  name: string;
  /** How large the image is, upright, as it is shown; none where it could not be looked into. */
  width: number | null;
  height: number | null;
  /** What the core found of its fold; none where it could not be looked into. */
  fold: Fold | null;
  /** Whether it is to be split. */
  split: boolean;
  /** Where its line stands, as a fraction of its width. */
  at: number;
  /** Whether the finding was not sure and the writer has not put the line since. */
  unsure: boolean;
}

/** The image snippets among these snippets and stacks, at every depth, in the order they are read: those of pixels, no drawing. */
export function splittableIn(notebook: Notebook, ids: readonly string[]): SnippetRecord[] {
  return snippetsIn(notebook, ids).filter(
    (s) => s.kind === 'image' && !!s.image && s.image.extension.toLowerCase() !== 'svg',
  );
}

/**
 * The card of an image, once the core has looked into it: to be split where
 * it is wider than high, and not where it is higher than wide or as high,
 * or could not be looked into; its line where the fold was found, in the
 * middle where it was not; marked where it is to be split and the finding
 * was not sure.
 */
export function cardOf(snippet: SnippetRecord, found: ImageFold | undefined): SplitCard {
  const image = snippet.image!;
  const width = found?.width ?? null;
  const height = found?.height ?? null;
  const fold = found?.fold ?? null;
  const split = width !== null && height !== null && width > height;
  return {
    id: snippet.id,
    hash: image.hash,
    extension: image.extension,
    name: snippet.name,
    width,
    height,
    fold,
    split,
    at: clampedLine(fold?.at ?? 0.5),
    unsure: split && !fold?.sure,
  };
}

/** How many of the cards are to be split. */
export function splitCount(cards: readonly SplitCard[]): number {
  return cards.filter((c) => c.split).length;
}

/** How many of the cards to be split are marked as not sure. */
export function unsureCount(cards: readonly SplitCard[]): number {
  return cards.filter((c) => c.split && c.unsure).length;
}

/** The middle of a list of numbers: the middle one, or the mean of the two in the middle. */
function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Where the line stands in most of them: the median of the folds that were
 * found among those to be split (those whose finding was sure), else of the
 * places of all those to be split, else the middle.
 */
export function commonPlace(cards: readonly SplitCard[]): number {
  const found = cards.filter((c) => c.split && c.fold?.sure).map((c) => c.at);
  const all = cards.filter((c) => c.split).map((c) => c.at);
  const values = found.length ? found : all;
  return values.length ? clampedLine(Math.round(median(values) * 10000) / 10000) : 0.5;
}

/**
 * Puts the line of every card that is to be split at the median of the folds
 * found among them. Those that were marked as not sure are not: the writer
 * has said where the lines stand. Gives the place.
 */
export function placeAlike(cards: SplitCard[]): number {
  const at = commonPlace(cards);
  for (const card of cards)
    if (card.split) {
      card.at = at;
      card.unsure = false;
    }
  return at;
}

/** What the core is asked to split: the cards to be split, in their order, each with the place of its line. */
export function toSplit(cards: readonly SplitCard[]): ImageToSplit[] {
  return cards.filter((c) => c.split).map((c) => ({ hash: c.hash, at: c.at }));
}

/** What the new stack is called: the old one's name with *(pages)* after it; for images chosen without a stack, *Pages*. */
export function newStackName(notebook: Notebook, ids: readonly string[]): string {
  const stack = ids.length === 1 ? notebook.stacks.get(ids[0]) : undefined;
  return stack
    ? t('notebook-split-pages-stack-named', { name: stackName(stack) })
    : t('notebook-split-pages-stack');
}

/** What came of making the stack. */
export interface StackOfPages {
  stack: string;
  /** The snippets in it. */
  count: number;
  /** The images that were to be split and could not be, and lie in it whole. */
  whole: number;
}

/**
 * The new stack: for each image in its order, its two halves in the order
 * the core gave them, named as the image with 1 and 2 after, or the image
 * itself, as a snippet of its own holding the same file, where it is not
 * split. Sources, tags and what is known of an image go with its halves,
 * the words read in it do not; the whole image's own words stay with its
 * file, which an image not split still holds. The stack lies in the box of
 * the old one, and beside it on the surface where the old one stood there;
 * the old stack is not touched. One step of undo. `results` are the answers
 * of the core for the cards to be split, in their order.
 */
export function stackOfPages(
  notebook: Notebook,
  cards: readonly SplitCard[],
  results: readonly ImageSplit[],
  make: { name: string; box: string; beside: string | null },
): StackOfPages | null {
  if (!cards.length) return null;
  notebook.checkpoint();
  const made = notebook.transact(() => {
    const stack = notebook.addStack({ name: make.name, box: make.box });
    const ids: string[] = [];
    let whole = 0;
    let answers = 0;
    for (const card of cards) {
      const answer = card.split ? results[answers++] : undefined;
      const snippet = notebook.snippets.get(card.id);
      if (!snippet?.image) continue;
      if (card.split && !answer?.halves) whole++;
      if (answer?.halves) {
        const names = halfNames(snippet.name);
        answer.halves.forEach((half, i) =>
          ids.push(addHalf(notebook, snippet, half, names[i], { box: make.box })),
        );
      } else {
        ids.push(
          notebook.addImageSnippet(snippet.image, {
            name: snippet.name,
            made: snippet.made,
            box: make.box,
            tags: snippet.tags,
            seen: snippet.seen,
            sources: snippet.sources.filter((s): s is string => s !== null),
            about: snippet.about,
          }),
        );
      }
    }
    notebook.layInStack(stack, ids);
    const old = make.beside ? notebook.stacks.get(make.beside) : undefined;
    if (old?.at && old.in === null)
      notebook.place([
        { id: stack, at: { x: old.at.x + (old.width ?? CARD_WIDTH) + CARD_GAP, y: old.at.y } },
      ]);
    return { stack, count: ids.length, whole };
  });
  notebook.checkpoint();
  return made.count ? made : null;
}

/** The box a new stack lies in: that of the stack or the first of the snippets it is made of. */
export function boxOfSplit(
  notebook: Notebook,
  ids: readonly string[],
  snippets: readonly SnippetRecord[],
): string {
  const stack = ids.length === 1 ? notebook.stacks.get(ids[0]) : undefined;
  return stack?.box ?? snippets[0]?.box ?? FIRST_BOX;
}
