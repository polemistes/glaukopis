/**
 * The fonts a project carries: the files of those that its documents are set
 * in and that do not come with Glaukopis, so that they look the same wherever
 * the project goes. The files themselves are among those of the library, as
 * its pictures are; here they are named, as plain records in the `fonts` map
 * of the document, by their hashes. These are methods of `Project`, which
 * takes them in (see there). When a font is taken in, and when it is let go,
 * is `document/carrying-fonts.ts`'s to say.
 */

import { FONT_CARRIED, str } from '../origins';
import type { Project } from '../project.svelte';

/** A file of a font, as a project carries it. */
export interface CarriedFont {
  hash: string;
  name: string;
  /** The ending of its name, in small letters. */
  extension: string;
  /** The fonts that are in it: more than one where it is a collection. */
  families: string[];
}

/** A font as the project can carry it; nothing where what is given has no hash, or is of no font. */
export function cleanFont(value: unknown, named?: string): CarriedFont | null {
  if (!value || typeof value !== 'object') return null;
  const given = value as Record<string, unknown>;
  const hash = named ?? given.hash;
  if (typeof hash !== 'string' || !/^[0-9a-f]{64}$/.test(hash)) return null;
  const families = (Array.isArray(given.families) ? given.families : []).filter(
    (family): family is string => typeof family === 'string' && !!family.trim(),
  );
  if (!families.length) return null;
  return { hash, name: str(given.name), extension: str(given.extension), families };
}

/** A name of a font as two are compared: whatever its case and the spaces about it. */
const called = (family: string) => family.trim().toLowerCase();

/** Every text that stands anywhere in a value, as a font is called: whatever names one is among them. */
export function textsIn(value: unknown, into: Set<string>) {
  if (typeof value === 'string') into.add(called(value));
  else if (value && typeof value === 'object' && !ArrayBuffer.isView(value))
    for (const within of Object.values(value)) textsIn(within, into);
}

/** Whether one of the fonts in a file is among some texts (`textsIn`). */
export const isNamed = ({ families }: CarriedFont, texts: ReadonlySet<string>) =>
  families.some((family) => texts.has(called(family)));

export const fontChanges = {
  /**
   * Has the project carry files of fonts, beside those it carries. Not part
   * of undo: it is no change of the writer's to the text, as a work cited is
   * not. One that it carries already is as it was.
   */
  keepFonts(this: Project, fonts: readonly CarriedFont[]) {
    const lacking = fonts.flatMap((font) => {
      const clean = cleanFont(font);
      return clean && !cleanFont(this.yFonts.get(clean.hash), clean.hash) ? [clean] : [];
    });
    if (!lacking.length) return;
    this.doc.transact(() => {
      for (const { hash, ...font } of lacking) this.yFonts.set(hash, font);
    }, FONT_CARRIED);
  },

  /** Lets go of files of fonts, by their hashes: they are still among the files of the library. */
  dropFonts(this: Project, hashes: readonly string[]) {
    const there = hashes.filter((hash) => this.yFonts.has(hash));
    if (!there.length) return;
    this.doc.transact(() => {
      for (const hash of there) this.yFonts.delete(hash);
    }, FONT_CARRIED);
  },
};
