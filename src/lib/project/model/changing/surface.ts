/**
 * The surface of an element (record 0143, and
 * `docs/plans/the-surface-anew-with-stacks-and-folders.md`, part 1): where
 * what stands directly under an element lies on its surface, kept with it by
 * their ids (`surface`), apart from where each stands in the diagram, with
 * the place of its pile under `PILE`; and what a drop on the surface does,
 * each a change of the tree itself where it changes the tree, in one step of
 * undo:
 *
 * - on **ground** (of the element in view, or of a folder's frame), it lies
 *   there: from elsewhere it goes under that element, out of a stack too;
 * - into a **stack**, it goes under the stack at a place among what it holds;
 * - onto the **pile**, its place is taken away and it waits there;
 * - onto a **card**, the two are gathered under a new element where the card
 *   lay, the card first (`gatherOnSurface`, as Ctrl+G).
 *
 * Where a card lies changes no order, as in the diagram (record 0083). These
 * are methods of `Project`, which takes them in (see there).
 */

import * as Y from 'yjs';
import {
  laySurface,
  PILE,
  sizeOfThing,
  spreadPlaces,
  inLines,
  PER_LINE,
} from '$lib/surface/layout';
import { sourceOf } from '$lib/surface/order';
import type { Project } from '../project.svelte';
import { isAncestor, topmost } from '../tree';
import type { Position } from '../types';

/** Where something dropped on a surface goes. */
export type SurfaceTarget =
  /** On the ground of an element (the one in view, or a folder), each at a point of its own, in that element's measure. */
  | { kind: 'ground'; parent: string; points: Record<string, Position> }
  /** Into a stack, under its element, before the one at a place among what it holds. */
  | { kind: 'stack'; parent: string; index: number }
  /** Onto the pile of an element: it is placed no more, and waits there. */
  | { kind: 'pile'; parent: string };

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

/** The size of something as it lies on a surface, read from the document now. */
function sizeNow(project: Project, id: string) {
  const holds = project.tree().children.get(id) ?? [];
  return sizeOfThing(holds.length > 0, holds.length, project.node(id)?.card);
}

