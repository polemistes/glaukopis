/**
 * The images of a stack worked on together (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stages 5, 7 and 8):
 * how crooked each of many images lies and where its fold is, many images split along the lines
 * given and straightened, and many images given one edit. Mirrors
 * `src-tauri/src/commands/splitting.rs`.
 */

import type { Edit, FileView, Fold } from './files';
import { call } from './backend';

/** What was found of one image of a stack. */
export interface ImageFold {
  /** The image, by its hash. */
  hash: string;
  /** How large it is, upright, as it is shown; none where it could not be looked into. */
  width: number | null;
  height: number | null;
  /** Where its fold is, in the image straightened by its angle, and how sure that is; none where it could not be looked into. */
  fold: Fold | null;
  /**
   * The turn that straightens it, in tenths of a degree clockwise, where lines of text were found
   * to lie crooked; 0 where none were, or it could not be looked into.
   */
  angle: number;
}

/**
 * An image to be split, and where its line stands, as a fraction of its width in the image once
 * it is straightened by `angle`, in tenths of a degree; or, with no line, an image only to be
 * straightened.
 */
export interface ImageToSplit {
  hash: string;
  at: number | null;
  angle: number;
}

/** What came of an image that was to be split. */
export interface ImageSplit {
  /** The image, by its hash. */
  hash: string;
  /** Its two halves, in the order they are to be read, as files the notebook holds; none where it could not be split, or was not to be. */
  halves: [FileView, FileView] | null;
  /** Where it had no line: the image straightened, as a file the notebook holds; none where it could not be. */
  straightened: FileView | null;
}

/** What came of an image that was given an edit. */
export interface ImageEdited {
  /** The image, by its hash. */
  hash: string;
  /** The image edited, as a file the notebook holds; none where it could not be edited and is left as it is. */
  file: FileView | null;
}

/**
 * Looks for how crooked each of the images, by their hashes, lies and for its fold, one after
 * another. Tells how far it has come by `onProgress` with the ticket, and is stopped by `ocrStop`.
 */
export const notebookImageFolds = (hashes: string[], ticket?: string) =>
  call<ImageFold[]>('notebook_image_folds', { hashes, ticket });

/**
 * Splits each of the images along its line, one after another, after the turn that straightens
 * it: the left page first or the right, a strip of `cut` of the width taken from each side of the
 * line. An image with no line is made again straightened. Nothing is kept where it is stopped. Tells how far it has come by `onProgress` with the ticket, and is stopped by `ocrStop`.
 */
export const notebookSplitImages = (
  images: ImageToSplit[],
  leftFirst: boolean,
  cut: number,
  ticket?: string,
) => call<ImageSplit[]>('notebook_split_images', { images, leftFirst, cut, ticket });

/**
 * Gives each of the images, by their hashes, the same edit, one after another: nothing is kept
 * where it is stopped. Tells how far it has come by `onProgress` with the ticket, and is stopped by
 * `ocrStop`.
 */
export const notebookEditImages = (hashes: string[], edit: Edit, ticket?: string) =>
  call<ImageEdited[]>('notebook_edit_images', { hashes, edit, ticket });
