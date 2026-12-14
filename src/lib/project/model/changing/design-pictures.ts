/**
 * The pictures that the designs of a project hold of their own: a publisher's
 * mark, a letterhead, what lies behind every page. A box of a page names one
 * by its file, which is among those of the library, as the pictures in the
 * texts are: in the design that an element holds with its type, in what is
 * said otherwise than that, or in what is said of one page alone.
 *
 * What they are is read where they are said, and nothing is kept beside it: so
 * they go with the project as the pictures in its texts do (`usedPictures`),
 * from the moment one is said until nothing says it. These are methods of
 * `Project`, which takes them in (see there).
 */

import type { Project } from '../project.svelte';
import { HELD_TYPE } from './held-types';
import { isOfPages } from './designs';

/** A picture that a box of a page carries of the design's own. */
export interface OwnPicture {
  file: string;
  extension: string;
  alt: string;
}

const isPlain = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;

/** What a box carries, where that is a picture of its own. */
function carried(value: unknown): Record<string, unknown> | null {
  const image = isPlain(value) ? value.image : undefined;
  return isPlain(image) && typeof image.file === 'string' && image.file ? image : null;
}

/** What something is said as, where that is the path of a change: the last step of it. */
const saidAs = (key: string) => key.slice(key.lastIndexOf('/') + 1);

/** Goes through all that is said for what boxes carry; `name` is what the value is said as. */
function search(value: unknown, name: string, found: (image: Record<string, unknown>) => void) {
  if (!value || typeof value !== 'object') return;
  const image = name === 'carries' ? carried(value) : null;
  if (image) found(image);
  else if (Array.isArray(value)) for (const one of value) search(one, name, found);
  else if (isPlain(value))
    for (const [of, one] of Object.entries(value)) search(one, saidAs(of), found);
}

const isOfDesign = (key: string) => key === HELD_TYPE || isOfPages(key);

/** The pictures that some values hold, which are the same objects for as long as they say the same. */
const known = new WeakMap<object, readonly OwnPicture[]>();

/** The pictures that boxes carry of their own, anywhere in something that is said of pages under a key or a path. */
export function ownPicturesIn(value: unknown, key = ''): readonly OwnPicture[] {
  if (!value || typeof value !== 'object') return [];
  let out = known.get(value);
  if (!out) {
    const all: OwnPicture[] = [];
    search(value, saidAs(key), ({ file, extension, alt }) =>
      all.push({
        file: file as string,
        extension: typeof extension === 'string' ? extension : '',
        alt: typeof alt === 'string' ? alt : '',
      }),
    );
    known.set(value, (out = all));
  }
  return out;
}

/** The same value with another picture in the place of one; the value itself where it has not that. */
function swapped(value: unknown, name: string, from: string, to: Partial<OwnPicture>): unknown {
  const image = name === 'carries' ? carried(value) : null;
  if (image) return image.file === from ? { image: { ...image, ...to } } : value;
  const one = (of: unknown, name: string) => swapped(of, name, from, to);
  if (Array.isArray(value)) {
    const all = value.map((of) => one(of, name));
    return all.some((of, n) => of !== value[n]) ? all : value;
  }
  if (!isPlain(value)) return value;
  const all = Object.entries(value).map(([key, of]) => [key, one(of, key)] as const);
  return all.some(([key, of]) => of !== value[key]) ? Object.fromEntries(all) : value;
}

export const designPictureChanges = {
  /**
   * The pictures that the designs of some elements hold of their own, each
   * with the element that says it. Only the few elements that hold a type or
   * say something of their pages are looked at.
   */
  designPictures(this: Project): readonly (OwnPicture & { at: string })[] {
    const ids = new Set([...this.documentElements(), ...this.elementsOfPages()]);
    return [...ids].flatMap((at) =>
      [...(this.yNodes.get(at) ?? [])].flatMap(([key, value]) =>
        isOfDesign(key) ? ownPicturesIn(value, key).map((one) => ({ ...one, at })) : [],
      ),
    );
  },

  /**
   * Has every design that holds a picture hold another in its place, as part
   * of a change of who calls it. Gives in how many places it was said.
   */
  swapDesignPicture(this: Project, from: string, to: Partial<OwnPicture>): number {
    const places = new Set(
      this.designPictures()
        .filter((one) => one.file === from)
        .map((one) => one.at),
    );
    let count = 0;
    for (const at of places) {
      const n = this.yNodes.get(at)!;
      for (const [key, value] of [...n]) {
        const now = isOfDesign(key) ? swapped(value, saidAs(key), from, to) : value;
        if (now === value) continue;
        n.set(key, now);
        count++;
      }
    }
    return count;
  },
};
