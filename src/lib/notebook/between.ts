/**
 * Between the trees (stage 7 of `docs/plans/a-general-writing-program.md`,
 * record 0146): what a drag does that goes from one tree to another, Snippets
 * and the projects. Dragged within a tree an element is moved, as it always
 * was. **From Snippets into a project it is moved**: it has found its place.
 * **From a project into another tree**, Snippets or another project, **it is
 * copied**, and the copy remembers the project it came from (record 0142).
 * Ctrl (or Alt) held does the other of the two. Dropped in a text, a snippet
 * is text, and stays in Snippets (`out.ts`).
 *
 * Every way goes through the form another project can take
 * (`project/model/portable.ts`), as elements carried between two projects
 * do, so that a snippet is in a project what it was in Snippets: a stack an
 * element with its snippets under it, an image snippet an element whose text
 * is its picture, with its sources, what is known of it, its tags and when
 * it was collected. What Snippets alone holds of the files it shows is put
 * among the library's files first, with where it came from: its pictures,
 * and files that are no pictures, which go to Files. What is made in
 * Snippets is given the time it came, where it had none, so that it stands
 * among the newest.
 */

import { keepReference } from '$lib/editor/references.svelte';
import { t } from '$lib/i18n';
import { carryCarried, openProjectId, writeElsewhere } from '$lib/project/elsewhere';
import { sendElements } from '$lib/project/elements';
import { nowIso } from '$lib/project/model/origins';
import {
  portable,
  type Place,
  type Portable,
  type PortableElement,
} from '$lib/project/model/portable';
import type { Project } from '$lib/project/model/project.svelte';
import { topmost } from '$lib/project/model/tree';
import { PROJECT } from '$lib/project/model/types';
import type { DragPayload } from '$lib/ui/drag.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import { eachInline } from './model/pieces';
import { heldIntoLibrary } from './out';
import type { SnippetTree } from './tree/snippets.svelte';
import { theSnippets } from './tree/open.svelte';

/**
 * Whether a drag from one tree into another moves what is dragged: from
 * Snippets into a project it does, from a project into another tree it
 * copies, and Ctrl (`other`) does the other of the two.
 */
export function movesAcross(fromSnippets: boolean, other: boolean): boolean {
  return fromSnippets !== other;
}

/** The works cited in the texts carried, each once. */
function citedIn(carried: Portable): Set<string> {
  const out = new Set<string>();
  const visit = (list: PortableElement[]) => {
    for (const e of list) {
      eachInline(e.text, (i) => {
        if (i.kind === 'citation') for (const item of i.items) out.add(item.id);
      });
      visit(e.children);
    }
  };
  visit(carried.elements);
  return out;
}

/**
 * Puts among the library's files what Snippets alone holds of the files the
 * elements show, each with all under it. Whether all of it is there now: a
 * file that could not be put there is said, and nothing is carried, so that
 * no element arrives with a picture that is nowhere.
 */
async function filesIntoLibrary(tree: SnippetTree, going: string[]): Promise<boolean> {
  const hashes = new Set<string>();
  const all = tree.project.tree();
  const visit = (id: string) => {
    for (const hash of tree.hashesOf(id)) hashes.add(hash);
    for (const child of all.children.get(id) ?? []) visit(child);
  };
  for (const id of going) visit(id);
  if (!hashes.size) return true;
  const failed = await heldIntoLibrary(tree, hashes);
  return failed.size === 0;
}

/** Keeps in the project a copy of what the library has of each work the texts cite, where it has none. */
function keepCited(project: Project, carried: Portable) {
  for (const id of citedIn(carried)) if (!project.refs.has(id)) void keepReference(project, id);
}

/**
 * Snippets and stacks into a project open in the view, at a place: moved
 * there, or copied where `copy`. One step of undo in the project, and with
 * a move one in Snippets, which are undone together. Returns the ids of the
 * topmost made.
 */
export async function snippetsIntoProject(
  project: Project,
  ids: readonly string[],
  place: Place & { index?: number },
  copy: boolean,
): Promise<string[]> {
  try {
    const tree = await theSnippets.open();
    const tops = tree.wholes(ids);
    if (!tops.length || !project.node(place.under)) return [];
    if (!(await filesIntoLibrary(tree, tops))) return [];
    const carried = portable(tree.project, tops, null);
    const made = carryCarried(tree.project, tops, carried, project, place, !copy);
    if (made.length) keepCited(project, carried);
    return made;
  } catch (error) {
    notifyError(t('notebook-pane-not-into-map'), error);
    return [];
  }
}

/**
 * Snippets and stacks into a project of the list, open or not, at the end
 * of what is under its top, as they are dropped on the project's row:
 * moved, or copied where `copy`. Returns how many of the topmost went.
 */
