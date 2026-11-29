/**
 * The surface of an element (record 0143): where what stands directly under
 * it lies on its surface, kept with it by their ids (`surface`), apart from
 * where each stands in the diagram; and what moving on the surface does,
 * each a change of the tree itself in one step of undo. Within a column, the
 * order; to another column, under that element; out onto the surface,
 * directly under the element in view; in the row of what has not been
 * placed, the order there. Where a card lies on the surface changes no
 * order, as in the diagram (record 0083). These are methods of `Project`,
 * which takes them in (see there).
 */

import * as Y from 'yjs';
import type { Project } from '../project.svelte';
import { isAncestor, topmost } from '../tree';
import type { Position } from '../types';

/** Where something moved on a surface goes. */
export type SurfaceTarget =
  /** Into a column, under its element, at a place among what it holds. */
  | { kind: 'column'; parent: string; index: number }
  /**
   * Onto the surface itself, at a point: the first there, the rest under it;
   * or each at a point of its own, as they lay before they were moved together.
   */
  | { kind: 'ground'; point: Position; points?: Record<string, Position> }
  /** Into the row of what has not been placed, before the one at a place of it. */
  | { kind: 'row'; index: number };

/** How far one under another lies, of several let go at a point. */
const UNDER = 30;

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

export const surfaceChanges = {
  /**
   * Sets how wide a card or a column is drawn on a surface, or how high a
   * card is at most: a number of pixels, or none for the usual. Undone.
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
   * none to have it stand in the row again. What does not stand directly
   * under the element is let be.
   */
  placeOnSurface(this: Project, at: string, places: Record<string, Position | null>) {
    const n = this.yNodes.get(at);
    if (!(n instanceof Y.Map)) return;
    // As the document says now, which may be ahead of the tree as read, within a step.
    const stands = (id: string) => this.yNodes.get(id)?.get('parent') === at;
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

  /** Moves elements on the surface of `at` (see `SurfaceTarget`), one step of undo. Gives those that moved. */
  moveOnSurface(this: Project, at: string, ids: string[], target: SurfaceTarget): string[] {
    const tree = this.tree();
    const moving = topmost(
      tree,
      ids.filter((id) => this.node(id) && id !== at && isAncestor(tree, at, id)),
    );
    if (!moving.length) return [];
    const top = tree.children.get(at) ?? [];
    // Each part in a transaction of its own, read before the next; one step of undo.
    this.checkpoint();
    {
      if (target.kind === 'column') {
        const changes = moving.some((id) => tree.parent.get(id) !== target.parent);
        this.move(moving, target.parent, target.index, {
          keepFolded: true,
          ...(changes ? { pos: null } : {}),
        });
        this.placeOnSurface(at, Object.fromEntries(moving.map((id) => [id, null])));
      } else if (target.kind === 'ground') {
        const away = moving.filter((id) => tree.parent.get(id) !== at);
        if (away.length) this.move(away, at, undefined, { keepFolded: true, pos: null });
        this.placeOnSurface(
          at,
          Object.fromEntries(
            moving.map((id, i) => [
              id,
              target.points?.[id] ?? {
                x: target.point.x + i * UNDER,
                y: target.point.y + i * UNDER,
              },
            ]),
          ),
        );
      } else {
        // The row is what stands under `at` and has not been placed, in the order of the tree.
        const placed = placesOf(this.yNodes.get(at)?.get('surface'));
        const row = top.filter((id) => !placed[id] && !moving.includes(id));
        const before = row[target.index];
        const index = before ? top.indexOf(before) : top.length;
        const away = moving.some((id) => tree.parent.get(id) !== at);
        this.move(moving, at, index, { keepFolded: true, ...(away ? { pos: null } : {}) });
        this.placeOnSurface(at, Object.fromEntries(moving.map((id) => [id, null])));
      }
    }
    this.checkpoint();
    return moving;
  },

  /**
   * Makes a new element over what is chosen on the surface of `at`, where
   * the first of it stood in the tree and on the surface; what is chosen
   * goes under it in the order given, which is the order the surface is read
   * in (`surface/layout.ts`, `readOrder`). Gives the new element.
   */
  gatherOnSurface(this: Project, at: string, ids: string[]): string | null {
    const tree = this.tree();
    const top = tree.children.get(at) ?? [];
    const chosen = topmost(
      tree,
      ids.filter((id) => this.node(id) && id !== at && isAncestor(tree, at, id)),
    );
    if (!chosen.length) return null;
    // Where the first of them stands among what is on the surface.
    const first = chosen.find((id) => top.includes(id));
    const index = first ? top.indexOf(first) : top.length;
    const point = first ? placesOf(this.yNodes.get(at)?.get('surface'))[first] : undefined;
    this.checkpoint();
    const made = this.addChild(at, { index });
    if (made) {
      this.move(chosen, made, undefined, { keepFolded: true, pos: null });
      this.placeOnSurface(at, {
        ...Object.fromEntries(chosen.map((id) => [id, null])),
        ...(point ? { [made]: point } : {}),
      });
    }
    this.checkpoint();
    return made;
  },

  /**
   * Takes an element on the surface of `at` apart: what stands under it
   * goes where it stood, in its order, and it is gone. Only an element
   * without text of its own is taken apart: its name goes with it, as a
   * stack's does. Gives what stood under it; nothing where it could not.
   */
  takeApartOnSurface(this: Project, at: string, id: string): string[] {
    const tree = this.tree();
    const node = this.node(id);
    const under = tree.children.get(id) ?? [];
    if (!node || tree.parent.get(id) !== at || !under.length || !node.empty) return [];
    const top = tree.children.get(at) ?? [];
    const point = placesOf(this.yNodes.get(at)?.get('surface'))[id];
    this.checkpoint();
    this.move(under, at, top.indexOf(id), { keepFolded: true, pos: null });
    this.remove([id]);
    if (point) this.placeOnSurface(at, { [under[0]]: point });
    this.checkpoint();
    return [...under];
  },
};
