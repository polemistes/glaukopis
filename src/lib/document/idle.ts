/**
 * What was adjusted in the elements of a document, and what they are set as,
 * that does nothing once the document is of another type: the writer is told
 * of it before another is chosen, beside what goes with the old one
 * (`pages/changes-told.ts`).
 */

import type { Design, DesignChanges } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { partSpec } from '$lib/project/model/parts';
import { asStep, fromStep } from '$lib/project/model/design-paths';
import { documents, isTypeset } from './documents.svelte';
import { isAnother } from './held-types.svelte';
import { kindsKept } from '$lib/project/model/kinds-whole';
import { withChanges } from '$lib/project/model/laid';

/**
 * What is said to hold within the elements under `at` that a design has
 * nothing of, each with what it says: a style, a design of pages or a box
 * that only the type they were adjusted under has. It stays with them, and
 * does nothing while the document is of a type with that design.
 */
export function idleUnder(
  project: Project,
  at: string,
  design: Design,
): Map<string, DesignChanges> {
  const has = (...names: string[]) => {
    let of: unknown = design;
    for (const name of names) of = (of as Record<string, unknown> | null | undefined)?.[name];
    return of !== undefined && of !== null;
  };
  const designs = Object.keys((design.pages as object | undefined) ?? {});
  const divisions = idsOf(design);
  /** A box is there where any of the designs of pages has it. */
  const hasBox = (name: string) => designs.some((of) => has('pages', of, 'boxes', name));
  const there = (path: string) => {
    const [part, name, ...rest] = path.split('/').map(fromStep);
    if (part === 'styles') return has('styles', name);
    // What is said of all that is of a level or an other part does nothing where there is none such.
    if (part === 'uses' || part === 'parts')
      return /^(#|all$|level-)/.test(name) || divisions.has(name) || has(part, name);
    if (part !== 'pages') return true;
    const within = rest[0] === 'left' ? rest.slice(1) : rest;
    const box = within[0] === 'boxes' ? within[1] : null;
    return has('pages', name) && (!box || box === 'text' || hasBox(box));
  };
  const out = new Map<string, DesignChanges>();
  for (const id of project.elementsOfPages()) {
    if (!project.pathTo(id).includes(at)) continue;
    const idle: DesignChanges = {};
    if (id !== at)
      for (const [path, value] of Object.entries(project.withinSaid(id)))
        if (!there(path)) idle[path] = value;
    for (const { on, box, said } of project.adjustedIn(id))
      if (on === 'box' && box && box !== 'text' && !hasBox(box))
        for (const name of Object.keys(said))
          idle[`pages/text/boxes/${asStep(box)}/${name}`] = said[name];
    if (Object.keys(idle).length) out.set(id, idle);
  }
  return out;
}

/** The ids of the levels and the other parts a design has. */
function idsOf(design: Design): Set<string> {
  const listed = (value: unknown) =>
    Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  return new Set([...listed(design.levels), ...listed(design.others)]);
}

/**
 * The elements under `at` that are set as what a design has neither as a level
 * nor as an other part, each with what it is set as: that does nothing while the
 * document is of a type with that design. What the program makes is an other
 * part of every design.
 */
export function setAsIdle(project: Project, at: string, design: Design): Map<string, string> {
  const has = idsOf(design);
  const out = new Map<string, string>();
  for (const id of project.tree(at).sequence) {
    const as = project.node(id)?.as;
    if (!as || id === at || has.has(as) || partSpec(as)?.made) continue;
    out.set(id, as);
  }
  return out;
}

/**
 * The same where the type chosen is another than the one the document has;
 * nothing where it is not, nor of an element that was not typeset: what holds
 * in it does so on the pages of what is typeset over it, as before. A kind that
 * the type has not stays in the document, and what is said of it in an element
 * holds as it did.
 */
export async function idleWith(
  project: Project,
  at: string,
  chosen: string,
  options: Record<string, string> = {},
): Promise<{ adjusted: Map<string, DesignChanges>; setAs: Map<string, string> }> {
  const none = { adjusted: new Map(), setAs: new Map() };
  if (!isTypeset(project, at) || !isAnother(project, at, chosen)) return none;
  const held = await documents.typeToHold(chosen, project, options).catch(() => null);
  if (!held?.design) return none;
  const design = withChanges(held.design, kindsKept(project, at, held));
  return { adjusted: idleUnder(project, at, design), setAs: setAsIdle(project, at, design) };
}
