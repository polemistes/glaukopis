/**
 * The pictures of a project where what they say of themselves does not go
 * to the others (record 0148): before they are sent, each picture this
 * computer holds is given a copy that shows the same and says nothing of
 * where, when or with what it was made, kept beside it in the library as
 * *Without its details* keeps one, and the copy takes its place in every
 * figure. The core sends none that says something (`files_sync`, `plain`).
 */

import { fileWithoutDetails } from '$lib/api/files';
import { files } from '$lib/files/store.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { fileEnding } from '$lib/util/file-name';

/** Pictures known to say nothing, or not held here: not asked of again in this window. */
const settled = new Set<string>();

/**
 * Gives each picture of the project that says something of itself a copy
 * without it, in its place. Gives how many pictures were given one.
 */
export async function plainPictures(project: Project): Promise<number> {
  let given = 0;
  for (const picture of project.usedPictures()) {
    if (settled.has(picture.hash)) continue;
    let made: Awaited<ReturnType<typeof fileWithoutDetails>>;
    try {
      made = await fileWithoutDetails(picture.hash);
    } catch {
      // Not held here (another's, on its way), or no picture that can be read: the core sends none of it.
      settled.add(picture.hash);
      continue;
    }
    settled.add(made.hash);
    if (made.hash === picture.hash) continue;
    if (project.closed) break;
    const name = made.name;
    if (project.swapPicture(picture.hash, { hash: made.hash, extension: fileEnding(name), name }))
      given++;
  }
  // The copies are in Files beside the pictures.
  if (given) void files.reload();
  return given;
}
