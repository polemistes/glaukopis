/**
 * The surface of an element (record 0143, and
 * `docs/plans/the-surface-without-frames.md`, part 1): where things lie on
 * the surface of an element is one map kept with it by their ids
 * (`surface`), of anything that stands under it at any depth, apart from
 * where each stands in the diagram, with the place of its pile under `PILE`;
 * and what a drop on the surface does, in one step of undo.
 *
 * **Where a thing lies and where it is kept are two things.** A drop on the
 * ground never changes the tree:
 *
 * - on **ground**, it lies there, and is kept where it was: in its folder, in
 *   its stack (what comes from outside the element in view goes under it);
 * - into a **stack**, it goes under the stack at a place among what it holds,
 *   and lies on the surface no more;
 * - onto the **pile**, its place is taken away, and the tree is unchanged;
 * - onto a **card**, the two are gathered under a new element where the card
 *   is kept and lay, the card first (`gatherOnSurface`, as Ctrl+G).
 *
 * *Take out of the stack* makes a thing loose where its stack is.
 * Where a card lies changes no order, as in the diagram (record 0083). These
 * are methods of `Project`, which takes them in (see there).
 */

import * as Y from 'yjs';
import { inLines, laySurface, PER_LINE, PILE, spreadPlaces } from '$lib/surface/layout';
import { sizeIn, sourceOf } from '$lib/surface/order';
import type { Project } from '../project.svelte';
import { isAncestor, topmost } from '../tree';
import type { Position } from '../types';

/** Where something dropped on a surface goes. */
export type SurfaceTarget =
  /** On the ground, each at a point of its own. */
  | { kind: 'ground'; points: Record<string, Position> }
  /** Into a stack, under its element, before the one at a place among what it holds. */
  | { kind: 'stack'; parent: string; index: number }
  /** Onto the pile: it is placed no more. */
  | { kind: 'pile' };

/** The places of a surface as the document holds them: those that are points. */
export function placesOf(value: unknown): Record<string, Position> {
  if (!value || typeof value !== 'object') return {};
  const out: Record<string, Position> = {};
  for (const [id, p] of Object.entries(value as Record<string, unknown>)) {
    const q = p as { x?: unknown; y?: unknown } | null;
    if (q && Number.isFinite(q.x) && Number.isFinite(q.y))
      out[id] = { x: q.x as number, y: q.y as number };
  }
  return out;
}

/** The element one stands directly under, as the document says now, which may be ahead of the tree as read, within a step. */
function parentNow(project: Project, id: string): string | null {
  const parent = project.yNodes.get(id)?.get('parent');
  return typeof parent === 'string' ? parent : null;
}

/** Whether an element stands under another at any depth, as the document says now. */
function standsUnder(project: Project, id: string, over: string): boolean {
  let up = parentNow(project, id);
  for (let i = 0; up && i < 10_000; i++) {
    if (up === over) return true;
    up = parentNow(project, up);
  }
  return false;
}

/** The elements whose surfaces an element lies on, and where: those over it whose map holds it. */
export function lyingOn(project: Project, id: string): { on: string; at: Position }[] {
  const out: { on: string; at: Position }[] = [];
  let up = parentNow(project, id);
  for (let i = 0; up && i < 10_000; i++) {
    const at = placesOf(project.yNodes.get(up)?.get('surface'))[id];
    if (at) out.push({ on: up, at });
    up = parentNow(project, up);
  }
  return out;
}

/** The element that a thing is loose under on a surface: the one in view, or with `folders` the folder under it. */
function groundOf(project: Project, at: string, id: string, folders: boolean): string | null {
  let top = id;
  for (let i = 0; i < 10_000; i++) {
    const up = parentNow(project, top);
    if (!up) return null;
    if (up === at) return folders ? (top === id ? null : top) : at;
    top = up;
  }
  return null;
}

