/**
 * The reference styles a project holds (record 0183): each style its look
 * uses, as its CSL, so that the project is typeset with the style as it was
 * when it was taken, wherever the project goes and whatever comes of the
 * style of the same id on a computer. The copies are plain records in the
 * `styles` map of the document, by the style's id. These are methods of
 * `Project`, which takes them in (see there). When a copy is taken, and
 * when it is let go, is `preview/held-styles.svelte.ts`'s to say.
 */

import { STYLE_COPY } from '../origins';
import type { Project } from '../project.svelte';

/** A reference style as a project holds it: its id, its title, and the style itself. */
export interface HeldStyle {
  id: string;
  title: string;
  /** The style as CSL. */
  xml: string;
}

/** A style as the project can carry it; nothing where what is given has no id or no text. */
export function cleanStyle(value: unknown, id?: string): HeldStyle | null {
  if (!value || typeof value !== 'object') return null;
  const given = value as Record<string, unknown>;
  const own = id ?? given.id;
  if (typeof own !== 'string' || !own.trim()) return null;
  if (typeof given.xml !== 'string' || !given.xml.trim()) return null;
  return {
    id: own.trim(),
    title: typeof given.title === 'string' ? given.title : '',
    xml: given.xml,
  };
}

export const styleChanges = {
  /**
   * Holds a style in the project, under its id, in place of any copy there
   * was. Returns whether it is held. Not part of undo: the copy is no change
   * of the writer's to the text, as a work cited is not.
   */
  keepStyle(this: Project, style: HeldStyle): boolean {
    const clean = cleanStyle(style);
    if (!clean) return false;
    const before = cleanStyle(this.yStyles.get(clean.id), clean.id);
    if (before && before.title === clean.title && before.xml === clean.xml) return true;
    this.doc.transact(() => this.yStyles.set(clean.id, clean), STYLE_COPY);
    return true;
  },

  /** Lets the project's copy of a style go. */
  dropStyle(this: Project, id: string) {
    if (!this.yStyles.has(id)) return;
    this.doc.transact(() => this.yStyles.delete(id), STYLE_COPY);
  },
};
