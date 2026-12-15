/**
 * When a document comes to carry a font, and when it lets it go: looked at
 * when its pages have been made, and never while it is written in.
 *
 * The core tells, with the pages, which files of fonts of the computer they
 * were set in (`FontUsed.files`): these are taken among the files of the
 * library, and the document says that it carries them. Its pages are then
 * asked for with them, and are the same; and nothing is lacking any more, so
 * that it ends there. A font is let go where no design of the document names
 * it, but rather late than early: while something can be undone, or others
 * have the document open, it may be wanted back, and a computer that has only
 * the document's own files of it could not give it again.
 */

import { fontsCarry, type FontUsed } from '$lib/api/pages';
import { files } from '$lib/files/store.svelte';
import { typeHolders } from '$lib/document/held-types.svelte';
import { isPagesWindow } from '$lib/pages/window/between';
import { isOfPages } from '$lib/project/model/changing/designs';
import { isNamed, textsIn } from '$lib/project/model/changing/fonts';
import { HELD_TYPE, type HeldType } from '$lib/project/model/changing/held-types';
import type { Project } from '$lib/project/model/project.svelte';
import { letGoProfiles } from '$lib/print/profiles';
import { heldBy } from './documents.svelte';

/**
 * What may name a font in the documents of a project: all that their designs
 * say, what is said otherwise, what was adjusted, and how the writer's own
 * kinds of paragraph and of words look. Nothing where that is not known,
 * since a type that a document is to hold is not there yet.
 */
function named(project: Project): Set<string> | null {
  if (typeHolders(project).some((at) => !heldBy(project, at)?.design)) return null;
  const out = new Set<string>();
  for (const node of project.yNodes.values()) {
    textsIn((node.get(HELD_TYPE) as HeldType | undefined)?.design, out);
    for (const [key, value] of node) if (isOfPages(key)) textsIn(value, out);
  }
  for (const kind of project.passageKinds) textsIn(kind.look, out);
  return out;
}

/**
 * Lets go of the fonts that nothing in the project names any more, where
 * nobody could want them back. The window of the pages leaves it to the one
 * it belongs to, where the undo is.
 */
function letGo(project: Project, used: readonly FontUsed[]) {
  if (!project.fonts.length || project.canUndo || project.canRedo || project.others.length) return;
  if (isPagesWindow()) return;
  const names = named(project);
  if (!names) return;
  // What pages are set in is never let go, whatever named it: it would be taken in again at once.
  textsIn(used, names);
  const gone = project.fonts.filter((font) => !isNamed(font, names));
  project.dropFonts(gone.map((font) => font.hash));
}

/** The files that could not be taken in: not asked for again by this window. */
const refused = new Set<string>();

/**
 * After pages of a document were made: the document comes to carry the fonts
 * of this computer that they are set in, and lets go of those it no longer
 * needs. Never fails: without it the pages are as they are.
 */
export async function carryFonts(project: Project, used: readonly FontUsed[] = []): Promise<void> {
  try {
    if (project.closed) return;
    const lacking = used.flatMap((font) => font.files ?? []).filter((file) => !refused.has(file));
    if (lacking.length) {
      const taken = await fontsCarry(lacking);
      const had = new Set(taken.map((file) => file.from));
      for (const file of lacking) if (!had.has(file)) refused.add(file);
      // Known to be here before the document says them, so that the pages are made again but once.
      if (files.loaded) await files.reload();
      if (project.closed) return;
      project.keepFonts(taken);
    }
    letGo(project, used);
    // And the profiles of presses the project carries, as late as its fonts.
    letGoProfiles(project);
  } catch (error) {
    console.warn('the fonts of a document could not be taken in', error);
  }
}

/** The files that pages are made with beside the texts: the fonts a project carries, and the pictures its designs hold. */
const madeWith = (project: Project): string[] => [
  ...project.fonts.map((font) => font.hash),
  ...project.designPictures().map((picture) => picture.file),
];

/**
 * Those of the fonts a project carries and of the pictures its designs hold
 * that are on this computer, in few signs: another where one has arrived, from
 * another computer or with those it is shared with, and pages made without it
 * are then made again. Nothing is known before the files of the library are
 * read, which this asks for.
 */
export function carriedHere(project: Project): string {
  const all = madeWith(project);
  if (!all.length) return '';
  if (!files.loaded) void files.load();
  const here = new Set(all.filter((hash) => files.get(hash)?.exists));
  return [...here].sort().join(' ');
}

/** The same is known when this is over. */
export async function carriedLooked(project: Project): Promise<void> {
  if (madeWith(project).length) await files.load();
}
