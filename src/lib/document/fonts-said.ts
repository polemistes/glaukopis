/**
 * Where a document says its fonts, gone through for one that lacks letters of a script: another is chosen for that script
 * wherever the font is said, and nowhere else. A font is said by its name in the design, and by every look that has one
 * of its own: of a style, of the text of a box, of a numbering, for the whole document or within an element of it, and
 * of what was adjusted at one place.
 *
 * What is here writes in the project and makes no step of undo: whoever calls it does.
 */

import type { FontSaid } from '$lib/api/pages';
import { familyKey } from '$lib/fonts/fonts.svelte';
import { familyOf, fontIn, scriptsOf, withScript } from '$lib/fonts/said';
import type { Project } from '$lib/project/model/project.svelte';
import { heldBy, holderOf, isTypeset } from './documents.svelte';
import { putAt, saidAll, valueAt, withChanges, type Said } from '$lib/project/model/laid';

/** A font chosen for a script, where one was asked for that lacks letters of it. */
export interface FontFor {
  lacks: string;
  script: string;
  font: string;
}

/** The names that a look has a font by, also of a part of a table, `row-2:font`; and the fonts of a document, but that of formulas, which has none for a script. */
const isOfFont = (path: string) =>
  /(^|[/:])(font|dropFont)$/.test(path) || /^fonts\/(?!formula$)[^/]+$/.test(path);

/** A font that is said, with the one chosen for the script, where that which it has for this now is the one that lacks: nothing where it is another. */
function chosen(value: unknown, { lacks, script, font }: FontFor): FontSaid | null {
  const said = fontIn(value);
  if (said === null) return null;
  const now = scriptsOf(said)[script] ?? familyOf(said);
  return familyKey(now) === familyKey(lacks) ? withScript(said, script, font) : null;
}

/** What is to be said otherwise in a piece of a design, by its path there: `path` is that of the piece. */
function* changesIn(piece: unknown, of: FontFor, path = ''): Generator<[string, FontSaid]> {
  for (const [at, value] of saidAll(piece, path)) {
    const font = isOfFont(at) ? chosen(value, of) : null;
    if (font !== null) yield [at, font];
  }
}

/** A thing that is said as a whole, with that; the same where nothing of it is. */
function changed<T extends object>(said: T, of: FontFor): T {
  const changes = [...changesIn(said, of)];
  if (!changes.length) return said;
  const out = structuredClone(said) as Said;
  for (const [path, font] of changes) putAt(out, path, font);
  return out as T;
}

/** What is said of a numbering is said a setting at a time, and its look is one (`numberings/of-type.ts`). */
const LOOK = /^(numberings\/[^/]+\/look)\//;

/** The same of the design of a document, as its type gave it and with what it says otherwise: what it is to say. */
function ofDesign(design: Said, of: FontFor): Said {
  const out: Said = {};
  for (const [path, font] of changesIn(design, of)) {
    const look = LOOK.exec(path)?.[1];
    if (look) out[look] = changed(valueAt(design, look) as Said, of);
    else out[path] = font;
  }
  return out;
}

/** Has a font set the letters of a script wherever the document of `at` says one that lacks some of them. `boxed` are the elements that its boxes show. */
export function sayFontFor(project: Project, at: string, boxed: readonly string[], of: FontFor) {
  // One that a box shows is set by its own type there.
  for (const id of new Set([at, ...boxed.filter((id) => isTypeset(project, id))])) {
    const holder = holderOf(project, id);
    const design = (heldBy(project, holder)?.design ?? {}) as Said;
    const said = withChanges(design, project.designSaid(holder.holder));
    project.sayDesign(holder.holder, ofDesign(said, of));
  }
  const isIn = (id: string) => project.pathTo(id).some((one) => one === at || boxed.includes(one));
  for (const id of project.elementsOfPages().filter(isIn)) {
    // What holds within the element whose pages they are is said on those of what is over it.
    const within = id === at ? [] : Object.entries(project.withinSaid(id));
    project.sayWithin(
      id,
      Object.fromEntries(within.flatMap(([path, value]) => [...changesIn(value, of, path)])),
    );
    for (const { id: one, element, ...adjustment } of project.adjustmentsOf(id)) {
      const said = changed(adjustment.said, of);
      if (said !== adjustment.said) project.adjust(element, { ...adjustment, said }, one);
    }
  }
  for (const [id, { numberings }] of project.nodes) {
    if (!numberings.length || !isIn(id)) continue;
    for (const { id: one, look } of numberings) {
      const next = look && changed(look, of);
      if (next !== look) project.changeNumbering(id, one, { look: next });
    }
  }
}