export const surfaceChanges = {
  /**
   * Sets how wide or how high a card or a stack is drawn on a surface: a
   * number of pixels, or none for the usual. Undone.
   */
  setCardSize(this: Project, id: string, which: 'width' | 'height', to: number | null) {
    const n = this.yNodes.get(id);
    const now = this.node(id)?.card;
    if (!(n instanceof Y.Map) || !now || now[which] === to) return;
    const next = { ...now, [which]: to === null ? null : Math.round(to) };
    const kept = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== null));
    this.transact(() => {
      if (Object.keys(kept).length) n.set('card', kept);
      else n.delete('card');
    });
  },

  /**
   * Places things on the surface of an element: a point for each, or none to
   * take its place away; `PILE` places the pile. What does not stand under
   * the element, at any depth, is let be, and forgotten where it was placed.
   */
  placeOnSurface(this: Project, at: string, places: Record<string, Position | null>) {
    const n = this.yNodes.get(at);
    if (!(n instanceof Y.Map)) return;
    const stands = (id: string) => id === PILE || standsUnder(this, id, at);
    const was = placesOf(n.get('surface'));
    const next = { ...was };
    for (const id of Object.keys(next)) if (!stands(id)) delete next[id];
    for (const [id, p] of Object.entries(places)) {
      if (!stands(id)) continue;
      if (p) next[id] = { x: Math.round(p.x), y: Math.round(p.y) };
      else delete next[id];
    }
    const same =
      Object.keys(next).length === Object.keys(was).length &&
      Object.entries(next).every(([id, p]) => was[id]?.x === p.x && was[id]?.y === p.y);
    if (same) return;
    this.transact(() => {
      if (Object.keys(next).length) n.set('surface', next);
      else n.delete('surface');
    });
  },

  /** Takes elements off every surface they lie on, as they go into a stack. */
  unplaceEverywhere(this: Project, ids: readonly string[]) {
    const byOn = new Map<string, string[]>();
    for (const id of ids)
      for (const { on } of lyingOn(this, id)) byOn.set(on, [...(byOn.get(on) ?? []), id]);
    for (const [on, those] of byOn)
      this.placeOnSurface(on, Object.fromEntries(those.map((id) => [id, null])));
  },

  /**
   * Moves elements on the surface of `at` (see `SurfaceTarget`), one step of
   * undo; with `folders`, what stands under `at` are folders, never moved.
   * Gives those that moved.
   */
  moveOnSurface(
    this: Project,
    at: string,
    ids: string[],
    target: SurfaceTarget,
    folders = false,
  ): string[] {
    const tree = this.tree();
    const isFolder = (id: string) => folders && tree.parent.get(id) === at;
    const moving = topmost(
      tree,
      ids.filter((id) => this.node(id) && id !== at && !isFolder(id)),
    );
    if (target.kind === 'stack') {
      const into = moving.filter(
        (id) => id !== target.parent && !isAncestor(tree, id, target.parent),
      );
      if (!into.length || !isAncestor(tree, at, target.parent)) return [];
      this.checkpoint();
      this.unplaceEverywhere(into);
      this.move(into, target.parent, target.index, {
        keepFolded: true,
        ...(into.some((id) => tree.parent.get(id) !== target.parent) ? { pos: null } : {}),
      });
      this.checkpoint();
      return into;
    }
    // What does not stand under the element in view comes from elsewhere: on the ground it goes under it, where there are no folders.
    const strangers = moving.filter((id) => !isAncestor(tree, at, id));
    const here = moving.filter((id) => isAncestor(tree, at, id));
    const coming = target.kind === 'ground' && !folders ? strangers : [];
    const placed = [...here, ...coming];
    if (!placed.length) return [];
    this.checkpoint();
    if (coming.length) {
      this.unplaceEverywhere(coming);
      this.move(coming, at, undefined, { keepFolded: true, pos: null });
    }
    this.placeOnSurface(
      at,
      Object.fromEntries(
        placed.map((id) => [id, target.kind === 'ground' ? (target.points[id] ?? null) : null]),
      ),
    );
    this.checkpoint();
    return placed;
  },

  /**
   * Makes a new element over what is chosen on the surface of `at`, where
   * the first of it stands in the tree and lies on the surface; what is
   * chosen goes under it in the order given (the order the surface is read
   * in, or the card dropped on first), and lies on the surface no more.
   * Gives the new element.
   */
  gatherOnSurface(this: Project, at: string, ids: string[], folders = false): string | null {
    const tree = this.tree();
    const chosen = topmost(
      tree,
      ids.filter(
        (id) =>
          this.node(id) &&
          id !== at &&
          isAncestor(tree, at, id) &&
          !(folders && tree.parent.get(id) === at),
      ),
    );
    if (!chosen.length) return null;
    const ordered = ids.filter((id) => chosen.includes(id));
    const first = ordered[0];
    const parent = tree.parent.get(first) ?? at;
    const index = (tree.children.get(parent) ?? []).indexOf(first);
    const point = placesOf(this.yNodes.get(at)?.get('surface'))[first];
    this.checkpoint();
    const made = this.addChild(parent, { index });
    if (made) {
      this.unplaceEverywhere(ordered);
      this.move(ordered, made, undefined, { keepFolded: true, pos: null });
      if (point) this.placeOnSurface(at, { [made]: point });
    }
    this.checkpoint();
    return made;
  },

  /**
   * Takes a stack on a surface apart: what stands under it goes where it
   * stood in the tree, in its order, and it is gone. What already lay on the
   * surface stays where it lies; the rest lies in lines from where the stack
   * lay, or has no place where it had none. Only an element without text of
   * its own is taken apart: its name goes with it, as a stack's does. Gives
   * what stood under it; nothing where it could not.
   */
  takeApartOnSurface(this: Project, at: string, id: string): string[] {
    const tree = this.tree();
    const node = this.node(id);
    const under = tree.children.get(id) ?? [];
    const parent = tree.parent.get(id);
    if (!node || !parent || !isAncestor(tree, at, id) || !under.length || !node.empty) return [];
    const top = tree.children.get(parent) ?? [];
    const places = placesOf(this.yNodes.get(at)?.get('surface'));
    const point = places[id];
    const rest = under.filter((u) => !places[u]);
    const lines = point
      ? inLines(
          point,
          rest.map((u) => sizeIn(this, u)),
          PER_LINE,
        )
      : [];
    this.checkpoint();
    this.move([...under], parent, top.indexOf(id), { keepFolded: true, pos: null });
    this.remove([id]);
    if (point) this.placeOnSurface(at, Object.fromEntries(rest.map((u, i) => [u, lines[i]])));
    this.checkpoint();
    return [...under];
  },

  /**
   * *Take out of the stack*: each of these that is a line of a stack on the
   * surface of `at` is made loose where its stack is (under the element in
   * view, or under its folder where there are folders), after the stack it
   * stood in, in one step of undo. Where it lies is kept. Gives those taken out.
   */
  takeOutOfStack(this: Project, at: string, ids: readonly string[], folders = false): string[] {
    const tree = this.tree();
    const out = topmost(
      tree,
      ids.filter((id) => this.node(id)),
    ).flatMap((id) => {
      const ground = groundOf(this, at, id, folders);
      if (!ground || tree.parent.get(id) === ground) return [];
      // The stack it stands in that is loose: it goes after that one.
      let stack = tree.parent.get(id)!;
      while (tree.parent.get(stack) !== ground) stack = tree.parent.get(stack)!;
      return [{ id, ground, stack }];
    });
    if (!out.length) return [];
    this.checkpoint();
    // The last first, each after its stack, so that they stand in the order given.
    for (const { id, ground, stack } of [...out].reverse()) {
      const siblings = this.tree().children.get(ground) ?? [];
      this.move([id], ground, siblings.indexOf(stack) + 1, { keepFolded: true, pos: null });
    }
    this.checkpoint();
    return out.map((o) => o.id);
  },

  /**
   * *Spread out*: what is given that stands under `at` and has no place, or
   * else all that the pile of the surface of `at` shows, placed in lines
   * under what is placed, in one step of undo (with `folders`, what stands
   * under `at` are folders). Gives what was placed.
   */
  spreadOutOnSurface(
    this: Project,
    at: string,
    given: readonly string[] | null = null,
    folders = false,
  ): string[] {
    const laid = laySurface(sourceOf(this, at, folders, given === null));
    const known = placesOf(this.yNodes.get(at)?.get('surface'));
    const what = given?.filter((id) => !known[id] && standsUnder(this, id, at));
    const places = spreadPlaces(laid, (id) => sizeIn(this, id), what);
    const ids = Object.keys(places);
    if (!ids.length) return [];
    this.checkpoint();
    this.placeOnSurface(at, places);
    this.checkpoint();
    return ids;
  },
};
