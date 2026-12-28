/**
 * Which numberings hold where: those of an element hold for it and all that is under it, but where they are turned off;
 * and those of the document type for all of the text of the document. What only boxes on the pages show is a text of its
 * own, which nothing from over it reaches.
 */

import type { Numbering } from '$lib/api/numberings';
import type { Project } from './project.svelte';

/** A numbering as it reaches an element. */
export interface Reached {
  of: Numbering;
  /** The element that it belongs to; nothing of one of the document type. */
  at: string | null;
  /** It is turned off here, or on the way here. */
  off: boolean;
}

/** By which a numbering is told from all others in a document: two elements may have one with the same id, as a copy has. */
export const keyOf = ({ of, at }: Pick<Reached, 'of' | 'at'>): string => `${at ?? ''}/${of.id}`;

/**
 * The numberings that reach an element, the outermost first, also those that are turned off. `ofType` are those of the
 * document type, and `top` the element that a box shows where the text is that of one: nothing from over it is among them.
 */
export function numberingsReaching(
  project: Pick<Project, 'pathTo' | 'node'>,
  element: string,
  ofType: readonly Numbering[] = [],
  top: string | null = null,
): Reached[] {
  let out: Reached[] = top ? [] : ofType.map((of) => ({ of, at: null, off: false }));
  const path = project.pathTo(element);
  for (const id of top ? path.slice(Math.max(0, path.indexOf(top))) : path) {
    const node = project.node(id);
    if (!node) continue;
    const off = new Set(node.numberingsOff);
    if (off.size) out = out.map((one) => (off.has(one.of.id) ? { ...one, off: true } : one));
    if (!node.numberings.length) continue;
    // One with the same id is meant from here on, and not the one over it.
    const own = new Set(node.numberings.map((of) => of.id));
    out = out.filter((one) => !own.has(one.of.id));
    out.push(...node.numberings.map((of) => ({ of, at: id, off: off.has(of.id) })));
  }
  return out;
}

/** Those of them that hold: all that are not turned off. */
export const holding = (all: readonly Reached[]): Reached[] => all.filter((one) => !one.off);