export async function snippetsToProject(
  projectId: string,
  ids: readonly string[],
  copy: boolean,
): Promise<number> {
  try {
    const tree = await theSnippets.open();
    const tops = tree.wholes(ids);
    if (!tops.length) return 0;
    if (!(await filesIntoLibrary(tree, tops))) return 0;
    return await sendElements(tree.project, tops, { project: projectId }, !copy);
  } catch (error) {
    notifyError(t('notebook-pane-not-into-map'), error);
    return 0;
  }
}

/** Gives each element carried, and all under it, the time it came, where it has none. */
function cameNow(list: PortableElement[], now: string): PortableElement[] {
  return list.map((e) => ({
    ...e,
    facts: typeof e.facts.made === 'string' && e.facts.made ? e.facts : { ...e.facts, made: now },
    children: cameNow(e.children, now),
  }));
}

/** Of the elements of a project, all under them, made in Snippets at the top of a box; moved where `move`. */
function carryInto(
  tree: SnippetTree,
  from: Project,
  fromId: string | null,
  ids: readonly string[],
  box: string | null,
  move: boolean,
): string[] {
  if (from === tree.project) return [];
  const tops = topmost(
    from.tree(),
    ids.filter((id) => id !== PROJECT && from.node(id)),
  );
  if (!tops.length) return [];
  const carried = portable(from, tops, fromId);
  const ready = { ...carried, elements: cameNow(carried.elements, nowIso()) };
  return carryCarried(from, tops, ready, tree.project, { under: tree.boxFor(box), index: 0 }, move);
}

/**
 * Elements of a project into Snippets, at the top of a box (the one that
 * receives, where none is given): copied, each remembering the project, or
 * moved where `move`. One step of undo in Snippets, and with a move one in
 * the project, which are undone together. Returns the ids of the topmost
 * made, which are snippets and stacks from then.
 */
export async function elementsIntoSnippets(
  from: Project,
  ids: readonly string[],
  box: string | null,
  move: boolean,
): Promise<string[]> {
  try {
    const tree = await theSnippets.open();
    return carryInto(tree, from, openProjectId(from), ids, box, move);
  } catch (error) {
    notifyError(t('notebook-into-snippets-failed'), error);
    return [];
  }
}

/**
 * What the rows of a project's elements in the list at the left are dragged
 * as (`docs/plans/the-surface-filled-from-the-list.md`, part 3): the project
 * by its id, whether it is open or not, and the element. Only Snippets takes
 * it: its surface, its row and the rows of its folders.
 */
export const ELEMENTS_OF = 'elements-of';

export interface ElementsOf {
  /** The project, by its id. */
  project: string;
  ids: string[];
}

/** The elements dragged by their rows, where that is what is dragged; none else. */
export function elementsOf(payload: DragPayload): ElementsOf | null {
  if (payload.kind !== ELEMENTS_OF) return null;
  const data = payload.data as Partial<ElementsOf> | null;
  if (!data || typeof data.project !== 'string' || !Array.isArray(data.ids)) return null;
  return { project: data.project, ids: data.ids.filter((id) => typeof id === 'string') };
}

/**
 * Elements of a project of the list, open or not, into Snippets, as
 * `elementsIntoSnippets` carries them: copied, moved where `move`.
 */
export async function elementsOfIntoSnippets(
  of: ElementsOf,
  box: string | null,
  move: boolean,
): Promise<string[]> {
  try {
    const tree = await theSnippets.open();
    return await writeElsewhere(of.project, (from) =>
      carryInto(tree, from, of.project, of.ids, box, move),
    );
  } catch (error) {
    notifyError(t('notebook-into-snippets-failed'), error);
    return [];
  }
}

/**
 * A whole project of the list, open or not, copied into Snippets, never
 * moved (`docs/plans/the-surface-filled-from-the-list.md`): one new stack at
 * the top of a box (the one that receives, where none is given), named as
 * the project is, holding copies of all that stands at the top of the
 * project, in its order, each remembering the project as copied elements do.
 * The project is unchanged. One step of undo in Snippets. Gives the stack;
 * none where the project holds nothing.
 */
export async function projectIntoSnippets(
  projectId: string,
  name: string,
  box: string | null,
): Promise<string | null> {
  try {
    const tree = await theSnippets.open();
    return await writeElsewhere(projectId, (from) => {
      const tops = [...(from.tree().children.get(PROJECT) ?? [])];
      if (!tops.length) return null;
      const carried = portable(from, tops, projectId);
      const now = nowIso();
      const ready: Portable = {
        ...carried,
        elements: [
          {
            id: newId(),
            name: name ? [{ kind: 'text', text: name, marks: {} }] : [],
            text: [],
            facts: { made: now },
            children: cameNow(carried.elements, now),
          },
        ],
      };
      const [made] = carryCarried(
        from,
        [],
        ready,
        tree.project,
        { under: tree.boxFor(box), index: 0 },
        false,
      );
      return made ?? null;
    });
  } catch (error) {
    notifyError(t('notebook-into-snippets-failed'), error);
    return null;
  }
}
