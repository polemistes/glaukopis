/**
 * The images of a text as another program can take them: in the HTML that is copied, since a web page or a word
 * processor has no way to a file of the store, and is told of none on this computer. No larger than a page asks for.
 */

import type { Node } from 'prosemirror-model';
import { shownUrl } from '$lib/files/tools/outward';

/** The longest side of an image that is copied with its text, in pixels: as many as a page prints well. */
const LONGEST = 1600;

export interface ImageCopied {
  src: string;
  /** How many times as wide as it is high. */
  ratio: number;
}

/** An image that has been read, drawn anew: a photograph as one, and all else without loss. */
function drawn(image: HTMLImageElement, extension: string): ImageCopied | null {
  const [wide, high] = [image.naturalWidth, image.naturalHeight];
  if (!wide || !high) return null;
  const scale = Math.min(1, LONGEST / Math.max(wide, high));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(wide * scale));
  canvas.height = Math.max(1, Math.round(high * scale));
  const page = canvas.getContext('2d');
  if (!page) return null;
  try {
    page.drawImage(image, 0, 0, canvas.width, canvas.height);
    const type = /^jpe?g$/i.test(extension) ? 'image/jpeg' : 'image/png';
    return { src: canvas.toDataURL(type, 0.9), ratio: wide / high };
  } catch (error) {
    console.warn('an image could not be copied with its text', error);
    return null;
  }
}

/** An image of the store, where it is shown in the window: a copy from an editor waits for nothing. */
export function imageShown(file: string, extension: string): ImageCopied | null {
  const holder = document.querySelector(`[data-store-file="${CSS.escape(file)}"] img[src]`);
  return holder instanceof HTMLImageElement ? drawn(holder, extension) : null;
}

/** The images among some nodes, read for a copy of what is not shown as text. */
export async function imagesIn(
  nodes: Iterable<Node>,
): Promise<(file: string) => ImageCopied | null> {
  const files = new Map<string, string>();
  for (const node of nodes)
    for (const one of [node, ...descendants(node)])
      if (one.type.name === 'figure')
        files.set(String(one.attrs.file), String(one.attrs.extension));
  const all = new Map<string, ImageCopied | null>();
  // One after another, and the window has its turn between two: each takes a while to draw, and much memory.
  for (const [file, extension] of files) {
    try {
      const image = new Image();
      image.src = await shownUrl(file, extension);
      await image.decode();
      all.set(file, drawn(image, extension));
    } catch {
      // One that is not on this computer is left out, as it is where it is shown.
    }
    await new Promise((done) => setTimeout(done));
  }
  return (file) => all.get(file) ?? null;
}

function descendants(node: Node): Node[] {
  const out: Node[] = [];
  node.descendants((one) => {
    out.push(one);
    return !one.isTextblock;
  });
  return out;
}
