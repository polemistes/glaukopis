/**
 * What is changed on a surface of cards
 * (`docs/plans/the-inbox-and-surfaces.md`, stage 2, *On a surface*), each
 * one step of undo in the surface's own document. **What is seen is the
 * surface's own tree**, so a drop changes where a thing stands:
 *
 * - on the **ground**, it stands under the top from then, last, so that it
 *   lies over the others, at the point it was let go;
 * - **into** another, it stands under that at a place among what it holds,
 *   and has no place on the ground any more;
 * - onto a **card that holds nothing**, a new element holds the two where
 *   the card stood and lay, the card first, as *Gather* makes one of what is
 *   chosen.
 *
 * Whether a card is expanded, and the size it has collapsed and expanded,
 * are kept with the element (`card`, `expanded`), as where it lies is kept
 * with the top (`surface`): they go to the writer's other computers with
 * the rest of the surface. Nothing here is done to any document but the
 * surface's own.
 */

import * as Y from 'yjs';
import type { Project } from '$lib/project/model/project.svelte';
import { isAncestor, topmost } from '$lib/project/model/tree';
import { PROJECT, type Position } from '$lib/project/model/types';

/** How deep in a step each document is: the outermost ends the step before and after. */
const depth = new WeakMap<Project, number>();

/**
 * One step of undo: what is done in it is taken back together. A step
 * within a step is part of it, so that what is made on a surface and where
 * it lies are one.
 */
export function inStep<T>(project: Project, what: () => T): T {
  const deep = depth.get(project) ?? 0;
  if (!deep) project.checkpoint();
  depth.set(project, deep + 1);
  try {
    return what();
  } finally {
    depth.set(project, deep);
    if (!deep) project.checkpoint();
  }
}

/** Of these, those that are things of the surface, each without what stands under another of them. */
function things(project: Project, ids: readonly string[]): string[] {
  return topmost(
    project.tree(),
    ids.filter((id) => id !== PROJECT && project.node(id)),
  );
}

/** Takes away the places of what lies on the ground no more. */
function unplace(project: Project, ids: readonly string[]) {
  project.placeOnSurface(PROJECT, Object.fromEntries(ids.map((id) => [id, null])));
}

/**
 * Lays things on the ground, each at its point: they stand under the top
 * from then, last. Gives those that were laid.
 */
export function layOnGround(
  project: Project,
  ids: readonly string[],
  points: Readonly<Record<string, Position>>,
): string[] {
  const moving = things(project, ids);
  if (!moving.length) return [];
  inStep(project, () => {
    project.move(moving, PROJECT, undefined, { keepFolded: true, pos: null });
    project.placeOnSurface(
      PROJECT,
      Object.fromEntries(moving.flatMap((id) => (points[id] ? [[id, points[id]]] : []))),
    );
  });
  return moving;
}

/**
 * Puts things into another, before the one at a place among what it holds,
 * or last where no place is given. Nothing goes into itself or into what
 * stands under it. Gives those that went.
 */
export function putInto(
  project: Project,
  ids: readonly string[],
  parent: string,
  index: number | null,
): string[] {
  const tree = project.tree();
  const into = things(project, ids).filter((id) => id !== parent && !isAncestor(tree, id, parent));
  if (!into.length || parent === PROJECT || !project.node(parent)) return [];
  return inStep(project, () => {
    unplace(project, into);
    return project.move(into, parent, index ?? undefined, { keepFolded: true, pos: null });
  });
}

/**
 * Makes a new element over things, where the first of them stands in the
 * tree and, on the ground, lies; they go under it in the order given.
 * Gives the new element.
 */
export function gather(project: Project, ids: readonly string[]): string | null {
  const tree = project.tree();
  const chosen = things(project, ids);
  if (!chosen.length) return null;
  const ordered = ids.filter((id) => chosen.includes(id));
  const first = ordered[0];
  const parent = tree.parent.get(first) ?? PROJECT;
  const index = (tree.children.get(parent) ?? []).indexOf(first);
  const point = parent === PROJECT ? project.node(PROJECT)?.surface[first] : undefined;
  return inStep(project, () => {
    const made = project.addChild(parent, { index: Math.max(0, index) });
    if (made) {
      unplace(project, ordered);
      project.move(ordered, made, undefined, { keepFolded: true, pos: null });
      if (point) project.placeOnSurface(PROJECT, { [made]: point });
    }
    return made;
  });
}

/** Takes things off the surface, each with all that stands under it. Gives how many went. */
export function removeFromSurface(project: Project, ids: readonly string[]): number {
  const going = things(project, ids);
  if (!going.length) return 0;
  inStep(project, () => {
    unplace(project, going);
    project.remove(going);
  });
  return going.length;
}

/** Moves a card inside another one place up or down among those beside it. */
export function shiftInside(project: Project, id: string, by: -1 | 1): boolean {
  const tree = project.tree();
  const parent = tree.parent.get(id);
  if (!parent || parent === PROJECT) return false;
  const list = tree.children.get(parent) ?? [];
  const to = list.indexOf(id) + by;
  if (to < 0 || to >= list.length) return false;
  inStep(project, () => project.move([id], parent, by > 0 ? to + 1 : to, { keepFolded: true }));
  return true;
}

/** Writes what is kept with an element under a name: a record without what is none or false, or nothing at all. */
function keep(project: Project, id: string, name: string, record: Record<string, unknown>) {
  const n = project.yNodes.get(id);
  if (!(n instanceof Y.Map)) return;
  const kept = Object.fromEntries(
    Object.entries(record).filter(([, v]) => v !== null && v !== undefined && v !== false),
  );
  const was = JSON.stringify(n.get(name) ?? {});
  if (JSON.stringify(kept) === was) return;
  project.transact(() => {
    if (Object.keys(kept).length) n.set(name, kept);
    else n.delete(name);
  });
}

/**
 * Expands the cards of elements, or collapses them. A card on the ground
 * that is expanded is laid over the others, last under the top: it grows
 * where it lies, and what lay beside it would else lie over what it shows.
 */
export function setExpanded(project: Project, ids: readonly string[], on: boolean) {
  inStep(project, () => {
    const tree = project.tree();
    const over: string[] = [];
    for (const id of ids) {
      const now = project.node(id)?.expanded;
      if (!now || now.on === on) continue;
      keep(project, id, 'expanded', { ...now, on });
      if (on && tree.parent.get(id) === PROJECT) over.push(id);
    }
    if (over.length) project.move(over, PROJECT, undefined, { keepFolded: true });
  });
}

/**
 * Gives a card a size, collapsed or expanded each its own: a number of
 * pixels each way, or none for the usual.
 */
export function setSize(
  project: Project,
  id: string,
  expanded: boolean,
  size: { width: number | null; height: number | null },
) {
  const node = project.node(id);
  if (!node) return;
  const round = (n: number | null) => (n === null ? null : Math.round(n));
  const to = { width: round(size.width), height: round(size.height) };
  inStep(project, () => {
    if (expanded) keep(project, id, 'expanded', { ...node.expanded, ...to });
    else keep(project, id, 'card', { ...node.card, ...to });
  });
}

/** Names a thing of the surface: one that was just made, in the step that made it. */
export function rename(project: Project, id: string, name: string) {
  const clean = name.replace(/\s+/g, ' ').trim();
  if (!project.node(id) || clean === project.node(id)!.title) return;
  if (project.naming.is(id)) project.setTitle(id, clean);
  else inStep(project, () => project.setTitle(id, clean));
}
