/**
 * How a kind of paragraph or of words looks is said on the pages, in the panel
 * of everything about it, and asked for where the kinds are: in the row of the
 * writing tools, and where a kind is made. The pages lie over those, so what
 * shows it is handed in by them as the program starts (`pages/before.ts`).
 */

import type { KindOf } from '$lib/api/pages';

type Show = (project: string, kind: KindOf) => Promise<void>;

let show: Show | null = null;

/** Hands in what shows it. */
export function showsLooks(how: Show) {
  show = how;
}

/** Shows how a kind looks on the pages of a project. */
export const lookOfKind: Show = async (project, kind) => show?.(project, kind);
