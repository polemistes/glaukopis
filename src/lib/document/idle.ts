/**
 * What was adjusted in the elements of a document that does nothing once the
 * document is of another type: the writer is told of it before another is
 * chosen, beside what goes with the old one (`changes-told.ts`).
 */

import type { Design, DesignChanges } from '$lib/api/pages';
import { asStep, stepOf } from '$lib/pages/changes-told';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { hasDesignOfItsOwn } from './designs';
import { documents } from './documents.svelte';
import { isAnother } from './held-types.svelte';

/**
 * What the elements under `at` say of their own pages that a design has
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
  const divisions = new Set(
    (Array.isArray(design.divisions) ? design.divisions : []).map((one) =>
      typeof one === 'string' ? one : (one as { name?: string })?.name,
    ),
  );
  /** A box is there where any of the designs of pages has it. */
  const hasBox = (name: string) => designs.some((of) => has('pages', of, 'boxes', name));
  const there = (path: string) => {
    const [part, name, ...rest] = path.split('/').map(stepOf);
    if (part === 'styles') return has('styles', name);
    // What is said of all that is of a division does nothing where there is none such.
    if (part === 'uses' || part === 'parts')
      return /^(#|all$|level-)/.test(name) || divisions.has(name) || has(part, name);
    if (part !== 'pages') return true;
    const within = rest[0] === 'left' ? rest.slice(1) : rest;
    const box = within[0] === 'boxes' ? within[1] : null;
    return has('pages', name) && (!box || box === 'text' || hasBox(box));
  };
  const out = new Map<string, DesignChanges>();
  for (const id of project.elementsOfPages()) {
    const way = project.pathTo(id);
    const from = way.indexOf(at);
    // What has a type of its own is not of this document.
    if (from < 0 || way.slice(from + 1).some((over) => hasDesignOfItsOwn(project, over))) continue;
    const idle: DesignChanges = {};
    if (id !== at)
      for (const [path, value] of Object.entries(project.designSaid(id)))
        if (!there(path)) idle[path] = value;
    for (const { on, box, said } of project.adjustedIn(id))
      if (on === 'box' && box && box !== 'text' && !hasBox(box))
        for (const name of Object.keys(said))
          idle[`pages/text/boxes/${asStep(box)}/${name}`] = said[name];
    if (Object.keys(idle).length) out.set(id, idle);
  }
  return out;
}

/** The same where the type chosen is another than the one the document has; nothing where it is not. */
export async function idleWith(
  project: Project,
  at: string,
  chosen: string,
  said: string | undefined | null,
  options: Record<string, string> = {},
): Promise<Map<string, DesignChanges>> {
  if (!isAnother(project, { at, template: at === PROJECT ? chosen : said })) return new Map();
  const held = await documents.typeToHold(chosen, project, options).catch(() => null);
  return held?.design ? idleUnder(project, at, held.design) : new Map();
}
