/**
 * The images of a stack split together (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stage 5):
 * where the fold of each of many images is, and many images split along the
 * lines given. Mirrors `src-tauri/src/commands/splitting.rs`.
 */

import type { FileView, Fold } from './files';
import { call } from './backend';

/** What was found of one image of a stack. */
export interface ImageFold {
  /** The image, by its hash. */
  hash: string;
  /** How large it is, upright, as it is shown; none where it could not be looked into. */
  width: number | null;
  height: number | null;
  /** Where its fold is, and how sure that is; none where it could not be looked into. */
  fold: Fold | null;
}

/** An image to be split, and where its line stands, as a fraction of its width. */
export interface ImageToSplit {
  hash: string;
  at: number;
}

/** What came of an image that was to be split. */
export interface ImageSplit {
  /** The image, by its hash. */
  hash: string;
  /** Its two halves, in the order they are to be read, as files the notebook holds; none where it could not be split. */
  halves: [FileView, FileView] | null;
}

/**
 * Looks for the fold of each of the images, by their hashes, one after another. Tells how far it
 * has come by `onProgress` with the ticket, and is stopped by `ocrStop`.
 */
export const notebookImageFolds = (hashes: string[], ticket?: string) =>
  call<ImageFold[]>('notebook_image_folds', { hashes, ticket });

/**
 * Splits each of the images along its line, one after another: the left page first or the right,
 * a strip of `cut` of the width taken from each side of the line. Nothing is kept where it is
 * stopped. Tells how far it has come by `onProgress` with the ticket, and is stopped by `ocrStop`.
 */
export const notebookSplitImages = (
  images: ImageToSplit[],
  leftFirst: boolean,
  cut: number,
  ticket?: string,
) => call<ImageSplit[]>('notebook_split_images', { images, leftFirst, cut, ticket });