export const surfaceChanges = {
  /**
   * Sets how wide or how high a card, a stack or a frame is drawn on a
   * surface: a number of pixels, or none for the usual. Undone.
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
   * Places what stands on the surface of an element: a point for each, or
   * none to have it wait in the pile again; `PILE` places the pile. What
   * does not stand directly under the element is let be.
   */
  placeOnSurface(this: Project, at: string, places: Record<string, Position | null>) {
    const n = this.yNodes.get(at);
    if (!(n instanceof Y.Map)) return;
    // As the document says now, which may be ahead of the tree as read, within a step.
    const stands = (id: string) => id === PILE || this.yNodes.get(id)?.get('parent') === at;
    const next = placesOf(n.get('surface'));
    // What no longer stands under it is forgotten here too.
    for (const id of Object.keys(next)) if (!stands(id)) delete next[id];
    for (const [id, p] of Object.entries(places)) {
      if (!stands(id)) continue;
      if (p) next[id] = { x: Math.round(p.x), y: Math.round(p.y) };
      else delete next[id];
    }
    this.transact(() => {
      if (Object.keys(next).length) n.set('surface', next);
      else n.delete('surface');
    });
  },

  /** Takes elements off the surfaces of what they stand under, before they go elsewhere. */
  unplaceWhereTheyStand(this: Project, ids: readonly string[]) {
    const tree = this.tree();
    const byParent = new Map<string, string[]>();
    for (const id of ids) {
      const parent = tree.parent.get(id);
      if (parent) byParent.set(parent, [...(byParent.get(parent) ?? []), id]);
    }
    for (const [parent, those] of byParent)
      if (those.some((id) => placesOf(this.yNodes.get(parent)?.get('surface'))[id]))
        this.placeOnSurface(parent, Object.fromEntries(those.map((id) => [id, null])));
  },

  /** Moves elements on the surface of `at` (see `SurfaceTarget`), one step of undo. Gives those that moved. */
  moveOnSurface(this: Project, at: string, ids: string[], target: SurfaceTarget): string[] {
    const tree = this.tree();
    const moving = topmost(
      tree,
      ids.filter((id) => this.node(id) && id !== at && isAncestor(tree, at, id)),
    ).filter((id) => id !== target.parent && !isAncestor(tree, id, target.parent));
    if (!moving.length || !(target.parent === at || isAncestor(tree, at, target.parent))) return [];
    const away = moving.filter((id) => tree.parent.get(id) !== target.parent);
    // Each part in a transaction of its own, read before the next; one step of undo.
    this.checkpoint();
    if (target.kind === 'stack') {
      this.unplaceWhereTheyStand(moving);
      this.move(moving, target.parent, target.index, {
        keepFolded: true,
        ...(away.length ? { pos: null } : {}),
      });
    } else {
      if (away.length) {
        this.unplaceWhereTheyStand(away);
        this.move(away, target.parent, undefined, { keepFolded: true, pos: null });
      }
      this.placeOnSurface(
        target.parent,
        Object.fromEntries(
          moving.map((id) => [id, target.kind === 'ground' ? (target.points[id] ?? null) : null]),
        ),
      );
    }
    this.checkpoint();
    return moving;
  },

  /**
   * Makes a new element over what is chosen on the surface of `at`, where
   * the first of it stood, in the tree and on the surface; what is chosen goes
   * under it in the order given (the order the surface is read in, or the card
   * dropped on first). Gives the new element.
   */
  gatherOnSurface(this: Project, at: string, ids: string[]): string | null {
    const tree = this.tree();
    const chosen = topmost(
      tree,
      ids.filter((id) => this.node(id) && id !== at && isAncestor(tree, at, id)),
    );
    if (!chosen.length) return null;
    const ordered = ids.filter((id) => chosen.includes(id));
    const first = ordered[0];
    const parent = tree.parent.get(first) ?? at;
    const index = (tree.children.get(parent) ?? []).indexOf(first);
    const point = placesOf(this.yNodes.get(parent)?.get('surface'))[first];
    this.checkpoint();
    const made = this.addChild(parent, { index });
    if (made) {
      this.unplaceWhereTheyStand(ordered);
      this.move(ordered, made, undefined, { keepFolded: true, pos: null });
      if (point) this.placeOnSurface(parent, { [made]: point });
    }
    this.checkpoint();
    return made;
  },

  /**
   * Takes a stack on a surface apart: what stands under it goes where it
   * stood in the tree, in its order, lying loose in lines from where it lay
   * (waiting in the pile where it lay there), and it is gone. Only an element
   * without text of its own is taken apart: its name goes with it, as a
   * stack's does. Gives what stood under it; nothing where it could not.
   */
  takeApartOnSurface(this: Project, at: string, id: string): string[] {
    const tree = this.tree();
    const node = this.node(id);
    const under = tree.children.get(id) ?? [];
    const parent = tree.parent.get(id);
    if (!node || !parent || !isAncestor(tree, at, id) || !under.length || !node.empty) return [];
    const top = tree.children.get(parent) ?? [];
    const point = placesOf(this.yNodes.get(parent)?.get('surface'))[id];
    const places = point
      ? inLines(
          point,
          under.map((u) => sizeNow(this, u)),
          PER_LINE,
        )
      : [];
    this.checkpoint();
    this.move([...under], parent, top.indexOf(id), { keepFolded: true, pos: null });
    this.remove([id]);
    if (point) this.placeOnSurface(parent, Object.fromEntries(under.map((u, i) => [u, places[i]])));
    this.checkpoint();
    return [...under];
  },

  /**
   * *Spread out*: all that waits in the pile of `on` (the element in view, or
   * a folder whose frame it is, where `frames` says `at`'s are folders) placed
   * in lines under what is placed, in one step of undo. Gives what was placed.
   */
  spreadOutOnSurface(this: Project, at: string, frames: boolean, on: string): string[] {
    const laid = laySurface(sourceOf(this, at, frames));
    const places = spreadPlaces(laid, on === at ? null : on, (id) => sizeNow(this, id));
    const ids = Object.keys(places);
    if (!ids.length) return [];
    this.checkpoint();
    this.placeOnSurface(on, places);
    this.checkpoint();
    return ids;
  },

  /**
   * The frames of what stands under `at` put where they are to lie and made
   * as large as given, all in one step of undo: the first time one is moved
   * or sized, every frame is written, so that none moves by itself after.
   */
  setFrames(
    this: Project,
    at: string,
    places: Record<string, Position>,
    sizes: Record<string, { width: number; height: number }> = {},
  ) {
    this.checkpoint();
    this.placeOnSurface(at, places);
    for (const [id, size] of Object.entries(sizes)) {
      this.setCardSize(id, 'width', size.width);
      this.setCardSize(id, 'height', size.height);
    }
    this.checkpoint();
  },
};
