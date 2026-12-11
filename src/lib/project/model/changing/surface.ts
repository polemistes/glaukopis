/**
 * Where things lie on a surface, and how large their cards are drawn
 * (`docs/plans/the-inbox-and-surfaces.md`, stage 2): a surface is a document
 * of a project's shape, and where the things under its top lie is one map
 * kept with the top by their ids (`surface`), apart from where each stands
 * in a diagram; the size of a card is kept with its element (`card`). What
 * is done on a surface is `surfaces/arranging.ts`; these are the writes it
 * rests on, as methods of `Project`, which takes them in (see there).
 *
 * The surface was once a view of every element of a document (record 0143),
 * and documents written then hold such maps with their elements still:
 * they are left where they are, and nothing reads or writes them.
 */

import * as Y from 'yjs';
import type { Project } from '../project.svelte';
import type { Position } from '../types';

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

export const surfaceChanges = {
  /**
   * Sets how wide or how high the card of an element is drawn collapsed: a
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
   * Places things on a surface, in the map kept with `at`, its top: a point
   * for each, or none to take its place away. What does not stand under it,
   * at any depth, is let be, and forgotten where it was placed.
   */
  placeOnSurface(this: Project, at: string, places: Record<string, Position | null>) {
    const n = this.yNodes.get(at);
    if (!(n instanceof Y.Map)) return;
    const stands = (id: string) => standsUnder(this, id, at);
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
};
