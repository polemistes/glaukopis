/**
 * The profiles of printing presses a project carries: those of the writer's
 * own, as a printer sends one, that a document is exported for, so that it
 * is asked for the same press wherever the project goes. The files themselves
 * are among those of the library, as its fonts are; here they are named, as
 * plain records in the `profiles` map of the document, by their hashes, with
 * what each says that it is. These are methods of `Project`. When one is
 * taken in, and when it is let go, is `print/profiles.ts`'s to say.
 */

import { PROFILE_CARRIED, str } from '../origins';
import type { Project } from '../project.svelte';

/** A file of a profile of a press, as a project carries it. */
export interface CarriedProfile {
  hash: string;
  name: string;
  /** The ending of its name, in small letters. */
  extension: string;
  /** What the profile says that it is. */
  said: string;
}

/** A profile as the project can carry it; nothing where what is given has no hash. */
export function cleanProfile(value: unknown, named?: string): CarriedProfile | null {
  if (!value || typeof value !== 'object') return null;
  const given = value as Record<string, unknown>;
  const hash = named ?? given.hash;
  if (typeof hash !== 'string' || !/^[0-9a-f]{64}$/.test(hash)) return null;
  return { hash, name: str(given.name), extension: str(given.extension), said: str(given.said) };
}

export const profileChanges = {
  /**
   * Has the project carry a file of a profile, beside those it carries. Not
   * part of undo: it is no change of the writer's to the text. One that it
   * carries already is as it was.
   */
  keepProfile(this: Project, profile: CarriedProfile) {
    const clean = cleanProfile(profile);
    if (!clean || cleanProfile(this.yProfiles.get(clean.hash), clean.hash)) return;
    const { hash, ...said } = clean;
    this.doc.transact(() => this.yProfiles.set(hash, said), PROFILE_CARRIED);
  },

  /** Lets go of files of profiles, by their hashes: they are still among the files of the library. */
  dropProfiles(this: Project, hashes: readonly string[]) {
    const there = hashes.filter((hash) => this.yProfiles.has(hash));
    if (!there.length) return;
    this.doc.transact(() => {
      for (const hash of there) this.yProfiles.delete(hash);
    }, PROFILE_CARRIED);
  },
};
