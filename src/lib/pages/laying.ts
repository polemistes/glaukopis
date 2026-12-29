/**
 * Pages laid one by one, by hand: a page added, its boxes copied to a new one, taken
 * away, moved, given another design, a design made of it. What that comes to is
 * worked out by the core as changes of the design (`pagesLay`,
 * `crates/pages/src/tell/laying.rs`), and written here as the writer's own, on the
 * element whose design it is, as one step of undo.
 *
 * **A page that is laid by hand has a design of its own** (`PageLaid.own`):
 * what is said of that page alone is said there, by its path
 * `pages/<its design>/…`, and not as an adjustment that goes with a letter,
 * since such a page may hold nothing but boxes, whose letters move where
 * those do. That is so too of one that follows the text
 * (`PageLaid.follows`): what goes with a letter is where it stands, and no more.
 */

import { pagesLay, type Laid, type Laying, type PageLaid, type PageOf } from '$lib/api/pages';
import { asStep, fromStep } from '$lib/project/model/design-paths';
import { designSaidIn, sayDesignIn } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { newId } from '$lib/util/id';

/** The path of a design of pages, as the core escapes a name in a path. */
export const designPath = (name: string) => `pages/${asStep(name)}`;

/**
 * Writes what the core worked out into the design of the pages of `at`, or to
 * hold in one element on them where that is given: all that is said of the
 * designs of pages that are let go first, then what is said. Whoever calls it
 * makes the step of undo.
 */
export function writeLaid(project: Project, at: string, laid: Laid, element = at) {
  const said = designSaidIn(project, at, element);
  const changes: Record<string, unknown> = {};
  for (const name of laid.letGo ?? []) {
    const path = designPath(name);
    for (const one of Object.keys(said))
      if (one === path || one.startsWith(path + '/')) changes[one] = undefined;
  }
  Object.assign(changes, laid.say);
  sayDesignIn(project, at, changes, element);
}

/** The design that a page is given that is laid by hand, by the name that the core gives it; nothing where it is given none. */
export function ownDesignIn({ say }: Laid): string | null {
  for (const [path, said] of Object.entries(say)) {
    const [pages, name, ...more] = path.split('/').map(fromStep);
    const isOwn = !!said && typeof said === 'object' && 'own' in said && said.own === true;
    if (pages === 'pages' && name && !more.length && isOwn) return name;
  }
  return null;
}

/** What says that a page follows the text: said in the element that has the letter it stands after, by its design. */
const followingOf = (project: Project, { design, follows }: PageLaid) =>
  follows
    ? project.adjustmentsOf(follows).find((one) => one.on === 'after' && one.said.design === design)
    : undefined;

/**
 * Writes where a page that follows the text stands: what said it before is let go where it does so no longer, or stands
 * elsewhere, and what it follows now is said.
 */
export function writeFollowing(
  project: Project,
  at: string,
  what: Laying,
  laid: Laid,
  page: PageLaid | undefined,
) {
  const before = page && followingOf(project, page);
  if (before && ['away', 'stay', 'move'].includes(what.do))
    project.letAdjustmentGo(before.element, before.id);
  if (!laid.follows) return;
  const { design, order, from: spot } = laid.follows;
  const { element, ...from } = spot;
  project.adjust(element ?? at, { on: 'after', from, said: { design, order } });
}

/** Lets go of what is said of some pages alone, and is said in a design now (`Laid.alone`): of each of them, and of the boxes of its design on it. */
export function letAloneGo(project: Project, { alone = [] }: Laid, pages: readonly PageOf[]) {
  const ids = new Set(alone.flatMap((n) => pages[n - 1]?.adjusted ?? []));
  if (!ids.size) return;
  const said = project.elementsOfPages().flatMap((id) => project.adjustmentsOf(id));
  for (const { id, element, on, drawn, said: of } of said)
    if (ids.has(id) && (on === 'page' || (on === 'box' && !drawn && (of.here ?? 'out') === 'out')))
      project.letAdjustmentGo(element, id);
}

/**
 * Lets go of the boxes that were drawn on pages that are taken away (`Laid.gone`) and have no text to follow, as nothing
 * was written there yet: they would be on the next page that is added. The others go where their text does.
 */
export function letGoneGo(project: Project, at: string, laid: Laid, pages: readonly PageOf[]) {
  const ids = new Set(laid.gone?.flatMap((n) => pages[n - 1]?.adjusted ?? []));
  if (!ids.size) return;
  for (const { id, element, on, drawn, from, said } of project.adjustmentsOf(at))
    if (ids.has(id) && on === 'box' && drawn && !from && said.onPage === undefined)
      project.letAdjustmentGo(element, id);
}

/** A laying, with a new id for what it makes where it makes something. */
export function laying(
  what:
    | 'after'
    | 'afterRun'
    | 'before'
    | 'copy'
    | 'follow'
    | 'again'
    | 'repeat'
    | 'pagesOf'
    | 'away'
    | 'make'
    | 'design',
  more: {
    name?: string;
    every?: boolean;
    element?: string;
    names?: [string, string];
    repeats?: 'not' | 'one' | 'two';
  } = {},
): Laying {
  const id = newId().replace(/[^A-Za-z0-9_-]/g, '');
  switch (what) {
    case 'after':
    case 'afterRun':
    case 'before':
    case 'copy':
    case 'follow':
    case 'again':
      return { do: what, id };
    case 'repeat':
      return { do: 'repeat', id, name: more.name ?? '', repeats: more.repeats ?? 'not' };
    case 'pagesOf':
      return { do: 'pagesOf', id, element: more.element ?? '', names: more.names ?? ['', ''] };
    case 'away':
      return { do: 'away' };
    case 'make':
      return { do: 'make', id, name: more.name ?? '' };
    case 'design':
      return { do: 'design', id, name: more.name ?? 'text', every: more.every ?? false };
  }
}

/**
 * Does something to a page, counted from 1, of the pages made under a key, with what the core told of
 * them: asks the core what it comes to, and writes that as one step of undo.
 * Says on which page it is to be seen, or nothing where it could not be done.
 */
export async function layPage(
  project: Project,
  at: string,
  key: string,
  page: number,
  what: Laying,
  pages: readonly PageOf[],
): Promise<number | null> {
  const laid = await pagesLay(key, page, what);
  if (!laid) return null;
  project.checkpoint();
  project.transact(() => {
    writeLaid(project, at, laid);
    writeFollowing(project, at, what, laid, pages[page - 1]?.laid);
    letAloneGo(project, laid, pages);
    letGoneGo(project, at, laid, pages);
  });
  project.checkpoint();
  return laid.page;
}
