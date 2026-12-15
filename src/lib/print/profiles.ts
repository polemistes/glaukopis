/**
 * The profiles of printing presses of the writer's own: a file that a
 * printer sent, added where a document is exported for a press, taken among
 * the files of the library and carried by the project, as its fonts are
 * (`project/model/changing/profiles.ts`), so that the document is asked for
 * the same press on another computer and by those it is shared with. One is
 * let go where no document chooses it any more, as late as a font is: while
 * something can be undone, or others have the project open, it may be
 * wanted back.
 */

import { pressProfileTakeIn } from '$lib/api/pages';
import { files } from '$lib/files/store.svelte';
import { isPagesWindow } from '$lib/pages/window/between';
import type { CarriedProfile } from '$lib/project/model/changing/profiles';
import type { Project } from '$lib/project/model/project.svelte';

/** The endings of the files of profiles. */
export const PROFILE_ENDINGS = ['icc', 'icm'];

/**
 * Takes a file into the library as the profile of a press, and has the
 * project carry it. Fails with what is wrong with it, where it is no profile
 * of a press that prints in four inks.
 */
export async function addProfile(project: Project, path: string): Promise<CarriedProfile> {
  const profile = await pressProfileTakeIn(path);
  if (files.loaded) await files.reload();
  if (!project.closed) project.keepProfile(profile);
  return profile;
}

/** The profiles of the writer's own that a document of the project chooses, by their hashes. */
export function chosenProfiles(project: Project): Set<string> {
  const out = new Set<string>();
  for (const node of project.nodes.values()) {
    const press = node.document?.print?.press;
    if (press && 'own' in press) out.add(press.own);
  }
  return out;
}

/**
 * Lets go of the profiles that no document of the project chooses any more,
 * where nobody could want them back. The window of the pages leaves it to the
 * one it belongs to, where the undo is.
 */
export function letGoProfiles(project: Project) {
  if (!project.profiles.length || project.canUndo || project.canRedo || project.others.length)
    return;
  if (isPagesWindow()) return;
  const chosen = chosenProfiles(project);
  project.dropProfiles(project.profiles.filter((p) => !chosen.has(p.hash)).map((p) => p.hash));
}
