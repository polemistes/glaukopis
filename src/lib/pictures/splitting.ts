/**
 * A picture split in two (the plan
 * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stages 4 and
 * 5): the core made two images of the image of a snippet (a scan of two
 * facing pages), and the snippet **becomes two in its place**, in the order
 * the writer chose: in its stack, after the place it held, or where it lay
 * loose, on its own card's place and beside it. They are named as it with
 * *1* and *2* after (*Page 12* gives *Page 12 1* and *Page 12 2*, which
 * stays clear whichever page comes first), and they have its sources and
 * what is known of it, and its tags; the words read in the image are not
 * carried to them, since they were of the image as it was. One step of undo
 * brings the one snippet back.
 *
 * What is made of one snippet that is split is the same in the batch of the
 * images of a stack (`splitting-pages.ts`): `addHalf`.
 */

import type { FileView } from '$lib/api/files';
import { fileEnding } from '$lib/util/file-name';
import type { ThingPlace } from '$lib/project/model/changing/things';
import type { Project } from '$lib/project/model/project.svelte';
import { placeBeside, sizeOfThing } from '$lib/surface/layout';
import { placedBoxes } from '$lib/surface/order';
import { thingOf, type Thing } from './elements';
import type { About } from '$lib/project/model/sources';

/** An image the core made of half a snippet's image, as the interface needs it. */
export type Half = Pick<FileView, 'hash' | 'name' | 'width' | 'height' | 'alt'>;

/** The names of the two snippets made of one that is split: its name with 1 and 2 after. */
export function halfNames(name: string): [string, string] {
  return [`${name} 1`, `${name} 2`];
}

/**
 * What is known of a snippet, as it stays known of its half: all of it, but
 * for what was of the whole image. A photograph held sideways says so by its
 * Exif; the halves are made upright, and say nothing of the kind. How large
 * the image is, as it was kept, is that of the half.
 */
export function aboutOfHalf(about: About, half: Half): About {
  const rest = { ...about };
  delete rest.turned;
  delete rest.pixels;
  if (half.width && half.height) rest.pixels = { width: half.width, height: half.height };
  return rest;
}

/**
 * Makes the picture of one half of the element `from`, to be called inside a
 * change: the project holds the file of the half as one made from the
 * picture of `from`, with its source, and the element has the sources and
 * the tags of `from` and what is known of it. Put where `place` says. Gives
 * its id.
 */
export function addHalf(
  project: Project,
  from: Thing,
  half: Half,
  name: string,
  place: ThingPlace,
): string {
  const whole = from.picture!;
  const source = project.fileOf(whole.hash)?.source ?? null;
  const extension = fileEnding(half.name);
  project.holdFile({ hash: half.hash, name: half.name, extension, madeFrom: whole.hash }, source);
  return project.addPicture(
    { hash: half.hash, extension, name: half.name, ...(half.alt ? { alt: half.alt } : {}) },
    place,
    {
      name,
      made: from.made,
      tags: from.tags,
      seen: from.seen,
      sources: from.sources,
      about: aboutOfHalf(from.about, half),
    },
  );
}

/**
 * The picture `id` made two, in its place, with the two images the core made
 * of its image, given in the order they are to be read: a step of undo of its
 * own. The first stands where it stood, and lies where its card lay on a
 * surface, as wide; the second after it, and on the surface beside it. Gives the ids of the two,
 * in that order; none where there is no picture of that id.
 */
export function replaceByHalves(
  project: Project,
  id: string,
  halves: readonly [Half, Half],
): [string, string] | null {
  const thing = thingOf(project, id);
  if (!thing?.picture) return null;
  const [one, two] = halfNames(thing.name || thing.picture.name);
  const parent = project.node(id)?.parent ?? null;
  const at = parent ? project.node(parent)?.surface[id] : undefined;
  const width = project.node(id)?.card.width ?? null;
  project.checkpoint();
  const made = project.transact(() => {
    const first = addHalf(project, thing, halves[0], one, { after: id });
    if (parent && at) project.placeOnSurface(parent, { [first]: at });
    if (width) project.yNodes.get(first)?.set('card', { width });
    const second = addHalf(project, thing, halves[1], two, { after: first });
    if (parent && at) {
      const of = { ...at, ...sizeOfThing(false, 0, project.node(first)?.card) };
      const taken = placedBoxes(project, parent).filter((b) => b.x !== at.x || b.y !== at.y);
      project.placeOnSurface(parent, {
        [second]: placeBeside(of, sizeOfThing(false, 0, null), taken),
      });
    }
    project.remove([id]);
    return [first, second] as [string, string];
  });
  project.checkpoint();
  return made;
}
