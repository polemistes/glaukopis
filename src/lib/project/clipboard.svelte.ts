/**
 * Elements copied, to be pasted: within a project, or into another.
 * Within the project they came from, what is held is the elements
 * themselves, not a copy of them: the copies are made when they are pasted,
 * as copies that remember their original (see `copies.svelte.ts`). For
 * another project, what they were when they were copied is held as well, in
 * a form that project can take (`projects/portable.ts`), so that they can be
 * pasted there after the one they came from is closed.
 *
 * Elements cut are held as those copied are, and stay where they are until
 * they are pasted, to be written in as before: then they are moved, in the
 * project they came from, as one step that one undo takes back; in another,
 * they are made there as they are by then, and taken away from the one they
 * came from. What was cut is pasted once.
 */

import { t } from '$lib/i18n';
import { notifyError } from '$lib/ui/toast.svelte';
import {
  asProjectCloses,
  lastStep,
  openProjectId,
  openedHere,
  removeCarried,
  removeCarriedElsewhere,
  saidOf,
} from '$lib/projects/elsewhere';
import type { Project } from './model/project.svelte';
import { makePortable, portable, type Place, type Portable } from '$lib/projects/portable';
import { isAncestor, topmost } from './model/tree';
import { PROJECT } from './model/types';

export interface Held {
  project: Project;
  /** The id of the project they came from, so that it is known again when it is opened anew. */
  from: string | null;
  /** The topmost of what was copied: each with all that is under it. */
  ids: string[];
  /** What they were when they were copied, for another project. */
  portable: Portable;
  /** Cut, to be moved where they are pasted, rather than copied. */
  cut: boolean;
}

/**
 * Whether what is held is pasted as copies of the elements themselves: it
 * came from this project (the same, or the same opened anew since, which is
 * another object holding the same elements), and they are all still there.
 * Otherwise it is made anew, as it was when it was copied.
 */
function asCopies(held: Held, project: Project): boolean {
  const here = held.project === project || (!!held.from && held.from === openProjectId(project));
  return here && held.ids.every((id) => project.node(id));
}

class Clipboard {
  /** Held as it is, not watched within: what is held is not changed, only replaced. */
  held = $state.raw<Held | null>(null);
}

export const clipboard = new Clipboard();

/** Holds the elements, each with all under it; the project itself is never copied. Returns how many are held. */
export function copyElements(project: Project, ids: string[], cut = false): number {
  const tree = project.tree();
  const top = topmost(
    tree,
    ids.filter((id) => project.node(id)),
  ).filter((id) => id !== PROJECT);
  clipboard.held = top.length
    ? {
        project,
        from: openProjectId(project),
        ids: top,
        portable: portable(project, top, openProjectId(project)),
        cut,
      }
    : null;
  return top.length;
}

/** Holds the elements to be moved where they are pasted. Returns how many are held. */
export function cutElements(project: Project, ids: string[]): number {
  return copyElements(project, ids, true);
}

/**
 * What was cut, as it is where it stands: it is moved from there with what
 * was written in it since it was cut, and what was deleted since is not moved.
 * Where nothing of it is there any more, it is what it was when it was cut.
 */
function asItStands(held: Held, there: Project | undefined): Held {
  const ids = there && !there.closed ? held.ids.filter((id) => there.node(id)) : [];
  return ids.length ? { ...held, ids, portable: portable(there!, ids, held.from) } : held;
}

// The project it was cut from is closed: what it is then is what is pasted in another.
asProjectCloses((project) => {
  const held = clipboard.held;
  if (held?.cut && held.project === project) clipboard.held = asItStands(held, project);
});

/** Whether an element is held as cut, to be shown so. */
export function isCut(project: Project, id: string): boolean {
  const held = clipboard.held;
  return !!held && held.cut && held.project === project && held.ids.includes(id);
}

/** Whether what is held can be pasted into this project: as copies, or made anew. */
export function canPaste(project: Project): boolean {
  const held = clipboard.held;
  return !!held && (asCopies(held, project) || held.portable.elements.length > 0);
}

/**
 * Whether what is held was cut in this project and the element given is one
 * of it, or under one: elements cannot be moved under themselves, so such a
 * paste is refused, and said to be.
 */
export function pastesUnderItself(project: Project, under: string): boolean {
  const held = clipboard.held;
  if (!held?.cut || !asCopies(held, project)) return false;
  const tree = project.tree();
  return held.ids.some((id) => id === under || isAncestor(tree, id, under));
}

/**
 * Pastes what is held under the element given, at the end of what is under
 * it: at the position given, relative to that element, or placed
 * automatically. Within the project they came from as copies; in another,
 * or where they are gone, made anew. Nothing goes under a clone: what was cut
 * stays cut then.
 */
export function pasteElements(project: Project, place: Place): string[] {
  const under = project.node(place.under);
  if (!canPaste(project) || !under || under.include) return [];
  const held = clipboard.held!;
  if (held.cut) return pasteCut(held, project, place);
  if (!asCopies(held, project))
    return makePortable(project, held.portable, place, openProjectId(project));
  return project.copy(held.ids, place.under, undefined, { pos: place.pos });
}

/**
 * Pastes what was cut: moved, where it came from this project; made here,
 * and taken away from the project it came from, where it came from another.
 */
function pasteCut(held: Held, project: Project, place: Place): string[] {
  // Refused before the clipboard is emptied: what was cut stays cut, to be
  // pasted somewhere else, and the caller says why nothing moved.
  if (pastesUnderItself(project, place.under)) return [];
  clipboard.held = null;
  const beside = held.from ? openedHere(held.from) : undefined;
  held = asItStands(held, held.project === project ? project : beside);
  if (asCopies(held, project)) {
    return project.move(held.ids, place.under, undefined, { pos: place.pos ?? null });
  }
  // The two steps are one, as for a drag: undone here, the elements are back where they were cut, and where
  // the project they came from is open beside, undone there they are gone here.
  project.checkpoint();
  const made = makePortable(project, held.portable, place, openProjectId(project));
  project.checkpoint();
  if (!made.length || !held.from) return made;
  const step = lastStep(project);
  if (beside && beside !== project) removeCarried(project, step, beside, held.ids);
  else
    void removeCarriedElsewhere(project, step, held.from, held.ids, saidOf(held.portable)).catch(
      (error) => notifyError(t('project-cut-not-removed'), error),
    );
  return made;
}
