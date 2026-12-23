/**
 * The shape of the picture a card is (`layout.ts`, `surfaces/CardPicture.svelte`): an
 * element whose text is one figure and nothing else lies on a surface as its
 * picture, and its card is as high as the picture is at the card's width, so
 * that the card holds the picture and nothing more. For that the layout must
 * know the picture's proportions before anything is drawn.
 *
 * They are known in two ways, the surer first: as the picture was shown (the
 * size the image itself has, told by the card once it is drawn, by the hash
 * of its file); and as was kept of the element when its picture was taken in
 * (how large it is in its pixels, and how the camera was held). Where neither
 * says, the card is the usual card until the picture is shown.
 *
 * Nothing of the interface is asked here: a surface is laid out too where
 * nothing shows it, as for what is dropped on its row in the list
 * (`surfaces/taking.ts`).
 */

import { SvelteMap } from 'svelte/reactivity';
import type { Project } from '$lib/project/model/project.svelte';
import type { NodeRecord } from '$lib/project/model/types';
import type { PictureShape } from './layout';

/** The pixels of the pictures that were shown, by the hash of the file. */
const shown = new SvelteMap<string, { width: number; height: number }>();

/** A picture was shown: how large it is of itself. */
export function pictureShown(hash: string, width: number, height: number) {
  if (!hash || !(width > 0) || !(height > 0)) return;
  const before = shown.get(hash);
  if (before?.width !== width || before.height !== height) shown.set(hash, { width, height });
}

/**
 * The file of the picture each element is, or none: read once for each
 * record of an element, which is made anew whenever the element is changed.
 */
const files_ = new WeakMap<NodeRecord, string | null>();

/** The hash of the file of the picture an element is; none where its text is not one picture and nothing else. */
export function pictureFileOf(project: Project, id: string): string | null {
  const node = project.node(id);
  if (!node) return null;
  let hash = files_.get(node);
  if (hash === undefined) {
    // What the record says of its text tells most elements apart at once.
    const one = node.set.length === 1 && node.set[0].kind === 'figure';
    hash = one ? (project.pictureOf(id)?.hash ?? null) : null;
    files_.set(node, hash);
  }
  return hash;
}

/** How large the picture an element is is in its pixels, as far as it is known. */
function pixelsOf(node: NodeRecord, hash: string): { width: number; height: number } | null {
  const seen = shown.get(hash);
  if (seen) return seen;
  const kept = node.about.pixels;
  if (kept && kept.width > 0 && kept.height > 0) {
    // A photograph held sideways is shown upright: its sides change places.
    const sideways = (node.about.turned ?? 1) >= 5;
    return sideways
      ? { width: kept.height, height: kept.width }
      : { width: kept.width, height: kept.height };
  }
  return null;
}

/** The shape of the picture an element is, with whether it has a name over it; none where it is no picture, or nothing says its shape yet. */
export function shapeOf(project: Project, id: string): PictureShape | null {
  const hash = pictureFileOf(project, id);
  const node = hash ? project.node(id) : undefined;
  if (!hash || !node) return null;
  const pixels = pixelsOf(node, hash);
  if (!pixels) return null;
  return { ratio: pixels.width / pixels.height, wide: pixels.width, named: !!node.title };
}
