/**
 * The images of a stack split together (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stages 5 and
 * 7): what is decided of each image before the core cuts them, and the new
 * stack made of what the core made. The view is `SplitPagesView.svelte`; what
 * goes on, with the line at the foot of the window, is
 * `split-pages.svelte.ts`.
 *
 * Each image is a card: wider than high it is to be split, higher than wide
 * it is not (a cover, a single page); the line stands where the core found
 * the fold, and where it was not sure the card is marked, so that the eye
 * goes there first. The line is the writer's to move; a card whose line has
 * been put by hand, or all of them by *Same place for all*, is no longer
 * marked.
 *
 * Each image has an angle too (stage 7, record 0138): the one the core found
 * for it, which is used where *Straighten each page* is on, or the one the
 * writer put by hand, which is always. An image to be split is straightened
 * before it is cut, and one that is not split is made again, straightened,
 * as a new file, where it has an angle.
 */

import type { Fold } from '$lib/api/files';
import type { ImageFold, ImageSplit, ImageToSplit } from '$lib/api/splitting';
import { t } from '$lib/i18n';
import { clampedLine } from '$lib/viewer/editing';
import type { Project } from '$lib/project/model/project.svelte';
import { isGroup, nameOf, thingOf, type Thing } from './elements';
import { addHalf, halfNames } from './splitting';
import { placeBeside, sizeOfThing } from '$lib/surface/layout';
import { placedBoxes } from '$lib/surface/order';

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
  /** The turn the core found that straightens it, in tenths of a degree clockwise; 0 where it found none. */
  angle: number;
  /** The turn the writer put by hand, in tenths; none where they have not. */
  own: number | null;
}

/**
 * The turn an image is made by, in tenths of a degree: the one put by hand,
 * else the one the core found where the pages are to be straightened, else none.
 */
export function angleOf(card: SplitCard, straighten: boolean): number {
  return card.own ?? (straighten ? card.angle : 0);
}

/** Whether the core is asked to make something of the image: to split it, or only to straighten it. */
export function isAsked(card: SplitCard, straighten: boolean): boolean {
  return card.split || angleOf(card, straighten) !== 0;
}

/**
 * The card of an image, once the core has looked into it: to be split where
 * it is wider than high, and not where it is higher than wide or as high,
 * or could not be looked into; its line where the fold was found, in the
 * middle where it was not; marked where it is to be split and the finding
 * was not sure.
 */
export function cardOf(snippet: Thing, found: ImageFold | undefined): SplitCard {
  const image = snippet.picture!;
  const width = found?.width ?? null;
  const height = found?.height ?? null;
  const fold = found?.fold ?? null;
  const split = width !== null && height !== null && width > height;
  return {
    id: snippet.id,
    hash: image.hash,
    extension: image.extension,
    name: snippet.name || image.name,
    width,
    height,
    fold,
    split,
    at: clampedLine(fold?.at ?? 0.5),
    unsure: split && !fold?.sure,
    angle: found?.angle ?? 0,
    own: null,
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

/**
 * What the core is asked to make: the cards to be split, each with the place of its line, and
 * those not split that are to be straightened, with none, in their order; each with its angle.
 */
export function toSplit(cards: readonly SplitCard[], straighten: boolean): ImageToSplit[] {
  return cards
    .filter((c) => isAsked(c, straighten))
    .map((c) => ({ hash: c.hash, at: c.split ? c.at : null, angle: angleOf(c, straighten) }));
}

/** What the new group is called: the name of the one split with *(pages)* after it; for pictures chosen without a group, *Pages*. */
export function newStackName(project: Project, ids: readonly string[]): string {
  return ids.length === 1 && isGroup(project, ids[0])
    ? t('notebook-split-pages-stack-named', { name: nameOf(project, ids[0]) })
    : t('notebook-split-pages-stack');
}

/** What came of making the group. */
export interface StackOfPages {
  stack: string;
  /** The elements in it. */
  count: number;
  /** The images that were to be split and could not be, and lie in it whole. */
  whole: number;
}

/**
 * The new group: for each picture in its order, its two halves in the order
 * the core gave them, named as the picture with 1 and 2 after, or the picture
 * itself, as an element of its own holding the same file, where it is not
 * split. Sources, tags and what is known of a picture go with its halves, the
 * words read in it do not; the whole picture's own words stay with its file,
 * which a picture not split still holds. The group stands after the group it
 * was made from, and lies beside it where that lies on a surface; nothing of
 * what was split is touched. One
 * step of undo. `results` are the answers of the core for the cards it was
 * asked about (`toSplit`), in their order. A picture not split that was
 * straightened is an element holding the new file, with its name, sources,
 * tags and what is known of it, but for what was of the image as it lay
 * (`aboutOfHalf`).
 */
export function stackOfPages(
  project: Project,
  cards: readonly SplitCard[],
  results: readonly ImageSplit[],
  make: { name: string; after: string; straighten: boolean },
): StackOfPages | null {
  if (!cards.length || !project.node(make.after)) return null;
  project.checkpoint();
  const made = project.transact(() => {
    const stack = project.addThing(
      { after: make.after },
      { name: make.name, made: new Date().toISOString() },
      () => {},
    );
    const ids: string[] = [];
    let whole = 0;
    let answers = 0;
    for (const card of cards) {
      const answer = isAsked(card, make.straighten) ? results[answers++] : undefined;
      const thing = thingOf(project, card.id);
      if (!thing?.picture) continue;
      const under = { under: stack };
      if (card.split && !answer?.halves) whole++;
      if (answer?.halves) {
        const names = halfNames(card.name);
        answer.halves.forEach((half, i) =>
          ids.push(addHalf(project, thing, half, names[i], under)),
        );
      } else if (!card.split && answer?.straightened) {
        ids.push(addHalf(project, thing, answer.straightened, card.name, under));
      } else {
        ids.push(
          project.addPicture(thing.picture, under, {
            name: thing.name,
            made: thing.made,
            tags: thing.tags,
            seen: thing.seen,
            sources: thing.sources,
            about: thing.about,
          }),
        );
      }
    }
    // On the surface it lies beside the one it was made from, where that lies there, over nothing placed.
    const parent = project.node(make.after)?.parent ?? null;
    const at = parent ? project.node(parent)?.surface[make.after] : undefined;
    if (parent && at) {
      const holds = project.tree().children.get(make.after) ?? [];
      const of = { ...at, ...sizeOfThing(true, holds.length, project.node(make.after)?.card) };
      const size = sizeOfThing(true, ids.length, null);
      project.placeOnSurface(parent, {
        [stack]: placeBeside(of, size, placedBoxes(project, parent)),
      });
    }
    return { stack, count: ids.length, whole };
  });
  project.checkpoint();
  if (!made.count) {
    project.undo();
    return null;
  }
  return made;
}

/** What the new group is made after: the one group chosen, else the first of the pictures. */
export function afterOfSplit(
  project: Project,
  ids: readonly string[],
  pictures: readonly Thing[],
): string | null {
  if (ids.length === 1 && isGroup(project, ids[0])) return ids[0];
  return pictures[0]?.id ?? null;
}
