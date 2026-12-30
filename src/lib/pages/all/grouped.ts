/**
 * The pages of a document in groups, for the view of all pages: by what the
 * pages are of, as the document itself says it, and nothing guessed of what it
 * is. Plain functions, tested on their own.
 *
 * - The pages of an element that has pages of its own (`PageOf.on`) are a
 *   group, named as the list names the element: of elements within others,
 *   the outermost.
 * - Where the document has pages laid by hand (`PageLaid.own`), its own pages
 *   from the first of those to the last are **Laid by hand**, and those after
 *   them, made as all the rest are, **Not placed yet**, with the names of the
 *   elements that have no box and so stand on them.
 * - Pages that are of nothing of that are a group with no heading.
 *
 * And what is to be known of each page: whether something was adjusted by
 * hand that acts on it (`PageOf.adjusted`), and whether something is to be
 * looked at there (a `Trouble` that names the page).
 */

import type { PageOf, Trouble } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { elementName } from '../told';
import { isWithoutText } from '$lib/project/model/standing';

/** What a group is of. */
export type Of =
  /** The pages of an element that has pages of its own, the outermost of such. */
  | { kind: 'element'; id: string; name: string }
  /** The pages of the document laid by hand, from the first to the last, counted from 1. */
  | { kind: 'laid'; first: number; last: number }
  /** The pages of the document after those laid by hand, with what stands on them. */
  | { kind: 'rest'; names: string[] }
  /** Pages of nothing that has a name. */
  | { kind: 'none' };

export interface Group {
  of: Of;
  /** Its pages, counted from 1, in their order. */
  pages: number[];
}

/** What the groups are worked out from. */
export interface Grouping {
  project: Project;
  /** The element whose document the pages are of. */
  at: string;
  pages: readonly PageOf[];
  /** What elements without a name are called, by their ids. */
  called: Readonly<Record<string, string>>;
  /** The elements and pictures that boxes name, by their ids. */
  boxed: Readonly<Record<string, readonly [number, number]>>;
}

/** What a page is of, as a key: the same for pages of one group that follow each other. */
const keyOf = (of: Of) => (of.kind === 'element' ? `element:${of.id}` : of.kind);

/**
 * Of an element that has pages of its own, the outermost element over it, or
 * it, that has pages of its own; under the top of the document, never the top.
 */
function outermost(project: Project, at: string, id: string, owning: ReadonlySet<string>): string {
  const parent = project.tree(at).parent;
  let found = id;
  for (let up = parent.get(id); up && up !== at; up = parent.get(up))
    if (owning.has(up)) found = up;
  return found;
}

/**
 * The elements of the document that no box names and nothing in them either,
 * the outermost of them, and those with a text of their own where something in them has a box, in the order of the tree; not those that have pages
 * of their own, and not what is left out of the document. What has no box
 * stands after the pages laid by hand: these are what stands there.
 */
export function unplaced(
  { project, at, boxed, called }: Pick<Grouping, 'project' | 'at' | 'boxed' | 'called'>,
  owning: ReadonlySet<string>,
): string[] {
  const tree = project.tree(at);
  const holdsBoxed = new Map<string, boolean>();
  const holds = (id: string): boolean => {
    const known = holdsBoxed.get(id);
    if (known !== undefined) return known;
    const so = !!boxed[id] || (tree.children.get(id) ?? []).some(holds);
    holdsBoxed.set(id, so);
    return so;
  };
  const out: string[] = [];
  const walk = (id: string) => {
    for (const child of tree.children.get(id) ?? []) {
      if (isWithoutText(project.node(child)) || owning.has(child) || boxed[child]) continue;
      const held = holds(child);
      // The text of its own that one has has no box, whatever stands under it.
      if (!held || project.node(child)?.empty === false)
        out.push(elementName({ project, called }, child));
      if (held) walk(child);
    }
  };
  walk(at);
  return out;
}

/** The pages in their groups, in their order. */
export function groupsOf(grouping: Grouping): Group[] {
  const { project, at, pages } = grouping;
  const owning = new Set(pages.flatMap((page) => (page.on && page.on !== at ? [page.on] : [])));
  // The document's own pages laid by hand, from the first to the last.
  let [first, last] = [0, -1];
  pages.forEach((page, i) => {
    if (page.on && page.on !== at) return;
    // One that follows the text stands among the pages of that, and says nothing of those about it.
    if (!page.laid?.own || page.laid.follows) return;
    if (last < 0) first = i;
    last = i;
  });
  let rest: Of | null = null;
  const of = (page: PageOf, i: number): Of => {
    if (page.on && page.on !== at) {
      const id = outermost(project, at, page.on, owning);
      return { kind: 'element', id, name: elementName(grouping, id) };
    }
    if (last < 0 || i < first) return { kind: 'none' };
    if (i <= last) return { kind: 'laid', first: first + 1, last: last + 1 };
    rest ??= { kind: 'rest', names: unplaced(grouping, owning) };
    return rest;
  };
  const out: Group[] = [];
  pages.forEach((page, i) => {
    const now = of(page, i);
    const before = out[out.length - 1];
    if (before && keyOf(before.of) === keyOf(now)) before.pages.push(i + 1);
    else out.push({ of: now, pages: [i + 1] });
  });
  return out;
}

/** Whether a group has a heading: all but those of nothing. */
export const headed = (group: Group) => group.of.kind !== 'none';

// ---- what is to be known of a page ----

/** Which pages show only. */
export type Showing = 'all' | 'adjusted' | 'look';

/** The pages, counted from 1, on which something is to be looked at: those that a trouble names. */
export function toLookAt(trouble: readonly Trouble[]): Set<number> {
  const out = new Set<number>();
  for (const x of trouble) if ('page' in x && typeof x.page === 'number') out.add(x.page);
  return out;
}

/** Whether something adjusted by hand acts on a page. */
export const adjustedOn = (page: PageOf | undefined) => !!page?.adjusted?.length;

/** The groups with only the pages that are shown, and without those that have none. */
export function showing(
  groups: readonly Group[],
  pages: readonly PageOf[],
  look: ReadonlySet<number>,
  shown: Showing,
): Group[] {
  if (shown === 'all') return [...groups];
  const keeps = (n: number) => (shown === 'look' ? look.has(n) : adjustedOn(pages[n - 1]));
  return groups.flatMap((group) => {
    const kept = group.pages.filter(keeps);
    return kept.length ? [{ ...group, pages: kept }] : [];
  });
}
