/**
 * What the boxes on the pages show, as the document says it: a box names an element by its id, or by
 * what the document type that brought the element calls it (`given`). It is said in the design that an
 * element holds with its type, in what is said otherwise than that, and in what is said of one page
 * alone.
 *
 * What a box names is read where it is said, and nothing is kept beside it. These are methods of
 * `Project`, which takes them in (see there).
 */

import type { Project } from '../project.svelte';
import { PROJECT } from '../types';
import { ADJUSTED, DESIGN, WITHIN } from './designs';
import { HELD_TYPE } from './held-types';

const isPlain = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;

/** What something is said as, where that is the path of a change: the last step of it. */
const saidAs = (key: string) => key.slice(key.lastIndexOf('/') + 1);

/** The element that a box carries, by its name; nothing where it carries something else, or waits for one. */
const elementIn = (carries: unknown): string | null =>
  isPlain(carries) && typeof carries.element === 'string' && carries.element.trim()
    ? carries.element
    : null;

/** Goes through all that is said for what boxes carry; `name` is what the value is said as. */
function search(value: unknown, name: string, found: (id: string) => void) {
  if (!value || typeof value !== 'object') return;
  const id = name === 'carries' ? elementIn(value) : null;
  if (id) found(id);
  else if (Array.isArray(value)) for (const one of value) search(one, name, found);
  else if (isPlain(value))
    for (const [of, one] of Object.entries(value)) search(one, saidAs(of), found);
}

/** The names that some values hold, which are the same objects for as long as they say the same. */
const known = new WeakMap<object, readonly string[]>();

/** The elements that boxes name anywhere in something that is said of pages, under a key or a path: each once. */
export function namedInBoxes(value: unknown, key = ''): readonly string[] {
  if (!value || typeof value !== 'object') return [];
  let out = known.get(value);
  if (!out) {
    const all = new Set<string>();
    search(value, saidAs(key), (id) => all.add(id));
    known.set(value, (out = [...all]));
  }
  return out;
}

/** Whether an element has boxes of its own: it is typeset, or was and holds what it had for when it is so again. */
export const hasBoxes = (project: Project, id: string): boolean => {
  const node = project.node(id);
  return id === PROJECT || !!node?.document.template || !!node?.heldType;
};

/** The element in whose boxes one is that stands there: the nearest at or over it that has such. */
function ofWhom(project: Project, id: string): string {
  return project.pathTo(id).findLast((at) => hasBoxes(project, at)) ?? PROJECT;
}

/** What says of the pages of an element that is typeset what their boxes show, and what says it from within them. */
const ofItsPages = (key: string) =>
  key === HELD_TYPE || key.startsWith(DESIGN) || key.startsWith(ADJUSTED);
const fromWithin = (key: string) => key.startsWith(WITHIN) || key.startsWith(ADJUSTED);

export const inBoxesChanges = {
  /**
   * The names of the elements that boxes show on the pages of `at`, as they are said: also those that something said
   * later has another in the place of. Only the few elements that hold a type or say something of their pages are
   * looked at.
   */
  namedOnPages(this: Project, at: string): Set<string> {
    const out = new Set<string>();
    const { depth } = this.tree(at);
    for (const id of new Set([at, ...this.elementsOfPages()])) {
      if (!depth.has(id)) continue;
      const isSaid = id === at ? ofItsPages : fromWithin;
      for (const [key, value] of this.yNodes.get(id) ?? [])
        if (isSaid(key)) for (const name of namedInBoxes(value, key)) out.add(name);
    }
    return out;
  },

  /**
   * The elements that a document type gave the document of `at`, by what the type calls each: of several, the first in
   * the tree. One in an element that is typeset by itself, or was, is of that.
   */
  givenIn(this: Project, at: string): Map<string, string> {
    const out = new Map<string, string>();
    for (const id of this.tree(at).sequence) {
      const given = this.nodes.get(id)?.given;
      if (given && id !== at && !out.has(given) && ofWhom(this, id) === at) out.set(given, id);
    }
    return out;
  },

  /** *Boxes* of an element that is typeset, whatever it is called: of several, the first in the tree; nothing where it has none. */
  boxesOf(this: Project, at: string): string | null {
    const is = (id: string) => id !== at && !!this.nodes.get(id)?.boxes && ofWhom(this, id) === at;
    return this.tree(at).sequence.find(is) ?? null;
  },

  /** The elements that boxes on the pages of `at` name, by their ids and in the order of the tree. */
  elementsOnPages(this: Project, at: string): string[] {
    const named = this.namedOnPages(at);
    if (!named.size) return [];
    const given = this.givenIn(at);
    const ids = new Set([...named].map((name) => given.get(name) ?? name));
    return this.tree(at).sequence.filter((id) => id !== at && ids.has(id));
  },
};
